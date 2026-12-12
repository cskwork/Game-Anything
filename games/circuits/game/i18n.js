// Locale boot. All tables load up front so the language can switch live without losing the run.
(() => {
  const LOCALES = ['ko', 'en', 'zh-CN'];
  const LABELS = { ko: '한국어', en: 'EN', 'zh-CN': '中文' };
  const requested = new URLSearchParams(location.search).get('lang');
  const base = document.currentScript.src;
  const load = (lang) => fetch(new URL(`i18n/${lang}.json`, base)).then((response) => {
    if (!response.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${response.status}`);
    return response.json();
  });
  window.GAI18n = Promise.all(LOCALES.map(load)).then(([ko, en, zh]) => {
    const tables = { ko, en, 'zh-CN': zh };
    const I = { lang: LOCALES.includes(requested) ? requested : 'ko' };
    I.t = (key, vars = {}) => {
      const table = tables[I.lang];
      const value = key.split('.').reduce((node, part) => (node && Object.hasOwn(node, part) ? node[part] : undefined), table);
      if (value === undefined) throw new Error(`Missing ${I.lang} translation: ${key}`);
      if (typeof value !== 'string') return value;
      return value.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
    };
    // The switch names the next language in that language's own endonym.
    I.other = () => LOCALES[(LOCALES.indexOf(I.lang) + 1) % LOCALES.length];
    I.otherName = () => LABELS[I.other()];
    I.apply = () => {
      document.documentElement.lang = I.lang;
      for (const element of document.querySelectorAll('[data-i18n]')) element.textContent = I.t(element.dataset.i18n);
      for (const element of document.querySelectorAll('[data-i18n-label]')) element.setAttribute('aria-label', I.t(element.dataset.i18nLabel));
      const sw = document.querySelector('[data-ga-locale-switch]');
      if (sw) {
        const next = I.other();
        sw.textContent = LABELS[next];
        sw.setAttribute('data-ga-locale-switch', next);
        sw.setAttribute('lang', next);
      }
    };
    I.set = (lang) => {
      I.lang = LOCALES.includes(lang) ? lang : 'ko';
      const url = new URL(location.href);
      url.searchParams.set('lang', I.lang);
      history.replaceState(null, '', url);
      I.apply();
    };
    I.apply();
    return I;
  });
})();
