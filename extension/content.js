/**
 * PromoTrack Browser Extension - Content Script
 * 读取各平台页面数据并回传
 */

(function() {
  'use strict';

  const PLATFORM_DETECTORS = [
    { id: 'reddit', host: /reddit\.com/, extract: extractReddit },
    { id: 'twitter', host: /(twitter|x)\.com/, extract: extractTwitter },
    { id: 'producthunt', host: /producthunt\.com/, extract: extractProductHunt },
    { id: 'hackernews', host: /news\.ycombinator\.com/, extract: extractHackerNews },
    { id: 'indiehackers', host: /indiehackers\.com/, extract: extractIndieHackers },
    { id: 'linkedin', host: /linkedin\.com/, extract: extractLinkedIn },
    { id: 'youtube', host: /youtube\.com/, extract: extractYouTube },
    { id: 'medium', host: /medium\.com/, extract: extractMedium },
    { id: 'devto', host: /dev\.to/, extract: extractDevTo },
  ];

  function detectPlatform() {
    return PLATFORM_DETECTORS.find(p => p.host.test(location.hostname));
  }

  // Reddit
  function extractReddit() {
    const post = document.querySelector('[data-testid="post-container"]');
    if (!post) return null;
    const upvotes = document.querySelector('[data-testid="upvote-button"]')?.closest('button')?.textContent || '';
    const comments = Array.from(document.querySelectorAll('a')).find(a => /\d+\s*comment/i.test(a.textContent || ''))?.textContent || '';
    return {
      platform: 'reddit',
      url: location.href,
      title: document.title,
      likes: parseNumber(upvotes),
      comments: parseNumber(comments),
    };
  }

  // Twitter/X
  function extractTwitter() {
    const likesMatch = document.body.innerText.match(/(\d+[KMB]?)\s*Like/i);
    const retweetsMatch = document.body.innerText.match(/(\d+[KMB]?)\s*Repost/i);
    const repliesMatch = document.body.innerText.match(/(\d+[KMB]?)\s*Reply/i);
    return {
      platform: 'twitter',
      url: location.href,
      title: document.title,
      likes: parseKMB(likesMatch?.[1]),
      shares: parseKMB(retweetsMatch?.[1]),
      comments: parseKMB(repliesMatch?.[1]),
    };
  }

  // Product Hunt
  function extractProductHunt() {
    const upvotes = document.querySelector('[data-test="vote-button"]')?.textContent || '';
    const comments = document.querySelector('button[aria-label*="comment"]')?.textContent || '';
    return {
      platform: 'producthunt',
      url: location.href,
      title: document.title,
      likes: parseNumber(upvotes),
      comments: parseNumber(comments),
    };
  }

  // Hacker News
  function extractHackerNews() {
    const score = document.querySelector('.score')?.textContent || '';
    const commentLink = Array.from(document.querySelectorAll('a')).find(a => a.textContent?.includes('comment'));
    return {
      platform: 'hackernews',
      url: location.href,
      title: document.title,
      likes: parseNumber(score),
      comments: parseNumber(commentLink?.textContent),
    };
  }

  // Indie Hackers
  function extractIndieHackers() {
    const reactions = document.querySelector('[data-reactions-count]')?.getAttribute('data-reactions-count') || '';
    const comments = document.querySelector('[data-comments-count]')?.getAttribute('data-comments-count') || '';
    return {
      platform: 'indiehackers',
      url: location.href,
      title: document.title,
      likes: parseNumber(reactions),
      comments: parseNumber(comments),
    };
  }

  // LinkedIn
  function extractLinkedIn() {
    const reactions = document.querySelector('.social-details-social-counts__reactions-count')?.textContent || '';
    const comments = document.querySelector('.social-details-social-counts__comments')?.textContent || '';
    return {
      platform: 'linkedin',
      url: location.href,
      title: document.title,
      likes: parseNumber(reactions),
      comments: parseNumber(comments),
    };
  }

  // YouTube
  function extractYouTube() {
    const likes = document.querySelector('button[aria-label*="like"]')?.textContent || '';
    const views = document.querySelector('.ytd-video-view-count-renderer')?.textContent || document.querySelector('#info span')?.textContent || '';
    const comments = document.querySelector('#count .ytd-comments-header-renderer')?.textContent || '';
    return {
      platform: 'youtube',
      url: location.href,
      title: document.title,
      likes: parseNumber(likes),
      views: parseNumber(views),
      comments: parseNumber(comments),
    };
  }

  // Medium
  function extractMedium() {
    const claps = document.querySelector('button[data-testid="storyActionsClapButton"]')?.textContent || '';
    const responses = document.querySelector('button[data-testid="storyActionsResponsesButton"]')?.textContent || '';
    return {
      platform: 'medium',
      url: location.href,
      title: document.title,
      likes: parseNumber(claps),
      comments: parseNumber(responses),
    };
  }

  // Dev.to
  function extractDevTo() {
    const reactions = document.querySelector('.reactions-count')?.textContent || '';
    const comments = document.querySelector('.comments-count')?.textContent || '';
    return {
      platform: 'devto',
      url: location.href,
      title: document.title,
      likes: parseNumber(reactions),
      comments: parseNumber(comments),
    };
  }

  // 工具函数
  function parseNumber(str) {
    if (!str) return undefined;
    const n = parseInt(str.replace(/[^\d]/g, ''), 10);
    return isNaN(n) ? undefined : n;
  }

  function parseKMB(str) {
    if (!str) return undefined;
    const num = parseFloat(str.replace(/[^\d.]/g, ''));
    if (isNaN(num)) return undefined;
    if (str.includes('K')) return Math.round(num * 1000);
    if (str.includes('M')) return Math.round(num * 1000000);
    if (str.includes('B')) return Math.round(num * 1000000000);
    return num;
  }

  // 接收来自 PromoTrack 网页的请求
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data?.source !== 'promotrack-app') return;
    if (event.data?.action !== 'scrape') return;

    const platform = detectPlatform();
    if (!platform) {
      window.postMessage({
        source: 'promotrack-extension',
        payload: { error: '无法识别当前平台' }
      }, '*');
      return;
    }

    // 延迟一下确保页面加载完成
    setTimeout(() => {
      const data = platform.extract();
      window.postMessage({
        source: 'promotrack-extension',
        payload: {
          taskId: event.data.payload.taskId,
          result: data,
        }
      }, '*');
    }, 500);
  });

  // 扩展图标点击时也触发抓取
  if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'scrape') {
        const platform = detectPlatform();
        if (!platform) {
          sendResponse({ error: '不支持的平台' });
          return;
        }
        const data = platform.extract();
        sendResponse(data);
      }
    });
  }
})();
