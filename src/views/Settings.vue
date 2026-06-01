<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <h1 class="text-lg font-bold text-text">设置</h1>

    <!-- 数据管理 -->
    <div class="bg-surface border border-border rounded-xl p-4 space-y-4">
      <h2 class="text-sm font-bold text-text">数据管理</h2>

      <div class="flex flex-wrap gap-3">
        <button
          @click="exportData"
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          <Download class="w-4 h-4" />
          导出数据 (JSON)
        </button>
        <label
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-surface text-text border border-border hover:bg-bg transition-colors cursor-pointer"
        >
          <Upload class="w-4 h-4" />
          导入数据
          <input type="file" accept=".json" class="hidden" @change="importData" />
        </label>
        <button
          @click="clearAll"
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
        >
          <Trash2 class="w-4 h-4" />
          清空数据
        </button>
      </div>

      <p class="text-[10px] text-text-muted">数据目前存储在浏览器本地，建议定期导出备份。</p>
    </div>

    <!-- UTM 链接生成器 -->
    <div class="bg-surface border border-border rounded-xl p-4 space-y-4">
      <h2 class="text-sm font-bold text-text">UTM 链接生成器</h2>

      <div class="space-y-3">
        <div>
          <label class="block text-xs text-text-muted mb-1">目标链接</label>
          <input v-model="utmForm.url" type="url" placeholder="https://your-product.com"
            class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-text-muted mb-1">来源 (utm_source)</label>
            <select v-model="utmForm.source"
              class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50">
              <option value="">自定义</option>
              <option value="reddit">Reddit</option>
              <option value="twitter">Twitter</option>
              <option value="producthunt">Product Hunt</option>
              <option value="hackernews">Hacker News</option>
              <option value="linkedin">LinkedIn</option>
              <option value="medium">Medium</option>
            </select>
            <input v-if="utmForm.source === ''" v-model="utmForm.customSource" type="text" placeholder="自定义来源"
              class="mt-2 w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label class="block text-xs text-text-muted mb-1">媒介 (utm_medium)</label>
            <input v-model="utmForm.medium" type="text" placeholder="social"
              class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
        <div>
          <label class="block text-xs text-text-muted mb-1">活动 (utm_campaign)</label>
          <input v-model="utmForm.campaign" type="text" placeholder="product-launch-2024"
            class="w-full px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
      </div>

      <div v-if="utmResult" class="p-3 bg-bg border border-border rounded-lg">
        <div class="flex items-center justify-between gap-3">
          <code class="text-xs text-primary break-all">{{ utmResult }}</code>
          <button @click="copyUtm" class="p-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex-shrink-0">
            <Copy class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- 自动同步 -->
    <div class="bg-surface border border-border rounded-xl p-4 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-bold text-text">自动同步设置</h2>
        <button @click="syncAll" :disabled="syncing"
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-primary text-white hover:bg-primary-hover transition-colors disabled:opacity-50">
          <RefreshCw :class="['w-3.5 h-3.5', syncing && 'animate-spin']" />
          全部同步
        </button>
      </div>

      <div class="space-y-2">
        <div class="flex items-center justify-between p-3 bg-bg rounded-lg border border-border/50">
          <div class="flex items-center gap-2">
            <Monitor class="w-4 h-4 text-[#FF6600]" />
            <span class="text-xs text-text">Hacker News</span>
            <span class="text-[10px] text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded">已支持</span>
          </div>
          <span class="text-[10px] text-text-muted">Algolia API</span>
        </div>
        <div class="flex items-center justify-between p-3 bg-bg rounded-lg border border-border/50">
          <div class="flex items-center gap-2">
            <Globe class="w-4 h-4 text-text-muted" />
            <span class="text-xs text-text">其他平台</span>
            <span class="text-[10px] text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded">需浏览器扩展</span>
          </div>
          <span class="text-[10px] text-text-muted">开发中</span>
        </div>
      </div>

      <p class="text-[10px] text-text-muted leading-relaxed">
        浏览器扩展方案：安装扩展后，在目标推广页面点击抓取按钮，即可将浏览量、点赞数等数据自动回传至 PromoTrack。
        扩展正在开发中，预计下一版本发布。
      </p>
    </div>

    <!-- 关于 -->
    <div class="bg-surface border border-border rounded-xl p-4">
      <h2 class="text-sm font-bold text-text mb-2">关于 PromoTrack</h2>
      <p class="text-xs text-text-muted leading-relaxed">
        PromoTrack 是一款专注于海外平台推广管理的工具，帮助独立开发者和小团队系统化管理多平台推广计划。
        数据本地存储，安全可靠。
      </p>
      <p class="text-[10px] text-text-muted mt-2">Version 0.1.0</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Download, Upload, Trash2, Copy, RefreshCw, Monitor, Globe } from 'lucide-vue-next'
import { useTaskStore } from '@/stores/taskStore'
import { generateUtmUrl } from '@/utils/autoSync'

const store = useTaskStore()
const syncing = ref(false)

// UTM
const utmForm = ref({
  url: '',
  source: 'reddit',
  customSource: '',
  medium: 'social',
  campaign: '',
})

const utmResult = computed(() => {
  if (!utmForm.value.url) return ''
  const source = utmForm.value.source === '' ? utmForm.value.customSource : utmForm.value.source
  if (!source) return ''
  return generateUtmUrl(utmForm.value.url, source, utmForm.value.medium, utmForm.value.campaign || undefined)
})

function copyUtm() {
  if (utmResult.value) {
    navigator.clipboard.writeText(utmResult.value)
    alert('已复制到剪贴板')
  }
}

// 数据
function exportData() {
  const data = store.exportData()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `promotrack-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function importData(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      store.importData(reader.result as string)
      alert('导入成功')
    } catch {
      alert('导入失败，请检查文件格式')
    }
  }
  reader.readAsText(file)
}

function clearAll() {
  if (confirm('确定清空所有数据？此操作不可恢复。')) {
    store.tasks = []
  }
}

async function syncAll() {
  syncing.value = true
  const results = await store.syncAllEnabled()
  syncing.value = false
  const success = results.filter((r) => r.success).length
  const failed = results.length - success
  alert(`同步完成：成功 ${success} 个，失败 ${failed} 个`)
}
</script>
