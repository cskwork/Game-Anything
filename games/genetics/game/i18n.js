// Locale boot. Rules only emit stable keys; all tables load so the language can switch live.
(() => {
  const LOCALES = ['ko', 'en', 'zh-CN'];
  const LABELS = { ko: '한국어', en: 'EN', 'zh-CN': '中文' };
  const nextOf = (lang) => LOCALES[(LOCALES.indexOf(lang) + 1) % LOCALES.length];
  const requested = new URLSearchParams(location.search).get('lang');
  const base = document.currentScript.src;
  const load = (lang) => fetch(new URL(`i18n/${lang}.json`, base)).then((r) => {
    if (!r.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${r.status}`);
    return r.json();
  });
  window.GAI18n = Promise.all(LOCALES.map(load)).then(([ko, en, zh]) => {
    const tables = { ko, en, 'zh-CN': zh };
    const I = {
      lang: LOCALES.includes(requested) ? requested : 'ko',
      next: () => nextOf(I.lang),
      nextLabel: () => LABELS[nextOf(I.lang)],
      t(key, vars = {}) {
        const table = tables[I.lang];
        if (!Object.hasOwn(table, key)) throw new Error(`Missing ${I.lang} translation: ${key}`);
        return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
      },
      has: (key) => Object.hasOwn(tables[I.lang], key),
      set(lang) {
        I.lang = LOCALES.includes(lang) ? lang : 'ko';
        document.documentElement.lang = I.lang;
        const url = new URL(location.href);
        url.searchParams.set('lang', I.lang);
        history.replaceState(null, '', url);
        for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = I.t(el.dataset.i18n);
        const sw = document.querySelector('[data-ga-locale-switch]');
        if (sw) {
          const next = nextOf(I.lang);
          sw.textContent = LABELS[next];
          sw.setAttribute('data-ga-locale-switch', next);
          sw.setAttribute('lang', next);
        }
      },
    };
    I.set(I.lang);
    return I;
  });
})();
