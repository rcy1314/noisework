// 目前已修改为私有的rss2json的api key进行监测更新，除本站外这个key无法加入到其它域名，请修改为自己的key，默认每1小时更新限制
// 要使用完全免费的rss2json的api调用获取代码请查看https://www.noiseblogs.top/posts/fcbd92b4或访问https://noisevip.cn/17001.html
var rssContainer = document.querySelector('.rss-container');
var rssItem = document.getElementById('rss-item');
var rssSources = [
  'https://www.noiseblogs.top/atom.xml',
  'https://noisevip.cn/rss',
  // 添加更多的RSS信息源
];
var currentRssIndex = 0;
var currentRssItemIndex = 0;
var apiKey = 'iaizwlvnlvypvn1qcjnossrguhsckfdsxlqppbur'; // 替换为你的API密钥
var rssCache = {};
var rssPending = {};
var rssClosed = false;

async function getRssData(url) {
  var cached = rssCache[url];
  if (!cached) {
    try {
      cached = JSON.parse(localStorage.getItem('rss:' + url));
      if (cached && Array.isArray(cached.data.items)) rssCache[url] = cached;
      else cached = null;
    } catch (error) { cached = null; }
  }
  if (cached && Date.now() - cached.time < 3600000) return cached.data;
  if (rssPending[url]) return rssPending[url];
  rssPending[url] = window.pageResources.fetchJSON(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}&api_key=${apiKey}`, 5000)
    .then(data => {
      if (!Array.isArray(data.items) || !data.items.length) throw new Error('Empty RSS');
      rssCache[url] = { time: Date.now(), data: data };
      try { localStorage.setItem('rss:' + url, JSON.stringify(rssCache[url])); } catch (error) {}
      return data;
    }).catch(error => {
      if (cached) return cached.data;
      throw error;
    }).finally(() => { delete rssPending[url]; });
  return rssPending[url];
}

function fetchRssItems(url) {
  getRssData(url)
    .then(data => {
      rssItem.innerHTML = ''; // 清空之前的RSS项

      if (data.items && data.items.length > 0) {
        var item = data.items[currentRssItemIndex % data.items.length];
        var pubDate = new Date(item.pubDate);
        var formattedDate = pubDate.toLocaleDateString();

        var imgRegex = /<img[^>]+src="([^">]+)"/g;
        var match;
        var thumbnails = [];
        while ((match = imgRegex.exec(item.content)) !== null) {
          thumbnails.push(match[1]);
          if (thumbnails.length === 3) break;
        }

        var thumbnailUrl = thumbnails.find(url => url) || '';

        var rssLink = document.createElement('div');
        rssLink.classList.add('rss-link');
        rssLink.innerHTML = `
          <a href="${item.link}" target="_blank">
            ${item.title} - ${formattedDate}
            <span class="thumbnail-container" style="display: none;"></span>
          </a>
        `;

        var thumbnailContainer = rssLink.querySelector('.thumbnail-container');

        if (thumbnailUrl) {
          var img = new Image();
          img.src = thumbnailUrl;
          img.alt = "缩略图";
          img.width = 50;
          img.height = 50;

          img.onload = function() {
            thumbnailContainer.appendChild(img);
            thumbnailContainer.style.display = 'block'; // 仅在图片加载成功后显示
          };

          img.onerror = function() {
            console.error('Image could not be loaded:', thumbnailUrl);
            thumbnailContainer.style.display = 'none'; // 图片加载失败时隐藏
          };
        }

        rssItem.appendChild(rssLink);
        if (!rssClosed) rssContainer.classList.add('open');

        currentRssItemIndex = (currentRssItemIndex + 1) % data.items.length;
        if (currentRssItemIndex === 0) {
          currentRssIndex = (currentRssIndex + 1) % rssSources.length;
        }
      } else {
        showError();
      }
    })
    .catch(error => {
      console.error('Fetch error:', error);
      showError();
    });
}

function showError() {
  if (!rssItem.children.length) rssContainer.classList.remove('open');
}

function updateRss() {
  if (rssClosed || document.hidden || window.innerWidth < 600) return;
  fetchRssItems(rssSources[currentRssIndex]);
  currentRssIndex = (currentRssIndex + 1) % rssSources.length;
}

setTimeout(updateRss, 4000);

// 点击关闭按钮后隐藏容器
var closeButton = document.getElementById('close-button');
closeButton.addEventListener('click', function() {
  rssClosed = true;
  rssContainer.style.display = 'none';
});

// 每隔8秒变换一次信息
setInterval(updateRss, 8000);
