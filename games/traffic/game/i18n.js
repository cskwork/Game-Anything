// Locale tables for ko, en, and zh-CN. Rules emit stable keys only; the view switches language in place.
(() => {
  const LOCALES = ['ko', 'en', 'zh-CN'];
  const base = document.currentScript.src;
  const requested = new URLSearchParams(location.search).get('lang');
  const tables = {};

  function load(lang) {
    lang = LOCALES.includes(lang) ? lang : 'ko';
    const ready = tables[lang] || fetch(new URL(`i18n/${lang}.json`, base)).then((response) => {
      if (!response.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${response.status}`);
      return response.json();
    });
    tables[lang] = ready;
    return ready.then((table) => {
      function t(key, vars = {}) {
        if (!Object.hasOwn(table, key)) throw new Error(`Missing ${lang} translation: ${key}`);
        return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
      }
      t.lang = lang;
      document.documentElement.lang = lang;
      for (const element of document.querySelectorAll('[data-i18n]')) element.textContent = t(element.dataset.i18n);
      for (const element of document.querySelectorAll('[data-i18n-label]')) {
        element.setAttribute('aria-label', t(element.dataset.i18nLabel));
      }
      return t;
    });
  }
  window.GALocale = { load };
  window.GAI18n = load(requested);
})();
