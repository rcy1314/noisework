(function () {
    const root = document.getElementById('waline');
    const status = document.getElementById('comments-status');
    const statusText = document.getElementById('comments-status-text');
    const retry = document.getElementById('comments-retry');
    if (!root || !status || !statusText || !retry) return;

    let instance;
    let loading = false;
    let timeout;
    let attempt = 0;
    let observer;
    let client;

    function showError(message) {
        clearTimeout(timeout);
        loading = false;
        status.hidden = false;
        statusText.textContent = message;
        retry.textContent = '重试';
        retry.hidden = false;
    }

    function checkComments() {
        if (root.querySelector('.wl-cards .wl-card, .wl-empty')) {
            clearTimeout(timeout);
            loading = false;
            status.hidden = true;
        } else if (root.querySelector('.wl-operation button') && !root.querySelector('.wl-cards + .wl-loading')) {
            showError('留言服务暂时无法连接，请稍后重试。');
        }
    }

    new MutationObserver(checkComments).observe(root, { childList: true, subtree: true });

    async function loadComments() {
        if (loading) return;
        if (observer) observer.disconnect();
        loading = true;
        const currentAttempt = ++attempt;
        status.hidden = false;
        statusText.textContent = '正在加载留言…';
        retry.hidden = true;
        clearTimeout(timeout);
        timeout = setTimeout(function () {
            showError('留言加载超时，请检查网络后重试。');
        }, 12000);

        if (instance) {
            const refresh = root.querySelector('.wl-operation button');
            if (refresh) {
                refresh.click();
                return;
            }
        }

        try {
            client = client || await import('./vendor/waline-3.16.3.js' + (currentAttempt > 1 ? '?retry=' + currentAttempt : ''));
            if (currentAttempt !== attempt) return;
            const draft = root.querySelector('textarea')?.value;
            const hadInstance = Boolean(instance);
            if (instance) instance.destroy();
            instance = client.init({
                el: root,
                serverURL: 'https://ment.noisework.cn',
                path: '/',
                lang: 'zh-CN',
                reaction: true,
                meta: ['nick', 'mail', 'link'],
                requiredMeta: ['mail', 'nick'],
                pageview: !hadInstance,
                search: false,
                wordLimit: 200,
                pageSize: 5,
                emoji: ['https://unpkg.com/@waline/emojis@1.2.0/tieba'],
                imageUploader: false,
                noCopyright: true
            });
            const editor = root.querySelector('textarea');
            if (editor && draft) {
                editor.value = draft;
                editor.dispatchEvent(new Event('input', { bubbles: true }));
            }
            checkComments();
        } catch (error) {
            if (currentAttempt !== attempt) return;
            showError('留言组件加载失败，请重试。');
            console.error('留言组件加载失败:', error);
        }
    }

    retry.addEventListener('click', loadComments);
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(function (entries) {
            if (entries.some(entry => entry.isIntersecting)) {
                observer.disconnect();
                loadComments();
            }
        }, { rootMargin: '300px 0px' });
        observer.observe(root.parentElement);
    } else {
        loadComments();
    }
})();
