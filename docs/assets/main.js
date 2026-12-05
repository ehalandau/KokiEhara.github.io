'use strict';

// All content is present in HTML. JavaScript adds language, theme, and navigation.
(function () {
  const languageControls = document.querySelector('.language-switch');
  const menuButton = document.querySelector('.menu-toggle');
  const themeButton = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const favicon = document.querySelector('link[rel="icon"]');
  const mobileNav = document.getElementById('mobile-nav');
  let language = 'en';
  let savedLanguage = null;
  try { savedLanguage = localStorage.getItem('koki-language'); } catch (_) { /* Storage may be disabled. */ }
  const queryLanguage = new URLSearchParams(window.location.search).get('lang');
  if (queryLanguage === 'ja' || queryLanguage === 'en') language = queryLanguage;
  else if (savedLanguage === 'ja') language = 'ja';

  function setLanguage(nextLanguage, updateURL) {
    language = nextLanguage;
    document.documentElement.lang = language;
    document.querySelectorAll('[data-en][data-ja]').forEach(function (element) {
      element.textContent = element.dataset[language];
    });
    document.querySelectorAll('[data-label-en][data-label-ja]').forEach(function (element) {
      element.setAttribute('aria-label', element.getAttribute('data-label-' + language));
    });
    document.querySelectorAll('[data-alt-en][data-alt-ja]').forEach(function (element) {
      element.setAttribute('alt', element.getAttribute('data-alt-' + language));
    });
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    document.title = language === 'ja'
      ? '江原 光紀 (Koki Ehara) | 量子情報理論'
      : "Koki Ehara (江原 光紀) | Quantum Information Theory";
    document.querySelector('meta[name="description"]').content = language === 'ja'
      ? '東京大学博士課程・江原光紀（Koki Ehara）のホームページ。量子情報理論と耐故障量子計算に向けた量子誤り訂正符号を研究しています。'
      : 'Koki Ehara (江原 光紀) is a Ph.D. student at the University of Tokyo researching quantum information theory and quantum error-correcting codes.';
    try { localStorage.setItem('koki-language', language); } catch (_) { /* Optional preference only. */ }
    if (updateURL) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('lang', language);
        window.history.replaceState(null, '', url);
      } catch (_) { /* Local file previews may restrict history updates. */ }
    }
    updateMenuLabel();
    updateThemeLabel();
  }

  function updateThemeLabel() {
    const night = document.documentElement.dataset.theme === 'night';
    themeButton.setAttribute('aria-pressed', String(night));
    themeButton.setAttribute('aria-label', language === 'ja' ? 'ナイトモード' : 'Night mode');
    themeButton.title = language === 'ja'
      ? (night ? '昼モードに切り替え' : 'ナイトモードに切り替え')
      : (night ? 'Switch to day mode' : 'Switch to night mode');
  }

  function setTheme(theme, save) {
    document.documentElement.dataset.theme = theme;
    themeColor.content = theme === 'day' ? '#ffffff' : '#252a30';
    favicon.href = theme === 'day' ? './assets/favicon-day.svg' : './assets/favicon.svg';
    updateThemeLabel();
    if (save) {
      try { localStorage.setItem('koki-theme', theme); } catch (_) { /* Optional preference only. */ }
    }
  }

  function updateMenuLabel() {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    const labels = language === 'ja' ? ['メニューを開く', 'メニューを閉じる'] : ['Open navigation', 'Close navigation'];
    menuButton.setAttribute('aria-label', labels[isOpen ? 1 : 0]);
  }

  function closeMenu(returnFocus) {
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    updateMenuLabel();
    if (returnFocus) menuButton.focus();
  }

  setTheme(document.documentElement.dataset.theme === 'night' ? 'night' : 'day', false);
  themeButton.hidden = false;
  themeButton.addEventListener('click', function () {
    setTheme(document.documentElement.dataset.theme === 'day' ? 'night' : 'day', true);
  });
  languageControls.hidden = false;
  menuButton.hidden = false;
  document.querySelectorAll('[data-lang]').forEach(function (button) {
    button.addEventListener('click', function () { setLanguage(button.dataset.lang, true); });
  });
  menuButton.addEventListener('click', function () {
    const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
    mobileNav.hidden = !willOpen;
    menuButton.setAttribute('aria-expanded', String(willOpen));
    updateMenuLabel();
  });
  mobileNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      const href = link.getAttribute('href');
      const target = href && href.startsWith('#') ? document.querySelector(href) : null;
      closeMenu(false);
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !mobileNav.hidden) closeMenu(true);
  });
  document.addEventListener('click', function (event) {
    if (!event.target.closest('.site-header') && !mobileNav.hidden) closeMenu(false);
  });
  const desktopViewport = window.matchMedia('(min-width: 881px)');
  desktopViewport.addEventListener('change', function (event) {
    if (event.matches) closeMenu(false);
  });

  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
    document.querySelectorAll('main section[id]').forEach(function (section) { observer.observe(section); });
  }
  document.getElementById('copyright-year').textContent = String(new Date().getFullYear());
  setLanguage(language, false);
})();
