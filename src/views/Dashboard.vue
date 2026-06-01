<template>
  <div class="space-y-6">
    <!-- 筛选栏 -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-2">
        <Search class="w-4 h-4 text-text-muted" />
        <input
          v-model="store.searchQuery"
          type="text"
          placeholder="搜索推广任务..."
          class="bg-transparent text-sm text-text placeholder:text-text-muted/50 focus:outline-none w-40 sm:w-56"
        />
      </div>

      <select
        v-model="store.filterPlatform"
        class="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50"
      >
        <option value="all">全部平台</option>
        <option v-for="p in PLATFORM_CONFIGS" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>

      <div class="flex-1" />

      <div class="flex items-center gap-1 bg-surface border border-border rounded-lg p-0.5">
        <button
          v-for="mode in viewModes"
          :key="mode.key"
          @click="currentView = mode.key"
          :class="[
            'flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
            currentView === mode.key ? 'bg-primary text-white' : 'text-text-muted hover:text-text',
          ]"
        >
          <component :is="mode.icon" class="w-3.5 h-3.5" />
          {{ mode.label }}
        </button>
      </div>
    </div>

    <!-- 看板视图 -->
    <div v-if="currentView === 'board'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="col in columns"
        :key="col.status"
        class="bg-surface/50 rounded-xl border border-border flex flex-col max-h-[calc(100vh-200px)]"
      >
        <div class="flex items-center justify-between px-3 py-2.5 border-b border-border">
          <div class="flex items-center gap-2">
            <component :is="col.icon" class="w-4 h-4" :class="col.color" />
            <span class="text-xs font-bold text-text">{{ col.label }}</span>
            <span class="px-1.5 py-0.5 bg-border/50 rounded-full text-[10px] text-text-muted">
              {{ store.tasksByStatus[col.status].length }}
            </span>
          </div>
        </div>

        <div
          class="flex-1 p-2 space-y-2 overflow-y-auto scrollbar-thin"
          @dragover.prevent
          @drop="$event => onDrop($event, col.status)"
        >
          <TaskCard
            v-for="task in store.tasksByStatus[col.status]"
            :key="task.id"
            :task="task"
            @dragstart="onDragStart"
            @edit="editTask"
            @delete="deleteTask"
          />

          <div v-if="!store.tasksByStatus[col.status].length" class="text-center py-8">
            <p class="text-xs text-text-muted">暂无任务</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 列表视图 -->
    <div v-else-if="currentView === 'list'" class="bg-surface border border-border rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead class="border-b border-border">
          <tr class="text-xs text-text-muted">
            <th class="text-left px-4 py-3 font-medium">标题</th>
            <th class="text-left px-4 py-3 font-medium">平台</th>
            <th class="text-left px-4 py-3 font-medium">状态</th>
            <th class="text-left px-4 py-3 font-medium">计划时间</th>
            <th class="text-left px-4 py-3 font-medium">效果</th>
            <th class="text-right px-4 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border">
          <tr v-for="task in store.filteredTasks" :key="task.id" class="hover:bg-bg transition-colors">
            <td class="px-4 py-3">
              <div class="font-medium text-text text-xs">{{ task.title }}</div>
              <div class="flex gap-1 mt-1">
                <span v-for="tag in task.tags" :key="tag" class="text-[10px] text-text-muted bg-border/50 px-1.5 rounded">{{ tag }}</span>
              </div>
            </td>
            <td class="px-4 py-3">
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium"
                :style="{ backgroundColor: getPlatformColor(task.platform) + '18', color: getPlatformColor(task.platform) }"
              >
                {{ getPlatformName(task.platform) }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span class="text-xs" :class="statusColor[task.status]">{{ statusLabel[task.status] }}</span>
            </td>
            <td class="px-4 py-3 text-xs text-text-muted">{{ formatDate(task.plannedAt) }}</td>
            <td class="px-4 py-3 text-xs text-text-muted">
              <span v-if="task.result">
                {{ task.result.likes !== undefined ? `${task.result.likes} 👍` : '' }}
                {{ task.result.comments !== undefined ? `${task.result.comments} 💬` : '' }}
              </span>
              <span v-else>-</span>
            </td>
            <td class="px-4 py-3 text-right">
              <button @click="editTask(task)" class="p-1 text-text-muted hover:text-primary transition-colors">
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button @click="deleteTask(task.id)" class="p-1 text-text-muted hover:text-red-500 transition-colors ml-1">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 日历视图（简化版） -->
    <div v-else-if="currentView === 'calendar'" class="bg-surface border border-border rounded-xl p-4">
      <div class="flex items-center justify-between mb-4">
        <button @click="prevMonth" class="p-1 hover:bg-surface rounded transition-colors">
          <ChevronLeft class="w-4 h-4 text-text-muted" />
        </button>
        <span class="text-sm font-bold text-text">{{ calendarYear }}年 {{ calendarMonth + 1 }}月</span>
        <button @click="nextMonth" class="p-1 hover:bg-surface rounded transition-colors">
          <ChevronRight class="w-4 h-4 text-text-muted" />
        </button>
      </div>
      <div class="grid grid-cols-7 gap-1 text-center text-xs text-text-muted mb-2">
        <span v-for="d in ['日','一','二','三','四','五','六']" :key="d">{{ d }}</span>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <div
          v-for="day in calendarDays"
          :key="day.date"
          class="min-h-[80px] p-1 rounded-lg border border-border/50 bg-bg"
          :class="{ 'bg-primary/5 border-primary/30': day.isToday }"
        >
          <div class="text-[10px] text-text-muted mb-1">{{ day.dayOfMonth }}</div>
          <div class="space-y-0.5">
            <div
              v-for="task in day.tasks"
              :key="task.id"
              @click="editTask(task)"
              class="px-1.5 py-0.5 rounded text-[10px] truncate cursor-pointer hover:opacity-80 transition-opacity"
              :style="{ backgroundColor: getPlatformColor(task.platform) + '22', color: getPlatformColor(task.platform) }"
            >
              {{ task.title }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑弹窗 -->
    <TaskModal v-model="showEditModal" :edit-task="editingTask" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Search, LayoutDashboard, List, CalendarDays,
  Clock, Rocket, CheckCircle, Archive,
  ChevronLeft, ChevronRight, Pencil, Trash2,
} from 'lucide-vue-next'
import { useTaskStore } from '@/stores/taskStore'
import { PLATFORM_CONFIGS, getPlatformColor, getPlatformName } from '@/utils/platformConfig'
import TaskCard from '@/components/TaskCard.vue'
import TaskModal from '@/components/TaskModal.vue'
import type { PromotionTask, TaskStatus } from '@/types'

const store = useTaskStore()
const currentView = ref<'board' | 'list' | 'calendar'>('board')
const showEditModal = ref(false)
const editingTask = ref<PromotionTask | undefined>()

const viewModes = [
  { key: 'board' as const, label: '看板', icon: LayoutDashboard },
  { key: 'list' as const, label: '列表', icon: List },
  { key: 'calendar' as const, label: '日历', icon: CalendarDays },
]

const columns = [
  { status: 'todo' as TaskStatus, label: '待推广', icon: Clock, color: 'text-yellow-500' },
  { status: 'doing' as TaskStatus, label: '进行中', icon: Rocket, color: 'text-blue-500' },
  { status: 'done' as TaskStatus, label: '已完成', icon: CheckCircle, color: 'text-green-500' },
  { status: 'archived' as TaskStatus, label: '已归档', icon: Archive, color: 'text-gray-500' },
]

const statusLabel = { todo: '待推广', doing: '进行中', done: '已完成', archived: '已归档' }
const statusColor = {
  todo: 'text-yellow-500',
  doing: 'text-blue-500',
  done: 'text-green-500',
  archived: 'text-gray-500',
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function onDragStart(e: DragEvent, id: string) {
  e.dataTransfer?.setData('text/plain', id)
}

function onDrop(e: DragEvent, status: TaskStatus) {
  const id = e.dataTransfer?.getData('text/plain')
  if (id) store.moveTask(id, status)
}

function editTask(task: PromotionTask) {
  editingTask.value = task
  showEditModal.value = true
}

function deleteTask(id: string) {
  if (confirm('确定删除这个推广任务吗？')) {
    store.deleteTask(id)
  }
}

// 日历逻辑
const calendarMonth = ref(new Date().getMonth())
const calendarYear = ref(new Date().getFullYear())

const calendarDays = computed(() => {
  const year = calendarYear.value
  const month = calendarMonth.value
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startDayOfWeek = firstDay.getDay()

  const days: { date: string; dayOfMonth: number; isToday: boolean; tasks: PromotionTask[] }[] = []

  // 填充前面的空白
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push({ date: '', dayOfMonth: 0, isToday: false, tasks: [] })
  }

  const today = new Date()
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const tasks = store.tasks.filter((t) => {
      const taskDate = t.plannedAt.slice(0, 10)
      return taskDate === dateStr
    })
    days.push({
      date: dateStr,
      dayOfMonth: d,
      isToday: today.getFullYear() === year && today.getMonth() === month && today.getDate() === d,
      tasks,
    })
  }

  return days
})

function prevMonth() {
  if (calendarMonth.value === 0) {
    calendarMonth.value = 11
    calendarYear.value--
  } else {
    calendarMonth.value--
  }
}

function nextMonth() {
  if (calendarMonth.value === 11) {
    calendarMonth.value = 0
    calendarYear.value++
  } else {
    calendarMonth.value++
  }
}
</script>
