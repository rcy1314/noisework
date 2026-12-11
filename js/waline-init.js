(function () {
  const root = document.getElementById('waline');
  if (!root) return;
  const threadPaths = { '/index.html': '/', '/index': '/', '/home': '/home.html' };
  const threadPath = threadPaths[location.pathname] || location.pathname;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  root.before(status);
  let pending = false;
  let attempt = 0;

  function loadClient() {
    const retry = attempt++ ? `?retry=${Date.now()}` : '';
    return new Promise((resolve, reject) => {
      let settled = false;
      let failures = 0;
      let backupStarted = false;
      const finish = client => {
        if (settled) return;
        settled = true;
        clearTimeout(backupTimer);
        clearTimeout(deadline);
        resolve(client);
      };
      const fail = () => {
        failures++;
        if (!backupStarted) startBackup();
        if (failures === 2 && !settled) {
          settled = true;
          clearTimeout(backupTimer);
          clearTimeout(deadline);
          reject(new Error('Comment client unavailable'));
        }
      };
      const startBackup = () => {
        if (backupStarted || settled) return;
        backupStarted = true;
        import(`https://unpkg.com/@waline/client@3.16.3/dist/waline.js${retry}`).then(finish, fail);
      };
      const backupTimer = setTimeout(startBackup, 2500);
      const deadline = setTimeout(() => {
        settled = true;
        clearTimeout(backupTimer);
        reject(new Error('Comment client timeout'));
      }, 15000);
      import(`./vendor/waline-3.16.3.js${retry}`).then(finish, fail);
    });
  }

  async function start() {
    if (pending) return;
    pending = true;
    status.textContent = '正在加载留言…';
    try {
      const { init } = await loadClient();
      init({
        el: root,
        serverURL: 'https://ment.noisework.cn',
        path: threadPath,
        reaction: false,
        meta: ['nick', 'mail', 'link'],
        requiredMeta: ['mail', 'nick'],
        pageview: true,
        search: false,
        wordLimit: 200,
        pageSize: 5,
        avatar: 'monsterid',
        emoji: [],
        imageUploader: false,
        noCopyright: true,
        subscribe: false
      });
      status.remove();
    } catch (error) {
      status.textContent = '留言暂时无法连接。';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重试加载';
      retry.addEventListener('click', start);
      status.append(retry);
    } finally {
      pending = false;
    }
  }

  start();
})();
