<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-bold text-text">推广日历</h1>
      <div class="flex items-center gap-2">
        <button @click="prevMonth" class="p-2 rounded-lg bg-surface border border-border hover:bg-bg transition-colors">
          <ChevronLeft class="w-4 h-4 text-text-muted" />
        </button>
        <span class="text-sm font-bold text-text min-w-[120px] text-center">
          {{ calendarYear }}年 {{ calendarMonth + 1 }}月
        </span>
        <button @click="nextMonth" class="p-2 rounded-lg bg-surface border border-border hover:bg-bg transition-colors">
          <ChevronRight class="w-4 h-4 text-text-muted" />
        </button>
      </div>
    </div>

    <div class="bg-surface border border-border rounded-xl p-4">
      <div class="grid grid-cols-7 gap-1 text-center text-xs text-text-muted mb-2">
        <span v-for="d in weekDays" :key="d">{{ d }}</span>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <div
          v-for="day in calendarDays"
          :key="day.date || day.dayOfMonth"
          class="min-h-[100px] p-1.5 rounded-lg border border-border/50 bg-bg transition-colors"
          :class="{ 'bg-primary/5 border-primary/30': day.isToday, 'opacity-40': !day.inCurrentMonth }"
        >
          <div class="flex items-center justify-between mb-1">
            <span class="text-[10px] font-medium" :class="day.isToday ? 'text-primary' : 'text-text-muted'">
              {{ day.dayOfMonth || '' }}
            </span>
            <span v-if="day.tasks.length" class="text-[10px] text-text-muted">
              {{ day.tasks.length }}个
            </span>
          </div>
          <div class="space-y-1">
            <div
              v-for="task in day.tasks"
              :key="task.id"
              @click="editTask(task)"
              class="px-1.5 py-1 rounded text-[10px] truncate cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1"
              :style="{ backgroundColor: getPlatformColor(task.platform) + '22', color: getPlatformColor(task.platform) }"
            >
              <span
                class="w-1.5 h-1.5 rounded-full flex-shrink-0"
                :style="{ backgroundColor: getPlatformColor(task.platform) }"
              />
              {{ task.title }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 今日任务 -->
    <div class="bg-surface border border-border rounded-xl p-4">
      <h2 class="text-sm font-bold text-text mb-3">今日推广</h2>
      <div v-if="todayTasks.length" class="space-y-2">
        <div
          v-for="task in todayTasks"
          :key="task.id"
          class="flex items-center gap-3 p-3 bg-bg rounded-lg border border-border/50"
        >
          <span
            class="w-2 h-2 rounded-full flex-shrink-0"
            :style="{ backgroundColor: getPlatformColor(task.platform) }"
          />
          <div class="flex-1 min-w-0">
            <div class="text-xs font-medium text-text">{{ task.title }}</div>
            <div class="text-[10px] text-text-muted mt-0.5">{{ getPlatformName(task.platform) }} · {{ task.status === 'todo' ? '待推广' : '进行中' }}</div>
          </div>
          <button
            @click="editTask(task)"
            class="px-3 py-1.5 rounded-md text-[10px] font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          >
            查看
          </button>
        </div>
      </div>
      <p v-else class="text-xs text-text-muted text-center py-4">今日暂无推广任务</p>
    </div>

    <TaskModal v-model="showEditModal" :edit-task="editingTask" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useTaskStore } from '@/stores/taskStore'
import { getPlatformColor, getPlatformName } from '@/utils/platformConfig'
import TaskModal from '@/components/TaskModal.vue'
import type { PromotionTask } from '@/types'

const store = useTaskStore()
const showEditModal = ref(false)
const editingTask = ref<PromotionTask | undefined>()

const calendarMonth = ref(new Date().getMonth())
const calendarYear = ref(new Date().getFullYear())
const weekDays = ['日', '一', '二', '三', '四', '五', '六']

function getDaysInMonth(year: number, month: number) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startDayOfWeek = firstDay.getDay()

  const days: { date: string; dayOfMonth: number; isToday: boolean; inCurrentMonth: boolean; tasks: PromotionTask[] }[] = []

  // 上个月的日期
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthLastDay - i
    const dateStr = `${month === 0 ? year - 1 : year}-${String(month === 0 ? 12 : month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ date: dateStr, dayOfMonth: d, isToday: false, inCurrentMonth: false, tasks: getTasksForDate(dateStr) })
  }

  // 当月日期
  const today = new Date()
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({
      date: dateStr,
      dayOfMonth: d,
      isToday: today.getFullYear() === year && today.getMonth() === month && today.getDate() === d,
      inCurrentMonth: true,
      tasks: getTasksForDate(dateStr),
    })
  }

  // 下个月的日期（补齐到 42 格）
  const remaining = 42 - days.length
  for (let d = 1; d <= remaining; d++) {
    const dateStr = `${month === 11 ? year + 1 : year}-${String(month === 11 ? 1 : month + 2).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ date: dateStr, dayOfMonth: d, isToday: false, inCurrentMonth: false, tasks: getTasksForDate(dateStr) })
  }

  return days
}

function getTasksForDate(dateStr: string): PromotionTask[] {
  return store.tasks.filter((t) => t.plannedAt.slice(0, 10) === dateStr)
}

const calendarDays = computed(() => getDaysInMonth(calendarYear.value, calendarMonth.value))

const todayStr = new Date().toISOString().slice(0, 10)
const todayTasks = computed(() => {
  return store.tasks
    .filter((t) => t.plannedAt.slice(0, 10) === todayStr && t.status !== 'done' && t.status !== 'archived')
    .sort((a, b) => new Date(a.plannedAt).getTime() - new Date(b.plannedAt).getTime())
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

function editTask(task: PromotionTask) {
  editingTask.value = task
  showEditModal.value = true
}
</script>
