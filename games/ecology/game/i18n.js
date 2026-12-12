// Locale boot: all tables load up front so the language can switch live without losing the run.
(() => {
  const LOCALES = ['ko', 'en', 'zh-CN'];
  const LABELS = { ko: '한국어', en: 'EN', 'zh-CN': '中文' };
  const nextOf = (lang) => LOCALES[(LOCALES.indexOf(lang) + 1) % LOCALES.length];
  const requested = new URLSearchParams(location.search).get('lang');
  const base = document.currentScript.src;
  const load = (lang) => fetch(new URL(`i18n/${lang}.json`, base)).then((response) => {
    if (!response.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${response.status}`);
    return response.json();
  });
  window.GAI18n = Promise.all(LOCALES.map(load)).then(([ko, en, zh]) => {
    const tables = { ko, en, 'zh-CN': zh };
    const api = {
      lang: LOCALES.includes(requested) ? requested : 'ko',
      next() { return nextOf(api.lang); },
      t(key, vars = {}) {
        const table = tables[api.lang];
        if (!Object.hasOwn(table, key)) throw new Error(`Missing ${api.lang} translation: ${key}`);
        return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
      },
      set(lang) {
        api.lang = LOCALES.includes(lang) ? lang : 'ko';
        document.documentElement.lang = api.lang;
        const url = new URL(location.href);
        url.searchParams.set('lang', api.lang);
        history.replaceState(null, '', url);
        for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = api.t(el.dataset.i18n);
        for (const el of document.querySelectorAll('[data-i18n-label]')) el.setAttribute('aria-label', api.t(el.dataset.i18nLabel));
        const toggle = document.getElementById('locale');
        if (toggle) {
          const next = nextOf(api.lang);
          toggle.textContent = LABELS[next];
          toggle.setAttribute('data-ga-locale-switch', next);
          toggle.setAttribute('lang', next);
        }
        document.title = api.t('title');
      },
    };
    api.set(api.lang);
    return api;
  });
})();
