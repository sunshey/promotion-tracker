import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PromotionTask, TaskStatus, Platform, AutoSyncResult, TaskResult } from '@/types'
import { fetchHackerNewsStats } from '@/utils/autoSync'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

function now(): string {
  return new Date().toISOString()
}

export const useTaskStore = defineStore(
  'tasks',
  () => {
    // State
    const tasks = ref<PromotionTask[]>([])
    const filterStatus = ref<TaskStatus | 'all'>('all')
    const filterPlatform = ref<Platform | 'all'>('all')
    const searchQuery = ref('')

    // Getters
    const filteredTasks = computed(() => {
      return tasks.value.filter((task) => {
        if (filterStatus.value !== 'all' && task.status !== filterStatus.value) return false
        if (filterPlatform.value !== 'all' && task.platform !== filterPlatform.value) return false
        if (searchQuery.value) {
          const q = searchQuery.value.toLowerCase()
          return (
            task.title.toLowerCase().includes(q) ||
            task.content.toLowerCase().includes(q) ||
            task.tags.some((t) => t.toLowerCase().includes(q))
          )
        }
        return true
      })
    })

    const tasksByStatus = computed(() => {
      const grouped: Record<TaskStatus, PromotionTask[]> = {
        todo: [],
        doing: [],
        done: [],
        archived: [],
      }
      for (const task of filteredTasks.value) {
        grouped[task.status].push(task)
      }
      return grouped
    })

    const platformStats = computed(() => {
      const stats: Record<string, { total: number; done: number }> = {}
      for (const task of tasks.value) {
        if (!stats[task.platform]) stats[task.platform] = { total: 0, done: 0 }
        stats[task.platform].total++
        if (task.status === 'done') stats[task.platform].done++
      }
      return stats
    })

    const upcomingTasks = computed(() => {
      return tasks.value
        .filter((t) => t.status !== 'done' && t.status !== 'archived')
        .sort((a, b) => new Date(a.plannedAt).getTime() - new Date(b.plannedAt).getTime())
        .slice(0, 5)
    })

    // Actions
    function addTask(partial: Omit<PromotionTask, 'id' | 'createdAt' | 'updatedAt'>) {
      const task: PromotionTask = {
        ...partial,
        id: generateId(),
        createdAt: now(),
        updatedAt: now(),
      }
      tasks.value.push(task)
      return task
    }

    function updateTask(id: string, updates: Partial<PromotionTask>) {
      const idx = tasks.value.findIndex((t) => t.id === id)
      if (idx === -1) return
      tasks.value[idx] = { ...tasks.value[idx], ...updates, updatedAt: now() }
    }

    function deleteTask(id: string) {
      tasks.value = tasks.value.filter((t) => t.id !== id)
    }

    function moveTask(id: string, status: TaskStatus) {
      const task = tasks.value.find((t) => t.id === id)
      if (!task) return
      task.status = status
      if (status === 'done') {
        task.completedAt = now()
      } else {
        task.completedAt = undefined
      }
      task.updatedAt = now()
    }

    // 批量导入导出
    function exportData(): string {
      return JSON.stringify(tasks.value, null, 2)
    }

    function importData(json: string) {
      const data = JSON.parse(json) as PromotionTask[]
      tasks.value = data
    }

    // 自动同步
    async function syncTask(taskId: string): Promise<AutoSyncResult> {
      const task = tasks.value.find((t) => t.id === taskId)
      if (!task) {
        return { taskId, success: false, error: 'Task not found', syncedAt: now() }
      }

      try {
        let result: Partial<TaskResult> = {}

        if (task.platform === 'hackernews' && task.externalId) {
          result = await fetchHackerNewsStats(task.externalId)
        } else {
          return {
            taskId,
            success: false,
            error: '该平台暂不支持自动同步',
            syncedAt: now(),
          }
        }

        updateTask(taskId, {
          result: { ...task.result, ...result },
          lastSyncedAt: now(),
        })

        return { taskId, success: true, data: result, syncedAt: now() }
      } catch (e: any) {
        return { taskId, success: false, error: e.message, syncedAt: now() }
      }
    }

    async function syncAllEnabled() {
      const enabled = tasks.value.filter((t) => t.autoSync && t.externalId)
      const results: AutoSyncResult[] = []
      for (const task of enabled) {
        results.push(await syncTask(task.id))
      }
      return results
    }

    return {
      tasks,
      filterStatus,
      filterPlatform,
      searchQuery,
      filteredTasks,
      tasksByStatus,
      platformStats,
      upcomingTasks,
      addTask,
      updateTask,
      deleteTask,
      moveTask,
      exportData,
      importData,
      syncTask,
      syncAllEnabled,
    }
  },
  {
    persist: {
      storage: localStorage,
      pick: ['tasks'],
    },
  }
)
