<template>
  <div class="space-y-6">
    <h1 class="text-lg font-bold text-text">推广统计</h1>

    <!-- 概览卡片 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div v-for="stat in overviewStats" :key="stat.label" class="bg-surface border border-border rounded-xl p-4">
        <div class="text-[10px] text-text-muted uppercase tracking-wider mb-1">{{ stat.label }}</div>
        <div class="text-2xl font-bold text-text">{{ stat.value }}</div>
        <div v-if="stat.trend" class="text-[10px] mt-1" :class="stat.trend > 0 ? 'text-green-500' : 'text-red-500'">
          {{ stat.trend > 0 ? '↑' : '↓' }} {{ Math.abs(stat.trend) }}%
        </div>
      </div>
    </div>

    <!-- 平台分布 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-surface border border-border rounded-xl p-4">
        <h2 class="text-sm font-bold text-text mb-4">各平台推广数量</h2>
        <div class="space-y-3">
          <div v-for="item in platformDistribution" :key="item.platform" class="flex items-center gap-3">
            <span class="text-xs text-text-muted w-20 truncate">{{ item.name }}</span>
            <div class="flex-1 h-2 bg-border/50 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :style="{ width: item.percentage + '%', backgroundColor: item.color }"
              />
            </div>
            <span class="text-xs text-text w-12 text-right">{{ item.count }}</span>
          </div>
        </div>
      </div>

      <div class="bg-surface border border-border rounded-xl p-4">
        <h2 class="text-sm font-bold text-text mb-4">推广完成率</h2>
        <div class="space-y-3">
          <div v-for="item in platformCompletion" :key="item.platform" class="flex items-center gap-3">
            <span class="text-xs text-text-muted w-20 truncate">{{ item.name }}</span>
            <div class="flex-1 h-2 bg-border/50 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full bg-green-500 transition-all duration-500"
                :style="{ width: item.rate + '%' }"
              />
            </div>
            <span class="text-xs text-text w-12 text-right">{{ item.rate }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 效果排行 -->
    <div class="bg-surface border border-border rounded-xl p-4">
      <h2 class="text-sm font-bold text-text mb-4">推广效果 TOP 10</h2>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-xs text-text-muted border-b border-border">
              <th class="text-left py-2 px-3 font-medium">排名</th>
              <th class="text-left py-2 px-3 font-medium">标题</th>
              <th class="text-left py-2 px-3 font-medium">平台</th>
              <th class="text-right py-2 px-3 font-medium">👍</th>
              <th class="text-right py-2 px-3 font-medium">💬</th>
              <th class="text-right py-2 px-3 font-medium">👁</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="(task, i) in topTasks" :key="task.id" class="hover:bg-bg transition-colors">
              <td class="py-2.5 px-3 text-xs font-bold text-text-muted">#{{ i + 1 }}</td>
              <td class="py-2.5 px-3 text-xs text-text max-w-[200px] truncate">{{ task.title }}</td>
              <td class="py-2.5 px-3">
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium"
                  :style="{ backgroundColor: getPlatformColor(task.platform) + '18', color: getPlatformColor(task.platform) }"
                >
                  {{ getPlatformName(task.platform) }}
                </span>
              </td>
              <td class="py-2.5 px-3 text-xs text-text text-right">{{ task.result?.likes || '-' }}</td>
              <td class="py-2.5 px-3 text-xs text-text text-right">{{ task.result?.comments || '-' }}</td>
              <td class="py-2.5 px-3 text-xs text-text text-right">{{ task.result?.views || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTaskStore } from '@/stores/taskStore'
import { getPlatformColor, getPlatformName } from '@/utils/platformConfig'

const store = useTaskStore()

const overviewStats = computed(() => {
  const total = store.tasks.length
  const done = store.tasks.filter((t) => t.status === 'done').length
  const doing = store.tasks.filter((t) => t.status === 'doing').length
  const todo = store.tasks.filter((t) => t.status === 'todo').length

  const totalLikes = store.tasks.reduce((sum, t) => sum + (t.result?.likes || 0), 0)
  const totalComments = store.tasks.reduce((sum, t) => sum + (t.result?.comments || 0), 0)

  return [
    { label: '总任务', value: total },
    { label: '已完成', value: done, trend: total > 0 ? Math.round((done / total) * 100) : 0 },
    { label: '进行中', value: doing },
    { label: '总互动', value: totalLikes + totalComments },
  ]
})

const platformDistribution = computed(() => {
  const max = Math.max(...Object.values(store.platformStats).map((s) => s.total), 1)
  return Object.entries(store.platformStats)
    .map(([platform, stats]) => ({
      platform,
      name: getPlatformName(platform),
      count: stats.total,
      color: getPlatformColor(platform),
      percentage: (stats.total / max) * 100,
    }))
    .sort((a, b) => b.count - a.count)
})

const platformCompletion = computed(() => {
  return Object.entries(store.platformStats)
    .map(([platform, stats]) => ({
      platform,
      name: getPlatformName(platform),
      rate: stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.rate - a.rate)
})

const topTasks = computed(() => {
  return store.tasks
    .filter((t) => t.result)
    .sort((a, b) => {
      const scoreA = (a.result?.likes || 0) + (a.result?.comments || 0) * 2 + (a.result?.views || 0) * 0.1
      const scoreB = (b.result?.likes || 0) + (b.result?.comments || 0) * 2 + (b.result?.views || 0) * 0.1
      return scoreB - scoreA
    })
    .slice(0, 10)
})
</script>
