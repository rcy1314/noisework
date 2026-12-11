(function () {
  async function fetchJSON(url, timeout = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function whenVisible(element, callback) {
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setTimeout(callback, 1500);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        callback();
      }
    }, { rootMargin: '100px' });
    observer.observe(element);
  }

  window.pageResources = { fetchJSON, whenVisible };
})();
