(function () {
  var startedAt = performance.now();
  var shown = false;

  function showWelcome() {
    var message = document.getElementById('welcome-message');
    if (!message) return;
    var hour = new Date().getHours();
    var greeting = hour < 5 ? '凌晨好！' : hour < 8 ? '早上好！' :
      hour < 11 ? '上午好！' : hour < 13 ? '中午好！' :
      hour < 18 ? '下午好！' : hour < 19 ? '傍晚好！' : '晚上好！';
    message.textContent = greeting + '👏欢迎你的访问！';
    message.hidden = false;
    setTimeout(function () { message.hidden = true; }, 2600);
  }

  function showPage() {
    if (shown) return;
    var spinnerContainer = document.getElementById('spinner-container');
    if (!spinnerContainer) return;
    shown = true;
    setTimeout(function () {
      spinnerContainer.classList.add('is-leaving');
      setTimeout(function () {
        spinnerContainer.style.display = 'none';
        showWelcome();
      }, 180);
    }, Math.max(0, 650 - (performance.now() - startedAt)));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showPage, { once: true });
    var fallback = setInterval(function () {
      if (performance.now() - startedAt >= 1500) showPage();
      if (shown) clearInterval(fallback);
    }, 100);
  } else {
    showPage();
  }
})();
