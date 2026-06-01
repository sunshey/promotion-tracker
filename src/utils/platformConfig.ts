import type { PlatformConfig } from '@/types'

export const PLATFORM_CONFIGS: PlatformConfig[] = [
  { id: 'reddit', name: 'Reddit', icon: 'MessageCircle', color: '#FF4500', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'twitter', name: 'Twitter / X', icon: 'Twitter', color: '#000000', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'producthunt', name: 'Product Hunt', icon: 'Award', color: '#DA552F', supportsAutoSync: true, syncMethod: 'api' },
  { id: 'hackernews', name: 'Hacker News', icon: 'Monitor', color: '#FF6600', supportsAutoSync: true, syncMethod: 'api' },
  { id: 'indiehackers', name: 'Indie Hackers', icon: 'Users', color: '#0E2439', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'linkedin', name: 'LinkedIn', icon: 'Linkedin', color: '#0A66C2', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'youtube', name: 'YouTube', icon: 'Youtube', color: '#FF0000', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'tiktok', name: 'TikTok', icon: 'Music', color: '#000000', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'medium', name: 'Medium', icon: 'BookOpen', color: '#000000', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'devto', name: 'Dev.to', icon: 'Code', color: '#0A0A0A', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'facebook', name: 'Facebook', icon: 'Facebook', color: '#1877F2', supportsAutoSync: false, syncMethod: 'extension' },
  { id: 'custom', name: '自定义', icon: 'Globe', color: '#6B7280', supportsAutoSync: false, syncMethod: 'manual' },
]

export function getPlatformConfig(id: string): PlatformConfig | undefined {
  return PLATFORM_CONFIGS.find((p) => p.id === id)
}

export function getPlatformColor(id: string): string {
  return getPlatformConfig(id)?.color || '#6B7280'
}

export function getPlatformName(id: string): string {
  return getPlatformConfig(id)?.name || id
}
