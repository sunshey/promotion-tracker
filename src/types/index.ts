export type Platform =
  | 'reddit'
  | 'twitter'
  | 'producthunt'
  | 'hackernews'
  | 'indiehackers'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'medium'
  | 'devto'
  | 'facebook'
  | 'custom'

export type TaskStatus = 'todo' | 'doing' | 'done' | 'archived'

export type Priority = 'low' | 'medium' | 'high'

export interface TaskResult {
  views?: number
  likes?: number
  comments?: number
  shares?: number
  clicks?: number
  conversions?: number
  notes?: string
}

export interface PromotionTask {
  id: string
  title: string
  platform: Platform
  content: string
  url?: string
  status: TaskStatus
  priority: Priority
  plannedAt: string // ISO date string
  completedAt?: string
  result?: TaskResult
  tags: string[]
  createdAt: string
  updatedAt: string
  // 自动抓取相关
  externalId?: string // 平台帖子ID，用于自动抓取关联
  lastSyncedAt?: string // 上次同步时间
  autoSync: boolean // 是否启用自动同步
}

export interface PlatformConfig {
  id: Platform
  name: string
  icon: string
  color: string
  supportsAutoSync: boolean
  syncMethod?: 'api' | 'extension' | 'manual'
}

export interface AutoSyncResult {
  taskId: string
  success: boolean
  data?: Partial<TaskResult>
  error?: string
  syncedAt: string
}

export type ViewMode = 'board' | 'calendar' | 'list'
