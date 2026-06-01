import type { TaskResult } from '@/types'

/**
 * Hacker News Algolia API - 免费公开
 * https://hn.algolia.com/api
 */
export async function fetchHackerNewsStats(itemId: string): Promise<Partial<TaskResult>> {
  const res = await fetch(`https://hn.algolia.com/api/v1/items/${itemId}`)
  if (!res.ok) throw new Error(`HN API error: ${res.status}`)
  const data = await res.json()

  return {
    views: data.points || 0,
    likes: data.points || 0,
    comments: data.children?.length || 0,
  }
}

/**
 * 预留：浏览器扩展通信接口
 * 扩展安装后，可以通过 postMessage 或自定义事件回传数据
 */
export function setupExtensionListener(
  onData: (data: { taskId: string; result: Partial<TaskResult> }) => void
) {
  window.addEventListener('message', (event) => {
    if (event.source !== window) return
    if (event.data?.source === 'promotrack-extension') {
      onData(event.data.payload)
    }
  })
}

/**
 * 向浏览器扩展发送消息（请求抓取特定页面）
 */
export function requestExtensionScrape(taskId: string, url: string) {
  window.postMessage(
    {
      source: 'promotrack-app',
      action: 'scrape',
      payload: { taskId, url },
    },
    '*'
  )
}

/**
 * UTM 链接生成器
 */
export function generateUtmUrl(
  baseUrl: string,
  source: string,
  medium: string = 'social',
  campaign?: string
): string {
  const url = new URL(baseUrl)
  url.searchParams.set('utm_source', source)
  url.searchParams.set('utm_medium', medium)
  if (campaign) url.searchParams.set('utm_campaign', campaign)
  return url.toString()
}

/**
 * 从 URL 提取平台帖子ID
 */
export function extractExternalId(platform: string, url: string): string | null {
  try {
    const u = new URL(url)

    if (platform === 'hackernews') {
      // https://news.ycombinator.com/item?id=123456
      const id = u.searchParams.get('id')
      if (id) return id
    }

    if (platform === 'reddit') {
      // https://www.reddit.com/r/subreddit/comments/xxxxxx/title/
      const match = u.pathname.match(/\/comments\/([a-z0-9]+)/)
      if (match) return match[1]
    }

    if (platform === 'producthunt') {
      // https://www.producthunt.com/posts/product-name
      const match = u.pathname.match(/\/posts\/(.+)/)
      if (match) return match[1]
    }

    return null
  } catch {
    return null
  }
}
