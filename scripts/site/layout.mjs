// Shared page chrome for the howlden site: head, top bar with the tuning
// dial, the language menu, the search dialog, the icon sprite and the footer.
// Pages live at the docs root or in docs/pt/, docs/es/ and docs/ja/, so every
// internal link is written relative to `p.base` ('' or '../').
import { ICON_NAMES, iconSymbol } from './icons.mjs';
import { markSymbol } from './extras.mjs';
import { seasonSymbols } from './seasons-art.mjs';
import { glyphSymbols } from './glyphs.mjs';
import { assetVersion } from '../asset-version.mjs';
import { LANGS, STR, fmt } from './i18n.mjs';

export const SITE = 'https://kwy404.github.io/howlden/';
export const VERSION = '0.3.1';
export const GITHUB = 'https://github.com/kwy404/howlden';
export const AUTHOR_GH = 'https://github.com/kwy404';
export const AUTHOR_IN = 'https://www.linkedin.com/in/alexandre-silva-173687256/';
export const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css';
export const VOODOO_JS = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js';
export const UPDATED = '2026-12-04';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const MORE = [
  ['Monsoon', 'https://kwy404.github.io/monsoon/'],
  ['Voodoo.js', 'https://kwy404.github.io/Voodoo.js/'],
  ['glyphfox', 'https://kwy404.github.io/glyphfox/'],
  ['filefinch', 'https://kwy404.github.io/filefinch/'],
  ['breakhound', 'https://kwy404.github.io/breakhound/'],
  ['vueleap', 'https://kwy404.github.io/vueleap/'],
  ['graphemely', 'https://kwy404.github.io/graphemely/'],
  ['numberparrot', 'https://kwy404.github.io/numberparrot/'],
  ['edgegoat', 'https://kwy404.github.io/edgegoat/'],
  ['cookieowl', 'https://kwy404.github.io/cookieowl/'],
  ['installkite', 'https://kwy404.github.io/installkite/'],
  ['a11ymedic', 'https://kwy404.github.io/a11ymedic/'],
  ['fontsketch', 'https://kwy404.github.io/fontsketch/'],
  ['kastor', 'https://kwy404.github.io/kastor/'],
];

/** Sections of the home page, as [id, frequency] for the tuning dial. */
export const DIAL = [
  ['demo', '88.1'],
  ['tour', '91.7'],
  ['look', '95.3'],
  ['invite', '99.1'],
  ['private', '103.5'],
  ['faq', '107.9'],
];

export const lang = (code) => LANGS.find((l) => l.code === code) || LANGS[0];

/** Link from a page at `base` to the home page of a language. */
export const homeOf = (base, code) => `${base}${lang(code).dir}` || './';
/** Link from a page at `base` to the guide index of a language. */
export const guidesOf = (base, code) => `${base}${lang(code).dir}guides.html`;

/** An inline UI icon from the sprite (glyphfox). */
export const icon = (name, cls = 'ic') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
/** An icon from the howlden pictogram set (duotone, follows the theme). */
export const art = (name, cls = 'hi') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#k-${name}"/></svg>`;

/** An illustration as a light and a dark image, shown as a slow scan picture. */
export function pic(base, name, alt, { lazy = true, cls = '' } = {}) {
  const l = lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"';
  return `<span class="pic${cls ? ` ${cls}` : ''}"><img class="only-light" src="${base}assets/art/light/${name}.svg" width="640" height="420" alt="${esc(alt)}"${l}><img class="only-dark" src="${base}assets/art/dark/${name}.svg" width="640" height="420" alt=""${l}></span>`;
}

export function sprite() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${glyphSymbols()}${ICON_NAMES.map(iconSymbol).join('')}${markSymbol()}${seasonSymbols()}</svg>`;
}

const THEME_SNIPPET = `<script>(function(){try{var t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t);var r=document.documentElement;if(t==='light'||t==='dark'){r.setAttribute('data-theme',t);r.style.colorScheme=t}else{r.removeAttribute('data-theme')}}catch(e){}})();</script>`;

// A first visit to the English home page moves to the visitor's language
// when it is Portuguese, Spanish or Japanese. A choice made in the language
// menu is kept and wins over the browser language.
const LANG_SNIPPET = `<script>(function(){try{var k='howlden:lang',s=localStorage.getItem(k),n=(navigator.language||'').slice(0,2).toLowerCase(),t=s||n;if(t==='pt'||t==='es'||t==='ja')location.replace(t+'/'+location.hash)}catch(e){}})();</script>`;

const FONTS = 'https://fonts.googleapis.com/css2?family=Bungee&amp;family=Rethink+Sans:ital,wght@0,400..800;1,400..800&amp;family=Space+Mono:wght@400;700&amp;display=swap';
const FONTS_JA = 'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&amp;family=M+PLUS+2:wght@400..800&amp;display=swap';

/**
 * The document head.
 * p: { kind, path, base, lang, title, description, og, ogAlt, ogType, noindex, jsonld, alternates: [[hreflang, url]] }
 */
export function head(p) {
  const L = lang(p.lang);
  const url = SITE + (p.path || '');
  const ld = (p.jsonld || []).map((j) => `\n<script type="application/ld+json">\n${JSON.stringify(j, null, 2)}\n</script>`).join('');
  const og = SITE + (p.og || 'og.png');
  const alts = (p.alternates || []).map(([l, u]) => `\n<link rel="alternate" hreflang="${l}" href="${u}">`).join('');
  const t = STR[L.code];
  return `<!doctype html>
<html lang="${L.html}">
<head><script>/*cs-force*/(function(){var r=document.documentElement,q=matchMedia('(prefers-color-scheme: light)'),L={'colmeia-clara':1,papel:1};function t(){var s=r.getAttribute('data-site-theme');if(s)return L[s]?'light':'dark';var a=r.getAttribute('data-theme');if(a==='light'||a==='dark')return a;return q.matches?'light':'dark'}function p(){var c='only '+t(),m=document.querySelectorAll('meta[name=color-scheme]'),i;if(r.style.colorScheme!==c)r.style.colorScheme=c;if(!m.length&&document.head){var n=document.createElement('meta');n.name='color-scheme';document.head.appendChild(n);m=[n]}for(i=0;i<m.length;i++)if(m[i].content!==c)m[i].content=c}var z=document.createElement('style');z.textContent=':root[data-theme=light],:root.light{color-scheme:only light!important}:root[data-theme=dark],:root.dark{color-scheme:only dark!important}:root[data-site-theme=colmeia-clara],:root[data-site-theme=papel]{color-scheme:only light!important}';(document.head||r).appendChild(z);p();new MutationObserver(p).observe(r,{attributes:true,attributeFilter:['data-theme','data-site-theme','style']});if(q.addEventListener)q.addEventListener('change',p);document.addEventListener('DOMContentLoaded',p)})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${THEME_SNIPPET}${p.kind === 'home' && L.code === 'en' ? `\n${LANG_SNIPPET}` : ''}
<script src="${p.base}seasons.js?v=${assetVersion()}"></script>
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}${alts}
<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#f5ecd3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1410" media="(prefers-color-scheme: dark)">
<script>(function(){var r=document.documentElement,m=document.querySelectorAll('meta[name="theme-color"]'),c=[],d,l,i;for(i=0;i<m.length;i++){c.push(m[i].content);var q=m[i].media||"";if(/dark/.test(q))d=m[i].content;else if(/light/.test(q))l=m[i].content}function s(){var t=r.getAttribute("data-theme");for(var j=0;j<m.length;j++)m[j].content=t==="dark"&&d?d:t==="light"&&l?l:c[j]}s();new MutationObserver(s).observe(r,{attributes:true,attributeFilter:["data-theme"]})})();</script>
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:site_name" content="howlden">
<meta property="og:locale" content="${L.og}">${p.kind === 'home' || p.kind === 'index' ? LANGS.filter((x) => x.code !== L.code).map((x) => `\n<meta property="og:locale:alternate" content="${x.og}">`).join('') : ''}
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.ogAlt || t.meta.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${og}">
<link rel="icon" href="${p.base}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">${L.code === 'ja' ? `\n<link rel="stylesheet" href="${FONTS_JA}">` : ''}
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${p.base}site.css?v=${assetVersion()}">
<script src="${VOODOO_JS}" data-manual defer></script>
<script type="module" src="${p.base}site.js?v=${assetVersion()}"></script>${ld}
</head>`;
}

/** The language menu: a menu button (Voodoo v-dropdown) with four links. */
function langMenu(p) {
  const t = STR[p.lang].ui;
  const L = lang(p.lang);
  const items = LANGS.map((x) => {
    const href = (p.switch && p.switch[x.code]) || homeOf(p.base, x.code);
    const cur = x.code === L.code;
    return `<a href="${href}" lang="${x.html}" hreflang="${x.html}" data-lang="${x.code}" class="lk-lang-item"${cur ? ' aria-current="true"' : ''}><span class="lk-lang-code">${x.code.toUpperCase()}</span><span class="lk-lang-name">${x.name}</span>${cur ? icon('check', 'ic lk-lang-on') : ''}</a>`;
  }).join('');
  return `<button type="button" class="lk-icon-btn lk-lang-btn" v-dropdown="#lk-lang" v-dropdown-position="bottom" aria-haspopup="menu" aria-label="${t.language}: ${L.name}">${icon('globe')}<span class="lk-lang-cur">${L.code.toUpperCase()}</span></button>
<div id="lk-lang" class="lk-lang-menu" v-dropdown-menu hidden aria-label="${t.language}">${items}</div>`;
}

/** The tuning dial: the home page sections as stations, with a needle. */
function dial(p) {
  const t = STR[p.lang].ui;
  const stations = DIAL.map(([id, f], i) => `<li><a href="#${id}" class="lk-station" data-station="${id}"><b>${f}</b><span>${t.dial[i]}</span></a></li>`).join('');
  return `<nav class="lk-dial" aria-label="${t.dialLabel}"><div class="wrap lk-dial-in"><span class="lk-fm" aria-hidden="true">FM</span><div class="lk-scale"><ol class="lk-stations">${stations}</ol><span class="lk-dial-needle" aria-hidden="true"></span></div><span class="lk-fm" aria-hidden="true">MHz</span></div></nav>`;
}

/** The top bar. */
export function topbar(p) {
  const t = STR[p.lang].ui;
  const home = homeOf(p.base, p.lang);
  const homeHash = p.kind === 'home' ? '' : home;
  const targets = [`${homeHash}#invite`, `${homeHash}#private`, `${homeHash}#chat`, guidesOf(p.base, p.lang), `${homeHash}#faq`];
  const keys = ['how', 'private', 'features', 'guides', 'faq'];
  const links = t.nav.map((label, i) => `<a href="${targets[i]}" class="lk-top-link"${keys[i] === p.nav ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<a href="#main" class="skip-link">${t.skip}</a>
<header class="lk-top" v-data="{ open: false }" @keydown.escape="open = false">
  <div class="wrap lk-top-in">
    <a href="${home}" class="lk-brand" aria-label="${t.homeLabel}"><svg class="lk-brand-mark" aria-hidden="true" focusable="false"><use href="#mark"/></svg><span class="lk-brand-name">howl<b>den</b></span></a>
    <nav id="lk-nav" class="lk-nav" :class="{ 'is-open': open }" aria-label="Main" @click="open = false">${links}<a href="${p.base}app/" class="lk-top-link lk-top-open">${icon('radio')}${t.open}</a></nav>
    <div class="lk-top-right">
      <button type="button" class="lk-search-btn" data-search-open v-hotkey="mod+k" aria-haspopup="dialog" aria-label="${t.searchSite}">${icon('search')}<span class="lk-search-label">${t.search}</span><kbd class="kbd kbd-xs">Ctrl K</kbd></button>
      ${langMenu(p)}
      <a class="lk-icon-btn lk-hide-xs" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor"><svg class="ic" viewBox="0 0 24 24" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><a href="${GITHUB}" class="lk-icon-btn lk-hide-xs" aria-label="${t.github}">${icon('github')}</a>
      <button type="button" class="lk-icon-btn lk-theme" v-theme-toggle aria-label="${t.theme}" title="${t.theme}">${icon('sun', 'ic lk-ti-light')}${icon('moon', 'ic lk-ti-dark')}</button>
      <a href="${p.base}app/" class="lk-btn lk-btn-sm lk-open-btn">${icon('radio')}<span>${t.open}</span></a>
      <button type="button" class="lk-icon-btn lk-nav-btn" aria-controls="lk-nav" :aria-expanded="open ? 'true' : 'false'" aria-expanded="false" @click="open = !open" aria-label="${t.menu}">${icon('menu')}</button>
    </div>
  </div>
  ${p.kind === 'home' ? dial(p) : ''}
</header>`;
}

/** The special dates chip, filled and shown by site.js when a season applies. */
function seasonChip(p) {
  return `<div class="season-chip" id="season-chip" hidden><svg class="hi sc-ic" aria-hidden="true" focusable="false"><use/></svg><span class="sc-label"></span><button type="button" class="sc-switch" role="switch" aria-checked="true" aria-label="${STR[p.lang].ui.seasonal}"><i></i></button></div>`;
}

/** The Ctrl K search dialog, filled by site.js from search.<lang>.json. */
export function searchDialog(p) {
  const t = STR[p.lang].ui;
  return `<dialog id="search" class="modal modal-top lk-search-dlg" aria-label="${t.searchSite}">
  <div class="command-palette" v-data="{ q: '', sel: 0 }" @keydown.down.prevent="sel = Math.min(sel + 1, hits(q, S.ready).length - 1)" @keydown.up.prevent="sel = Math.max(sel - 1, 0)" @keydown.enter.prevent="go(q, sel)">
    <label class="command-palette-search">${icon('search')}<input id="search-input" class="command-palette-input" v-model="q" @input="sel = 0" placeholder="${t.placeholder}" autocomplete="off" spellcheck="false" aria-label="${t.search}" aria-controls="search-results"></label>
    <div id="search-results" class="command-palette-list" role="listbox" aria-label="${t.results}">
      <p class="command-palette-heading" v-if="!q">${t.suggest}</p>
      <a v-for="(r, i) in hits(q, S.ready)" :key="r.url" :href="r.url" class="command-palette-item" role="option" :aria-selected="i === sel ? 'true' : 'false'" @mouseenter="sel = i"><span class="hit-kind" v-text="r.kind"></span><span class="hit-text"><span class="hit-title" v-text="r.title"></span><span class="hit-sub" v-text="r.sub"></span></span></a>
      <p class="command-palette-empty" v-if="q &amp;&amp; !hits(q, S.ready).length">${t.empty}</p>
    </div>
    <div class="command-palette-footer"><span><kbd class="kbd kbd-xs">Enter</kbd> ${t.enter}</span><span><kbd class="kbd kbd-xs">Esc</kbd> ${t.esc}</span></div>
  </div>
  <form method="dialog" class="modal-backdrop"><button aria-label="${t.close}">${t.close}</button></form>
</dialog>`;
}

/** The pine ridge that closes every page. */
function footRidge() {
  const pines = [40, 120, 170, 300, 380, 470, 610, 700, 820, 905, 1010, 1090, 1160]
    .map((x, i) => {
      const s = [1, 0.7, 0.85, 0.6, 1.1, 0.75, 0.9, 0.65, 1, 0.8, 0.7, 1.05, 0.75][i];
      return `<path d="M${x} ${90 - 70 * s} l${16 * s} ${30 * s} h${-7 * s} l${13 * s} ${24 * s} h${-8 * s} l${15 * s} ${26 * s} h${-58 * s} l${15 * s} ${-26 * s} h${-8 * s} l${13 * s} ${-24 * s} h${-7 * s}Z"/>`;
    })
    .join('');
  return `<svg class="lk-foot-ridge" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="r1" d="M0 70 C150 40 260 56 400 64 C560 40 700 46 860 62 C990 44 1100 50 1200 58 V100 H0Z"/><g class="r2">${pines}</g><path class="r3" d="M0 86 C200 74 420 80 600 84 C800 76 1000 78 1200 82 V100 H0Z"/></svg>`;
}

/** The footer, the same on every page. */
export function footer(p, guides) {
  const S = STR[p.lang];
  const t = S.foot;
  const b = p.base;
  const home = homeOf(b, p.lang);
  const hashes = ['tour', 'look', 'invite', 'private', 'chat', 'use-cases', 'compare', 'faq'];
  const site = t.links.map((label, i) => `<li><a href="${p.kind === 'home' ? '' : home}#${hashes[i]}">${label}</a></li>`).join('');
  const g = guides.map((x) => `<li><a href="${b}${x.slug}.html">${esc(x.short)}</a></li>`).join('');
  const more = MORE.map(([n, u], i) => `<li><a href="${u}">${n}</a><small>${t.moreDesc[i]}</small></li>`).join('');
  const built = fmt(t.built, '<a href="https://github.com/kwy404/monsoon">Monsoon</a>', '<a href="https://github.com/kwy404/Voodoo.js">Voodoo.js</a>', '<a href="https://github.com/kwy404/glyphfox">glyphfox</a>');
  return `<footer class="lk-foot">
  ${footRidge()}
  <div class="lk-foot-night">
  <div class="wrap">
    <div class="lk-foot-grid">
      <div class="lk-foot-about">
        <a href="${home}" class="lk-brand"><svg class="lk-brand-mark" aria-hidden="true" focusable="false"><use href="#mark"/></svg><span class="lk-brand-name">howl<b>den</b></span></a>
        <p>${t.tagline}</p>
        <p class="lk-foot-links"><a href="${b}app/" class="lk-btn lk-btn-sm">${icon('radio')}${S.ui.open}</a><a href="${GITHUB}">${icon('github')}${t.source}</a><a href="${GITHUB}/blob/main/CHANGELOG.md">${t.changelog}</a></p>
      </div>
      <nav aria-labelledby="f-site"><h2 id="f-site" class="lk-foot-title">${t.site}</h2><ul>${site}<li><a href="${guidesOf(b, p.lang)}">${t.allGuides}</a></li></ul></nav>
      <nav aria-labelledby="f-guides"><h2 id="f-guides" class="lk-foot-title">${t.guides}</h2><ul>${g}</ul></nav>
      <nav aria-labelledby="f-more"><h2 id="f-more" class="lk-foot-title">${t.more}</h2><ul class="lk-foot-more">${more}</ul></nav>
    </div>
    <div class="lk-foot-bottom">
      <p>${t.made} <a href="${AUTHOR_GH}" rel="me noopener">Alexandre Kohler</a><a href="${AUTHOR_GH}" class="lk-foot-ic" rel="me noopener" aria-label="Alexandre Kohler, GitHub">${icon('github')}</a><a href="${AUTHOR_IN}" class="lk-foot-ic" rel="me noopener" aria-label="Alexandre Kohler, LinkedIn">${icon('linkedin')}</a></p>
      <p class="lk-built">${built} ${t.license}</p>
    </div>
  </div>
  <p class="lk-wordmark" aria-hidden="true"><span>howlden</span><small>${t.signoff}</small></p>
  </div>
</footer>`;
}

/** Wraps a page body with the shared chrome. */
export function page(p, body, guides) {
  return `${head(p)}
<body class="antialiased page-${p.kind} lang-${p.lang}">
${sprite()}
<div class="lk-paper" aria-hidden="true"></div>
${topbar(p)}
<main id="main">
${body}
</main>
${footer(p, guides)}
${seasonChip(p)}
${searchDialog(p)}
<script type="application/json" id="lk-i18n">${JSON.stringify({ lang: p.lang, seasonMode: STR[p.lang].ui.seasonMode, seasons: STR[p.lang].ui.seasons, ...(p.js || {}) }).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}
