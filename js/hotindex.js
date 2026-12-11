// 定义API接口,请自己部署自己的api，不要使用我的
// 定义API接口
const primaryEndpoints = ['https://hot.noisework.cn', 'https://hot.noisedh.link'];

const apiEndpoints = {
  zhihu: '/zhihu',
  weibo: '/sina',
  bilibili: '/bilibili',
  douyin: '/douyin',
  baidu: '/tieba',
  toutiao: '/toutiao',
  v2ex: '/v2ex',
  hellogithub: '/hellogithub'
};
const pendingHotlists = new Set();

// 使用 fetch API 从不同的API端点请求数据
function fetchData(target) {
  if (pendingHotlists.has(target)) return;
  pendingHotlists.add(target);
  const updateTimeElement = document.getElementById(target).querySelector('.update-time');
  updateTimeElement.textContent = '数据更新时间: 加载中...';

  const endpointPath = apiEndpoints[target];
  let currentEndpointIndex = 0; // 默认使用第一个API

  const fetchFromEndpoint = (url) => {
    window.pageResources.fetchJSON(url, 4000)
      .then(data => {
        if (!Array.isArray(data.data)) throw new Error('Invalid hotlist');
        loadData(data.data, target);
        updateTimeElement.textContent = `数据更新时间: ${new Date().toLocaleString()}`;
        saveDataToLocalStorage(target, data.data); // 保存数据到本地存储
        pendingHotlists.delete(target);
      })
      .catch(error => {
        console.error('Error fetching data from', url, error);
        currentEndpointIndex++;
        if (currentEndpointIndex < primaryEndpoints.length) {
          fetchFromEndpoint(`${primaryEndpoints[currentEndpointIndex]}${endpointPath}`);
        } else {
          pendingHotlists.delete(target);
          const list = document.getElementById(target + '-list');
          updateTimeElement.textContent = list.children.length
            ? '网络较慢，显示上次内容' : '暂时无法加载，点击刷新重试';
        }
      });
  };

  fetchFromEndpoint(`${primaryEndpoints[currentEndpointIndex]}${endpointPath}`);
}

function loadData(data, target) {
  const list = document.getElementById(target + '-list');
  list.innerHTML = ''; // 清空列表
  if (Array.isArray(data)) {
    data.forEach((item, index) => {
      const li = document.createElement('li');
      li.textContent = item.title || 'No title';
      li.setAttribute('data-index', `${index + 1}.`);
      const url = (window.innerWidth > 768) ? item.url : item.mobileUrl || '#';
      li.addEventListener('click', () => {
        window.open(url, '_blank');
      });
      list.appendChild(li);
    });
  } else {
    const li = document.createElement('li');
    li.textContent = 'No data received';
    list.appendChild(li);
  }
}

function saveDataToLocalStorage(target, data) {
  try {
    localStorage.setItem(target, JSON.stringify(data));
  } catch (error) {}
}

function loadFromLocalStorage(target) {
  try {
    const storedData = localStorage.getItem(target);
    if (storedData) {
      const data = JSON.parse(storedData);
      if (!Array.isArray(data)) return;
      const updateTimeElement = document.getElementById(target).querySelector('.update-time');
      updateTimeElement.textContent = '已载入上次内容';
      loadData(data, target);
    }
  } catch (error) {}
}

function refreshData(target) {
  fetchData(target);
}

// 页面加载时初始化数据
document.addEventListener('DOMContentLoaded', () => {
  const targets = Object.keys(apiEndpoints);
  targets.forEach(target => {
    loadFromLocalStorage(target);
    window.pageResources.whenVisible(document.getElementById(target), () => fetchData(target));
  });
});
