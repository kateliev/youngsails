/*! youngsails.org · © 2026 Vassil Kateliev
 *  PolyForm Noncommercial 1.0.0 — https://polyformproject.org/licenses/noncommercial/1.0.0
 *  Commercial use requires permission. See README for permitted uses. */
// Young Sails — site navigation: tabs for the ready sections + language menu.
// Every page has <nav id="siteNav" class="site-nav panel"></nav> and calls
//   mountSiteNav({ current: '<section id>' })
// Tabs come from SECTIONS (config.js, `tab: true`), labels from common.json → nav.<id>.
import { SECTIONS, LANGS, DEFAULT_LANG, SITE } from './config.js';
import { pickLang, loadStrings, setLang, t } from './i18n.js';

const ROOT = new URL('../../../', import.meta.url);
const PAGE_TITLE = document.title;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>';

export async function mountSiteNav({ current }) {
  const lang = pickLang();
  const S = await loadStrings('common', lang);
  mountSiteFoot(S);
  const el = document.getElementById('siteNav');
  if (!el) return;
  const here = SECTIONS.find(s => s.id === current);

  // Wiki pages with a class toggle open with the boat you came from: an explorer's
  // `wikiClass`, or the ?class= of the wiki page you are on.
  const cls = here?.wikiClass || (here?.classParam ? new URLSearchParams(location.search).get('class') : null);
  const href = s => {
    const u = new URL(s.path, ROOT);
    if (lang !== DEFAULT_LANG) u.searchParams.set('lang', lang);
    if (s.classParam && cls) u.searchParams.set('class', cls);
    return u.pathname + u.search;
  };
  const tabs = SECTIONS.filter(s => s.ready && s.tab).map(s => s.id === current
    ? `<a class="site-tab" aria-current="page" data-section="${s.id}" href="${href(s)}">${esc(t(S, `nav.${s.id}`))}</a>`
    : `<a class="site-tab" data-section="${s.id}" href="${href(s)}">${esc(t(S, `nav.${s.id}`))}</a>`).join('');

  const options = LANGS.map(l => {
    const usable = l.ready || l.partial || l.code === lang;
    const note = l.ready ? '' : l.partial ? ` (${t(S, 'nav.partial')})` : ` (${t(S, 'nav.soon')})`;
    return `<option value="${l.code}" lang="${l.code}" ${l.code === lang ? 'selected' : ''} ${usable ? '' : 'disabled'}>${l.code.toUpperCase()} · ${esc(l.label)}${esc(note)}</option>`;
  }).join('');

  el.setAttribute('aria-label', t(S, 'nav.aria'));
  el.innerHTML = `
    <a class="site-mark" href="${new URL('./', ROOT).pathname}${lang !== DEFAULT_LANG ? `?lang=${lang}` : ''}">Young <b>Sails</b></a>
    <div class="site-tabs">${tabs}</div>
    <label class="site-lang" title="${esc(t(S, 'ui.language'))}">${GLOBE}
      <select aria-label="${esc(t(S, 'ui.language'))}">${options}</select>
      <span class="site-lang-code" aria-hidden="true">${lang.toUpperCase()}</span>
    </label>`;
  el.querySelector('select').addEventListener('change', e => setLang(e.target.value));
}

// A wiki page whose class toggle changed calls this, so the other wiki tabs carry the new class.
export function syncNavClass(cls) {
  for (const s of SECTIONS.filter(x => x.classParam)) {
    const a = document.querySelector(`#siteNav .site-tab[data-section="${s.id}"]`);
    if (!a) continue;
    const u = new URL(a.href); u.searchParams.set('class', cls); a.href = u.pathname + u.search;
  }
}

// Site footer: copyright (owner's GitHub profile), domain, code and content licences, source repository, e-mail.
// Any page with <footer id="siteFoot" class="site-foot"></footer> gets it. Words come from common.json → foot;
// mountSiteNav passes its strings, a page without navigation (404) lets the footer load them.
export async function mountSiteFoot(S, opts = {}) {
  const lang = pickLang();
  trackVisit({ lang, is404: !!opts.is404 });
  const el = document.getElementById('siteFoot');
  if (!el) return;
  S ??= await loadStrings('common', lang);
  const lic = (key, l) => esc(t(S, key)).replace('{l}', `<a href="${l.url}" rel="license">${esc(l.name)}</a>`);
  const sep = '<span aria-hidden="true">·</span>';
  el.innerHTML = `<span>© <a href="${SITE.ownerUrl}" rel="author">${esc(SITE.owner)}</a></span>${sep}<span>${SITE.domain}</span>`
    + `${sep}<span>${lic('foot.code', SITE.licenses.code)}</span>${sep}<span>${lic('foot.content', SITE.licenses.content)}</span>`
    + `${sep}<a href="${SITE.repo}">GitHub</a>`
    + `<span aria-hidden="true">·</span><a class="site-foot-mail" href="#"></a>`;
  // the address is joined only here, and the mailto link only when the link is used
  const mail = el.querySelector('.site-foot-mail'), addr = () => SITE.contact.join('@');
  mail.textContent = addr();
  const arm = () => { mail.href = 'mailto:' + addr(); };
  for (const ev of ['pointerdown', 'focus', 'keydown']) mail.addEventListener(ev, arm, { once: true });
}

/* ---------------- cookie-less visitor counter (GoatCounter) ----------------
   Fires only on SITE.domain, never on localhost or forks. Strips ?lang / ?class
   so every section aggregates under one clean path, records 404 paths as /404/…,
   and sends the active language once per tab session as a non-session event.
   Visit any page with #toggle-goatcounter to opt your own browser out or back in. */
let counted = false;
if (location.hash === '#toggle-goatcounter') {
  try {
    if (localStorage.getItem('skipgc') === 't') {
      localStorage.removeItem('skipgc');
      alert('GoatCounter tracking is now ENABLED in this browser.');
    } else {
      localStorage.setItem('skipgc', 't');
      alert('GoatCounter tracking is now DISABLED in this browser.');
    }
  } catch { /* storage blocked */ }
}

function sendBeaconHit(data) {
  if (!SITE.statsEndpoint) return;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(data)) {
    if (v !== '' && v !== null && v !== undefined && v !== false) q.set(k, String(v));
  }
  q.set('rnd', Math.random().toString(36).slice(2, 7));
  const url = `${SITE.statsEndpoint}?${q}`;
  if (navigator.sendBeacon?.(url)) return;
  const img = document.createElement('img');
  Object.assign(img.style, { position: 'absolute', bottom: '0', width: '1px', height: '1px' });
  img.alt = ''; img.setAttribute('aria-hidden', 'true');
  const rm = () => img.remove();
  img.addEventListener('load', rm, { once: true });
  img.addEventListener('error', rm, { once: true });
  img.src = url;
  document.body?.appendChild(img);
}

function trackVisit({ lang, is404 }) {
  if (counted || !SITE.statsEndpoint) return;
  if (location.hostname.replace(/^www\./, '') !== SITE.domain) return;
  if (location !== parent.location) return;
  if (navigator.webdriver || window._phantom || window.__nightmare || document.__selenium_unwrapped) return;
  try { if (localStorage.getItem('skipgc') === 't') return; } catch { /* ignore */ }
  counted = true;

  const fire = () => {
    const pathname = location.pathname || '/';
    sendBeaconHit({
      p: is404 ? `/404${pathname}` : pathname,
      t: is404 ? `404 · ${pathname}` : PAGE_TITLE,
      r: document.referrer,
      s: window.screen?.width || '',
    });
    try {
      if (!is404 && lang && sessionStorage.getItem('ys.stat.lang') !== lang) {
        sessionStorage.setItem('ys.stat.lang', lang);
        sendBeaconHit({ p: `lang/${lang}`, t: `Language: ${lang.toUpperCase()}`, e: true, ns: true });
      }
    } catch { /* sessionStorage blocked */ }
  };

  if (!('visibilityState' in document) || document.visibilityState === 'visible') fire();
  else {
    const onVis = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onVis);
      fire();
    };
    document.addEventListener('visibilitychange', onVis);
  }
}
