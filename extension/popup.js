document.addEventListener('DOMContentLoaded', async () => {
  const content = document.getElementById('content');
  const scrapeBtn = document.getElementById('scrapeBtn');

  // 获取当前标签页
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(tab.url || '');

  const platforms = {
    'reddit.com': 'Reddit',
    'twitter.com': 'Twitter',
    'x.com': 'X',
    'producthunt.com': 'Product Hunt',
    'news.ycombinator.com': 'Hacker News',
    'indiehackers.com': 'Indie Hackers',
    'linkedin.com': 'LinkedIn',
    'youtube.com': 'YouTube',
    'medium.com': 'Medium',
    'dev.to': 'Dev.to',
  };

  const platform = Object.entries(platforms).find(([host]) => url.hostname.includes(host));

  if (!platform) {
    content.innerHTML = `<p class="error">⚠️ 当前页面不支持自动抓取</p>
      <p style="font-size:11px;color:#94a3b8;margin-top:4px;">支持的：Reddit, Twitter, PH, HN, IH, LinkedIn, YouTube, Medium, Dev.to</p>`;
    scrapeBtn.style.display = 'none';
    return;
  }

  content.innerHTML = `<p class="platform">已识别：${platform[1]}</p>`;

  scrapeBtn.addEventListener('click', async () => {
    scrapeBtn.textContent = '抓取中...';
    scrapeBtn.disabled = true;

    try {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          return new Promise((resolve) => {
            chrome.runtime.onMessage.addListener(function listener(response) {
              chrome.runtime.onMessage.removeListener(listener);
              resolve(response);
            });
            // 触发 content script 的 scrape
            window.postMessage({ source: 'promotrack-app', action: 'scrape', payload: {} }, '*');
          });
        },
      });

      const data = result.result;
      if (data?.error) throw new Error(data.error);

      content.innerHTML = `
        <p class="platform">${platform[1]} 数据</p>
        ${data.likes !== undefined ? `<div class="stat"><span>点赞 / Upvotes</span><span class="stat-value">${data.likes}</span></div>` : ''}
        ${data.comments !== undefined ? `<div class="stat"><span>评论</span><span class="stat-value">${data.comments}</span></div>` : ''}
        ${data.views !== undefined ? `<div class="stat"><span>浏览</span><span class="stat-value">${data.views}</span></div>` : ''}
        ${data.shares !== undefined ? `<div class="stat"><span>转发</span><span class="stat-value">${data.shares}</span></div>` : ''}
      `;
      scrapeBtn.textContent = '✅ 抓取成功';
    } catch (e) {
      content.innerHTML += `<p class="error">抓取失败：${e.message}</p>`;
      scrapeBtn.textContent = '重试';
      scrapeBtn.disabled = false;
    }
  });
});
