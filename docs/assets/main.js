'use strict';

// All content is present in HTML. JavaScript adds language, theme, and navigation.
(function () {
  const menuButton = document.querySelector('.menu-toggle');
  const themeButton = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const favicon = document.querySelector('link[rel="icon"]');
  const mobileNav = document.getElementById('mobile-nav');
  const language = document.documentElement.lang;
  const languageLinks = document.querySelectorAll('.language-switch a');
  const current = new URL(location.href);
  const requested = current.searchParams.get('lang');
  const localFile = location.protocol === 'file:';

  function rememberLanguage(value) {
    try { localStorage.setItem('koki-language', value); } catch (_) { /* Storage is optional. */ }
  }

  function languageURL(lang) {
    const english = localFile ? './index.html' : './';
    const url = new URL(lang === 'ja' ? './ja.html' : english, location.href);
    url.search = current.search;
    url.searchParams.delete('lang');
    url.hash = location.hash;
    return url;
  }

  // Keep old shared links working. An explicit URL takes priority over a saved choice.
  let preferred = language;
  if (requested === 'ja' || requested === 'en') {
    preferred = requested;
    rememberLanguage(preferred);
  } else if (language === 'en') {
    try { if (localStorage.getItem('koki-language') === 'ja') preferred = 'ja'; } catch (_) {}
  }
  if (preferred !== language) {
    location.replace(languageURL(preferred));
    return;
  }

  function updateLanguageLinks() {
    languageLinks.forEach(function (link) {
      link.href = languageURL(link.hreflang);
    });
  }
  updateLanguageLinks();
  window.addEventListener('hashchange', updateLanguageLinks);
  languageLinks.forEach(function (link) {
    link.addEventListener('click', function () { rememberLanguage(link.hreflang); });
  });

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
  menuButton.hidden = false;
  updateMenuLabel();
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
})();
