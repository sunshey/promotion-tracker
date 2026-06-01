<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="close" />
      <div class="relative bg-surface border border-border rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-4 border-b border-border">
          <h3 class="text-sm font-bold text-text">{{ isEdit ? '编辑推广任务' : '新建推广任务' }}</h3>
          <button @click="close" class="p-1 rounded-md hover:bg-surface text-text-muted hover:text-text transition-colors">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="save" class="p-4 space-y-4">
          <div>
            <label class="block text-xs font-medium text-text-muted mb-1.5">标题 <span class="text-red-500">*</span></label>
            <input v-model="form.title" type="text" required placeholder="例如：Product Hunt 发布 v2.0"
              class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-text-muted mb-1.5">推广平台 <span class="text-red-500">*</span></label>
              <select v-model="form.platform" required
                class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all">
                <option v-for="p in PLATFORM_CONFIGS" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-text-muted mb-1.5">状态</label>
              <select v-model="form.status"
                class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all">
                <option value="todo">待推广</option>
                <option value="doing">进行中</option>
                <option value="done">已完成</option>
                <option value="archived">已归档</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-text-muted mb-1.5">优先级</label>
              <select v-model="form.priority"
                class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all">
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-text-muted mb-1.5">计划时间</label>
              <input v-model="form.plannedAt" type="datetime-local" required
                class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-text-muted mb-1.5">推广链接</label>
            <input v-model="form.url" type="url" placeholder="https://..."
              class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" />
            <p v-if="extractedId" class="mt-1 text-[10px] text-emerald-500">已提取帖子 ID: {{ extractedId }}</p>
          </div>

          <div>
            <label class="block text-xs font-medium text-text-muted mb-1.5">推广文案 / 备注</label>
            <textarea v-model="form.content" rows="4" placeholder="填写推广内容草稿或备注..."
              class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none" />
          </div>

          <div>
            <label class="block text-xs font-medium text-text-muted mb-1.5">标签（回车添加）</label>
            <div class="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-bg border border-border rounded-lg min-h-[38px]">
              <span v-for="(tag, i) in form.tags" :key="tag"
                class="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full">
                {{ tag }}
                <button type="button" @click="removeTag(i)" class="hover:text-red-500 transition-colors">
                  <X class="w-3 h-3" />
                </button>
              </span>
              <input v-model="tagInput" @keydown.enter.prevent="addTag"
                type="text" placeholder="添加标签..."
                class="flex-1 min-w-[80px] bg-transparent text-sm text-text placeholder:text-text-muted/50 focus:outline-none" />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <input v-model="form.autoSync" id="autoSync" type="checkbox"
              class="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
            <label for="autoSync" class="text-xs text-text-muted cursor-pointer">
              启用自动同步（从平台抓取互动数据）
            </label>
          </div>

          <div v-if="form.status === 'done'" class="grid grid-cols-2 gap-3 p-3 bg-surface rounded-lg border border-border">
            <p class="col-span-2 text-xs font-medium text-text-muted mb-1">推广效果</p>
            <input v-model.number="form.result.views" type="number" placeholder="浏览量" class="px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <input v-model.number="form.result.likes" type="number" placeholder="点赞/Points" class="px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <input v-model.number="form.result.comments" type="number" placeholder="评论数" class="px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <input v-model.number="form.result.clicks" type="number" placeholder="点击数" class="px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button type="button" @click="close"
              class="px-4 py-2 rounded-lg text-xs font-medium text-text-muted hover:text-text hover:bg-surface border border-border transition-colors">
              取消
            </button>
            <button type="submit"
              class="px-4 py-2 rounded-lg text-xs font-medium bg-primary text-white hover:bg-primary-hover transition-colors">
              {{ isEdit ? '保存修改' : '创建任务' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { useTaskStore } from '@/stores/taskStore'
import { PLATFORM_CONFIGS } from '@/utils/platformConfig'
import { extractExternalId } from '@/utils/autoSync'
import type { PromotionTask, Platform, TaskStatus, Priority } from '@/types'

interface FormData {
  title: string
  platform: Platform
  content: string
  url: string
  status: TaskStatus
  priority: Priority
  plannedAt: string
  tags: string[]
  autoSync: boolean
  result: {
    views: number | undefined
    likes: number | undefined
    comments: number | undefined
    clicks: number | undefined
  }
}

const props = defineProps<{
  modelValue: boolean
  editTask?: PromotionTask
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
}>()

const store = useTaskStore()
const tagInput = ref('')

const isEdit = computed(() => !!props.editTask)

function defaultForm(): FormData {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return {
    title: '',
    platform: 'reddit',
    content: '',
    url: '',
    status: 'todo',
    priority: 'medium',
    plannedAt: now.toISOString().slice(0, 16),
    tags: [],
    autoSync: false,
    result: { views: undefined, likes: undefined, comments: undefined, clicks: undefined },
  }
}

const form = ref<FormData>(defaultForm())

watch(() => props.editTask, (task) => {
  if (task) {
    form.value = {
      title: task.title,
      platform: task.platform,
      content: task.content,
      url: task.url || '',
      status: task.status,
      priority: task.priority,
      plannedAt: task.plannedAt.slice(0, 16),
      tags: [...task.tags],
      autoSync: task.autoSync,
      result: {
        views: task.result?.views,
        likes: task.result?.likes,
        comments: task.result?.comments,
        clicks: task.result?.clicks,
      },
    }
  } else {
    form.value = defaultForm()
  }
}, { immediate: true })

const extractedId = computed(() => {
  if (!form.value.url || !form.value.platform) return null
  return extractExternalId(form.value.platform, form.value.url)
})

function addTag() {
  const t = tagInput.value.trim()
  if (t && !form.value.tags.includes(t)) {
    form.value.tags.push(t)
  }
  tagInput.value = ''
}

function removeTag(i: number) {
  form.value.tags.splice(i, 1)
}

function close() {
  emit('update:modelValue', false)
}

function save() {
  const payload = {
    ...form.value,
    plannedAt: new Date(form.value.plannedAt).toISOString(),
    externalId: extractedId.value || undefined,
    result: form.value.status === 'done' ? {
      views: form.value.result.views,
      likes: form.value.result.likes,
      comments: form.value.result.comments,
      clicks: form.value.result.clicks,
    } : undefined,
  }

  if (isEdit.value && props.editTask) {
    store.updateTask(props.editTask.id, payload)
  } else {
    store.addTask(payload)
  }
  close()
}
</script>
