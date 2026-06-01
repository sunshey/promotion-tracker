<template>
  <header class="border-b border-border bg-surface sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
      <div class="flex items-center gap-6">
        <router-link to="/" class="flex items-center gap-2 text-text hover:text-primary transition-colors">
          <TrendingUp class="w-5 h-5 text-primary" />
          <span class="font-bold text-sm">PromoTrack</span>
        </router-link>
        <nav class="hidden sm:flex items-center gap-1">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
              $route.path === item.path
                ? 'bg-primary/10 text-primary'
                : 'text-text-muted hover:text-text hover:bg-surface',
            ]"
          >
            <component :is="item.icon" class="w-4 h-4" />
            {{ item.name }}
          </router-link>
        </nav>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="toggleDark"
          class="p-2 rounded-md text-text-muted hover:text-text hover:bg-surface transition-colors"
          :title="isDark ? '切换浅色模式' : '切换深色模式'"
        >
          <Sun v-if="isDark" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>
        <button
          @click="showAddModal = true"
          class="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-md text-xs font-medium hover:bg-primary-hover transition-colors"
        >
          <Plus class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">新建推广</span>
        </button>
      </div>
    </div>

    <!-- Mobile nav -->
    <nav class="sm:hidden flex items-center justify-around border-t border-border py-2">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :class="[
          'flex flex-col items-center gap-0.5 px-3 py-1 rounded-md text-[10px] font-medium transition-colors',
          $route.path === item.path ? 'text-primary' : 'text-text-muted',
        ]"
      >
        <component :is="item.icon" class="w-4 h-4" />
        {{ item.name }}
      </router-link>
    </nav>

    <TaskModal v-model="showAddModal" />
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  TrendingUp,
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  Settings,
  Plus,
  Sun,
  Moon,
} from 'lucide-vue-next'
import TaskModal from '@/components/TaskModal.vue'

const route = useRoute()
const showAddModal = ref(false)
const isDark = ref(document.documentElement.classList.contains('dark'))

const navItems = [
  { name: '看板', path: '/', icon: LayoutDashboard },
  { name: '日历', path: '/calendar', icon: CalendarDays },
  { name: '统计', path: '/analytics', icon: BarChart3 },
  { name: '设置', path: '/settings', icon: Settings },
]

function toggleDark() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

// 初始化主题
if (localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark')
  isDark.value = true
}
</script>
