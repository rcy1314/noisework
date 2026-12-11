(function () {
  const root = document.getElementById('music-player');
  const button = document.getElementById('music-load');
  const status = document.getElementById('music-status');
  let pending = false;
  let loaded = false;
  let playerScript;

  function loadPlayer() {
    if (window.APlayer) return Promise.resolve();
    if (playerScript) return playerScript;
    if (!document.getElementById('music-player-style')) {
      const style = document.createElement('link');
      style.id = 'music-player-style';
      style.rel = 'stylesheet';
      style.href = 'css/APlayer.min.css';
      document.head.appendChild(style);
    }
    playerScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        script.remove();
        reject(new Error('Player timeout'));
      }, 6000);
      script.src = 'js/APlayer.min.js';
      script.onload = () => {
        clearTimeout(timer);
        window.APlayer ? resolve() : reject(new Error('Player unavailable'));
      };
      script.onerror = () => {
        clearTimeout(timer);
        script.remove();
        reject(new Error('Player unavailable'));
      };
      document.head.appendChild(script);
    }).catch(error => {
      playerScript = null;
      throw error;
    });
    return playerScript;
  }

  async function loadMusic() {
    if (pending || loaded) return;
    pending = true;
    button.disabled = true;
    status.textContent = '正在加载音乐…';
    try {
      let tracks;
      const endpoints = ['https://api.i-meto.com/meting/api', 'https://api.injahow.cn/meting/'];
      for (const endpoint of endpoints) {
        try {
          const data = await window.pageResources.fetchJSON(`${endpoint}?server=netease&type=playlist&id=128460001`, 4000);
          if (!Array.isArray(data) || !data.length || !data.every(track => typeof track.url === 'string')) {
            throw new Error('Invalid playlist');
          }
          tracks = data;
          break;
        } catch (error) {}
      }
      if (!tracks) throw new Error('Playlist unavailable');
      await loadPlayer();
      new window.APlayer({
        container: document.getElementById('music-audio'),
        audio: tracks,
        autoplay: false,
        preload: 'none',
        mutex: true,
        listMaxHeight: '130px',
        lrcType: 3,
        storageName: 'metingjs'
      });
      loaded = true;
      button.hidden = true;
      status.textContent = '';
    } catch (error) {
      status.textContent = '音乐暂时无法连接，可以稍后重试。';
      button.textContent = '重新加载音乐';
    } finally {
      pending = false;
      button.disabled = false;
    }
  }

  button.addEventListener('click', loadMusic);
  window.pageResources.whenVisible(root, loadMusic);
})();
