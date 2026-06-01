<template>
  <div
    class="group bg-surface border border-border rounded-lg p-3 cursor-move hover:shadow-md hover:border-primary/30 transition-all"
    draggable="true"
    @dragstart="$emit('dragstart', $event, task.id)"
  >
    <div class="flex items-start justify-between gap-2 mb-2">
      <span
        class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
        :style="{ backgroundColor: platformColor + '18', color: platformColor }"
      >
        {{ platformName }}
      </span>
      <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          @click.stop="$emit('edit', task)"
          class="p-1 rounded text-text-muted hover:text-primary hover:bg-primary/10 transition-colors"
        >
          <Pencil class="w-3 h-3" />
        </button>
        <button
          @click.stop="$emit('delete', task.id)"
          class="p-1 rounded text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors"
        >
          <Trash2 class="w-3 h-3" />
        </button>
      </div>
    </div>

    <h4 class="text-xs font-semibold text-text mb-1.5 line-clamp-2">{{ task.title }}</h4>

    <p v-if="task.content" class="text-[11px] text-text-muted mb-2 line-clamp-2 leading-relaxed">
      {{ task.content }}
    </p>

    <div v-if="task.url" class="mb-2">
      <a
        :href="task.url" target="_blank" rel="noopener"
        class="inline-flex items-center gap-1 text-[10px] text-primary hover:underline truncate max-w-full"
      >
        <Link class="w-3 h-3 flex-shrink-0" />
        <span class="truncate">{{ task.url }}</span>
      </a>
    </div>

    <div class="flex flex-wrap gap-1 mb-2">
      <span
        v-for="tag in task.tags.slice(0, 3)" :key="tag"
        class="px-1.5 py-0.5 bg-border/50 text-text-muted text-[10px] rounded"
      >
        {{ tag }}
      </span>
    </div>

    <div class="flex items-center justify-between pt-2 border-t border-border/50">
      <div class="flex items-center gap-2">
        <span
          class="w-2 h-2 rounded-full"
          :class="{
            'bg-gray-400': task.priority === 'low',
            'bg-yellow-400': task.priority === 'medium',
            'bg-red-500': task.priority === 'high',
          }"
          :title="`优先级: ${priorityLabel}`"
        />
        <span class="text-[10px] text-text-muted">{{ formatDate(task.plannedAt) }}</span>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="task.autoSync && task.externalId"
          @click.stop="sync"
          :disabled="syncing"
          class="p-1 rounded text-text-muted hover:text-primary hover:bg-primary/10 transition-colors disabled:opacity-50"
          title="同步数据"
        >
          <RefreshCw :class="['w-3 h-3', syncing && 'animate-spin']" />
        </button>
        <span v-if="task.result?.likes !== undefined" class="flex items-center gap-0.5 text-[10px] text-text-muted">
          <ThumbsUp class="w-3 h-3" />
          {{ task.result.likes }}
        </span>
      </div>
    </div>

    <!-- 同步错误提示 -->
    <div v-if="syncError" class="mt-2 px-2 py-1 bg-red-500/10 text-red-500 text-[10px] rounded">
      {{ syncError }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Pencil, Trash2, Link, RefreshCw, ThumbsUp } from 'lucide-vue-next'
import type { PromotionTask } from '@/types'
import { getPlatformConfig } from '@/utils/platformConfig'
import { useTaskStore } from '@/stores/taskStore'

const props = defineProps<{
  task: PromotionTask
}>()

defineEmits<{
  (e: 'dragstart', event: DragEvent, id: string): void
  (e: 'edit', task: PromotionTask): void
  (e: 'delete', id: string): void
}>()

const store = useTaskStore()
const syncing = ref(false)
const syncError = ref('')

const platformConfig = getPlatformConfig(props.task.platform)
const platformName = platformConfig?.name || props.task.platform
const platformColor = platformConfig?.color || '#6B7280'

const priorityLabel = {
  low: '低',
  medium: '中',
  high: '高',
}[props.task.priority]

function formatDate(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

async function sync() {
  syncing.value = true
  syncError.value = ''
  const result = await store.syncTask(props.task.id)
  syncing.value = false
  if (!result.success) {
    syncError.value = result.error || '同步失败'
    setTimeout(() => syncError.value = '', 3000)
  }
}
</script>
