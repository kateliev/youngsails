/*! youngsails.org · © 2026 Vassil Kateliev
 *  PolyForm Noncommercial 1.0.0 — https://polyformproject.org/licenses/noncommercial/1.0.0
 *  Commercial use requires permission. See README for permitted uses. */
// Young Sails — site-wide settings shared by every section.

export const SITE = {
  name: 'Young Sails',
  domain: 'youngsails.org',
  repo: 'https://github.com/kateliev/youngsails',
  owner: 'Vassil Kateliev',
  ownerUrl: 'https://github.com/kateliev',
  // Licences (see LICENSE, LICENSE-CONTENT and the README): code = all JavaScript, including the
  // procedural boat models; content = texts, part descriptions, translations, data files, images.
  licenses: {
    code: { name: 'PolyForm Noncommercial', url: 'https://polyformproject.org/licenses/noncommercial/1.0.0' },
    content: { name: 'CC BY-NC-SA 4.0', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' },
  },
  // E-mail kept in two pieces so the address never appears whole in the HTML or the
  // repository; sitenav.js joins it in the browser and builds the mailto link only on use.
  contact: ['vassil', 'kateliev.com'],
  // Cookie-less visitor counter (GoatCounter, non-commercial). Sent only on SITE.domain.
  statsEndpoint: 'https://youngsails.goatcounter.com/count',
};

// Languages the site is planned in.
//   ready:   complete strings; picked automatically from the browser language.
//   partial: some strings (missing ones fall back to English); selectable in the menu.
//   neither: listed in the menu as "soon" and disabled. ?lang=xx still forces it for testing.
export const LANGS = [
  { code: 'en', label: 'English', ready: true },
  { code: 'bg', label: 'Български', ready: true },   // all strings translated; terms still to be reviewed by a coach
  { code: 'de', label: 'Deutsch', ready: true },     // all strings translated; terms still to be reviewed by a coach
  { code: 'fr', label: 'Français', ready: true },    // all strings translated; terms still to be reviewed by a coach
  { code: 'ru', label: 'Русский', ready: true },     // all strings translated; terms still to be reviewed by a coach
];
export const DEFAULT_LANG = 'en';

// Second language shown in small type next to part names (a glossary aid).
// English readers see the Bulgarian term; everyone else sees the English term.
export const glossFor = lang => (lang === 'en' ? 'bg' : 'en');

// Sections of the site. `ready: false` sections are planned, not built.
// `tab: true` puts a ready section in the site navigation (order = tab order);
// `wikiClass` is the boat class a wiki page (flags, courses) opens with when you come from that section;
// `classParam: true` marks a wiki page with a class toggle (?class=…), so its tab carries the class.
export const SECTIONS = [
  { id: 'optimist', path: 'classes/optimist/', ready: true, tab: true, wikiClass: 'optimist' },
  { id: 'laser', path: 'classes/laser/', ready: true, tab: true, wikiClass: 'ilca' },
  { id: 'flags', path: 'wiki/flags/', ready: true, tab: true, classParam: true },
  { id: 'courses', path: 'wiki/courses/', ready: true, tab: true, classParam: true },
  { id: 'rules', path: 'wiki/rules/', ready: false },
  { id: 'federations', path: 'wiki/federations/', ready: false },
  { id: 'game', path: 'game/', ready: false },
];
