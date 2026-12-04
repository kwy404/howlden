// Builds the howlden website (every page in docs/ except docs/app/) and the
// art in assets/ from the sources in scripts/site/.
//   scripts/site/guides/*.html      English guides: a meta comment, then sections
//   scripts/site/guides/{pt,es,ja}/ translated guides, paired with hreflang
//   scripts/site/i18n/*.json        strings of the site in en, pt, es and ja
//   scripts/site/*.mjs              layout, landing page, guide pages and art
// Code samples are highlighted with Shiki (light-plus and dark-plus) at build
// time. Results are cached in scripts/site/highlight-cache.json, so a check
// run (CI) does not need Shiki installed.
// Usage: node scripts/site/build-site.mjs [--check]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PAL, builder, lunaFace, mascot, mascotHead, favicon, sticker, svg } from './art.mjs';
import { banner } from './banners.mjs';
import { ICON_NAMES, iconFile, iconSheet } from './icons.mjs';
import { SCENE_NAMES, FURS, scene } from './scenes.mjs';
import { homeBody, homeJsonLd, jsStrings } from './home.mjs';
import { SITE, UPDATED, esc, icon, lang, page } from './layout.mjs';
import { LANGS, STR, checkStrings } from './i18n.mjs';
import { guideBody, guideJsonLd, indexBody, indexJsonLd, notFoundBody, words } from './pages.mjs';
import { encodeQR, qrSvg } from '../../src/qr.js';
import { CHARACTERS, OBJECTS, markSvg } from './extras.mjs';
import { seasonFiles } from './seasons-art.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const here = join(root, 'scripts', 'site');
const check = process.argv.includes('--check');
const CACHE = join(here, 'highlight-cache.json');

// ---------- Guides ----------

function readGuides(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((f) => {
      const src = readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n');
      const m = /^<!--meta\n([\s\S]*?)\n-->\n([\s\S]*)$/.exec(src);
      if (!m) throw new Error(`${dir}/${f}: missing meta comment`);
      return { file: f, meta: JSON.parse(m[1]), body: m[2].trim() };
    });
}

// Reading order of the English guides.
const ORDER = ['chat-without-signing-up', 'voice-chat-in-browser-no-download', 'peer-to-peer-chat-explained', 'webrtc-connection-failed-strict-nat'];
const en = readGuides(join(here, 'guides')).sort((a, b) => ORDER.indexOf(a.meta.slug) - ORDER.indexOf(b.meta.slug));
// Translations live in guides/<code>/ and name their English twin in meta.en.
const LOCAL = { pt: 'pt-BR', es: 'es', ja: 'ja' };
const loc = {};
for (const [code, tag] of Object.entries(LOCAL)) {
  loc[code] = readGuides(join(here, 'guides', code)).sort((a, b) => ORDER.indexOf(a.meta.en) - ORDER.indexOf(b.meta.en));
  for (const g of loc[code]) {
    const twin = en.find((x) => x.meta.slug === g.meta.en);
    if (!twin) throw new Error(`${g.meta.slug}: no English counterpart ${g.meta.en}`);
    if (g.meta.lang !== tag || !g.meta.slug.startsWith(`${code}/`)) throw new Error(`${g.meta.slug}: lang must be ${tag} and the slug must start with ${code}/`);
    twin.tr = { ...twin.tr, [code]: g.meta.slug };
    g.twin = twin;
  }
}
const all = [...en, ...Object.values(loc).flat()];
const guidesIn = (code) => (code === 'en' ? en : loc[code]);
const codeOf = (g) => Object.keys(LOCAL).find((c) => LOCAL[c] === g.meta.lang) || 'en';
const enOf = (g) => g.twin || g;

const problems = [];
for (const g of all) {
  const m = g.meta;
  const where = `guide ${m.slug}`;
  if (m.title.length > 65) problems.push(`${where}: title is ${m.title.length} characters`);
  if (m.description.length < 60 || m.description.length > 160) problems.push(`${where}: description is ${m.description.length} characters`);
  if (words(g.body, m.lang) < 800) problems.push(`${where}: only ${words(g.body, m.lang)} words`);
  if (!SCENE_NAMES.includes(m.scene)) problems.push(`${where}: unknown scene ${m.scene}`);
  if (!ICON_NAMES.includes(m.icon)) problems.push(`${where}: unknown icon ${m.icon}`);
  if (!m.faq?.length) problems.push(`${where}: no FAQ`);
}

// ---------- Code frames (Shiki, cached) ----------

const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const used = {};
let highlighter = null;
async function loadShiki() {
  const require = createRequire(import.meta.url);
  const candidates = [() => require.resolve('shiki'), () => join(root, '..', 'graphemely', 'node_modules', 'shiki', 'dist', 'index.mjs')];
  for (const c of candidates) {
    try {
      const p = c();
      if (!existsSync(p)) continue;
      const shiki = await import(pathToFileURL(p).href);
      return shiki.createHighlighter({ themes: ['light-plus', 'dark-plus'], langs: ['js', 'html', 'bash', 'text'] });
    } catch {
      // try the next one
    }
  }
  return null;
}
async function highlight(code, lang) {
  const key = createHash('sha1').update(`${lang}\n${code}`).digest('hex').slice(0, 16);
  if (!cache[key] && !check) {
    highlighter ??= await loadShiki();
    if (!highlighter) throw new Error('Shiki is not installed: install it or keep a sibling graphemely checkout');
    const html = highlighter.codeToHtml(code, { lang, themes: { light: 'light-plus', dark: 'dark-plus' }, defaultColor: false });
    cache[key] = /<code>([\s\S]*)<\/code>/.exec(html)[1];
  }
  if (!cache[key]) throw new Error('a code sample changed: run node scripts/site/build-site.mjs to highlight it');
  used[key] = cache[key];
  return cache[key];
}
const FILE_ICONS = { js: ['#c9a400', 'JS'], html: ['#e44d26', '<>'], bash: ['#3f8f4f', '$_'], text: ['#6b7280', '>_'] };
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
let codeId = 0;
async function renderCode(body, code = 'en') {
  const copy = STR[code].article.copy;
  const re = /<pre data-kind="(\w+)"([^>]*)>\n([\s\S]*?)\n<\/pre>/g;
  let out = '';
  let last = 0;
  for (const m of body.matchAll(re)) {
    const attr = (name) => (new RegExp(`data-${name}="([^"]*)"`).exec(m[2]) || [])[1];
    const lang = attr('lang') || 'text';
    const title = attr('title') || 'snippet';
    const inner = await highlight(unescape(m[3]), lang);
    const [color, label] = FILE_ICONS[lang] || FILE_ICONS.text;
    const id = `code-${++codeId}`;
    out += body.slice(last, m.index);
    out += `<figure class="frame"><div class="frame-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="frame-tab"><svg class="file-ic" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect width="16" height="16" rx="3" fill="${color}"/><text x="8" y="11" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="6.4" font-weight="700" fill="#fff">${esc(label)}</text></svg><span>${esc(title)}</span></span><button type="button" class="frame-copy" v-copy-from="#${id}" aria-label="${copy}: ${esc(title)}">${icon('copy')}<span>${copy}</span></button></div><pre class="shiki" tabindex="0"><code id="${id}">${inner}</code></pre></figure>`;
    last = m.index + m[0].length;
  }
  return out + body.slice(last);
}

// ---------- Pages ----------

const i18n = checkStrings();
problems.push(...i18n.problems);

const out = {};
// The guides of one language, for the home page, the footer and the JSON-LD.
const listOf = (code) => guidesIn(code).map((g) => ({ slug: g.meta.slug, short: g.meta.short, icon: g.meta.icon, description: g.meta.description, h1: g.meta.h1, lang: g.meta.lang || 'en', en: g.meta.en || g.meta.slug }));
const qrFor = (code) => qrSvg(encodeQR(`${SITE}app/`, { ecl: 'M' }), { margin: 2, dark: '#14201b', light: '#ffffff', title: STR[code].invite.qrAlt });
const homeUrl = (code) => `${SITE}${lang(code).dir}`;
const indexUrl = (code) => `${SITE}${lang(code).dir}guides.html`;
const allAlternates = (urlOf) => [...LANGS.map((l) => [l.html, urlOf(l.code)]), ['x-default', urlOf('en')]];

for (const L of LANGS) {
  const S = STR[L.code];
  const base = L.dir ? '../' : '';
  out[`${L.dir}index.html`] = page(
    {
      kind: 'home', lang: L.code, path: L.dir, base, nav: '', og: 'og.png',
      title: S.meta.homeTitle, description: S.meta.homeDesc,
      alternates: allAlternates(homeUrl),
      switch: Object.fromEntries(LANGS.map((x) => [x.code, `${base}${x.dir}` || './'])),
      jsonld: homeJsonLd(L.code, listOf(L.code)),
      js: jsStrings(L.code),
    },
    homeBody({ lang: L.code, base, guides: listOf(L.code), qr: qrFor(L.code) }),
    listOf(L.code),
  );
  out[`${L.dir}guides.html`] = page(
    {
      kind: 'index', lang: L.code, path: `${L.dir}guides.html`, base, nav: 'guides', og: 'og/guides.png',
      title: S.meta.guidesTitle, description: S.meta.guidesDesc,
      alternates: allAlternates(indexUrl),
      switch: Object.fromEntries(LANGS.map((x) => [x.code, `${base}${x.dir}guides.html`])),
      jsonld: indexJsonLd(L.code, guidesIn(L.code)),
    },
    indexBody(L.code, base, guidesIn(L.code)),
    listOf(L.code),
  );
}

// Every language version of a guide, as [hreflang, slug] pairs.
const versions = (g) => {
  const e = enOf(g);
  return [['en', e.meta.slug], ...Object.entries(e.tr || {}).map(([c, slug]) => [LOCAL[c], slug])];
};
const guideAlternates = (g) => {
  const v = versions(g);
  return v.length > 1 ? [...v.map(([l, slug]) => [l, `${SITE}${slug}.html`]), ['x-default', `${SITE}${v[0][1]}.html`]] : [];
};

for (const g of all) {
  codeId = 0;
  const code = codeOf(g);
  const base = code === 'en' ? '' : '../';
  const alternates = guideAlternates(g);
  const e = enOf(g);
  const sw = Object.fromEntries(LANGS.map((x) => [x.code, x.code === 'en' ? `${base}${e.meta.slug}.html` : e.tr?.[x.code] ? `${base}${e.tr[x.code]}.html` : `${base}${x.dir}guides.html`]));
  const rendered = { ...g, body: await renderCode(g.body, code) };
  out[`${g.meta.slug}.html`] = page(
    {
      kind: 'guide', path: `${g.meta.slug}.html`, base, lang: code, nav: 'guides', ogType: 'article',
      og: `og/${g.meta.slug.replace('/', '-')}.png`, ogAlt: `${g.meta.h1}: howlden`,
      title: g.meta.title, description: g.meta.description, alternates, switch: sw, jsonld: guideJsonLd(g),
    },
    guideBody(rendered, all, base),
    listOf(code),
  );
}

// The 404 page is served at any missing path, so its links are rooted.
// Bound attributes (:href) hold expressions, so the search results get the base as a string.
const rootLinks = (html) =>
  html
    .replace(/(?<![:\w-])(href|src)="(?![a-z]+:|#|\/)([^"]*)"/g, (_, a, v) => `${a}="/howlden/${v.replace(/^\.\//, '')}"`)
    .replace(/:href="r\.url"/g, `:href="'/howlden/' + r.url"`);
out['404.html'] = rootLinks(
  page(
    { kind: 'notfound', lang: 'en', path: '404.html', base: '', noindex: true, og: 'og.png', title: STR.en.meta.notFoundTitle, description: STR.en.meta.notFoundDesc },
    notFoundBody(),
    listOf('en'),
  ),
);

// ---------- Search index, one per language ----------

const searchFiles = {};
const HASHES = ['app/', '#demo', '#tour', '#look', '#invite', '#private', '#chat', '#compare', 'guides.html'];
for (const L of LANGS) {
  const S = STR[L.code];
  const k = S.search;
  const list = S.search.pages.map(([title, sub], i) => ({ kind: k.page, title, sub, url: HASHES[i] === 'app/' ? 'app/' : `${L.dir}${HASHES[i]}` || './' }));
  for (const g of guidesIn(L.code)) {
    list.push({ kind: k.guide, title: g.meta.h1, sub: g.meta.description, url: `${g.meta.slug}.html` });
    for (const m of g.body.matchAll(/<section id="([^"]+)"><h2>([\s\S]*?)<\/h2>/g)) list.push({ kind: k.section, title: m[2].replace(/<[^>]+>/g, ''), sub: g.meta.short, url: `${g.meta.slug}.html#${m[1]}` });
    for (const f of g.meta.faq) list.push({ kind: k.question, title: f.q.replace(/<[^>]+>/g, ''), sub: g.meta.short, url: `${g.meta.slug}.html#faq` });
  }
  for (const [q] of S.faq.items) list.push({ kind: k.question, title: q, sub: k.homeFaq, url: `${L.dir}#faq` });
  searchFiles[`docs/search.${L.code}.json`] = `${JSON.stringify(list)}\n`;
}

// ---------- Sitemap and robots ----------

const xalt = (list) => list.map(([l, u]) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`).join('');
const entry = (loc, freq, prio, alts = '') => `  <url>\n    <loc>${loc}</loc><lastmod>${UPDATED}</lastmod><changefreq>${freq}</changefreq><priority>${prio}</priority>${alts}\n  </url>`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[
  ...LANGS.map((l) => entry(homeUrl(l.code), 'weekly', l.code === 'en' ? '1.0' : '0.9', xalt(allAlternates(homeUrl)))),
  entry(`${SITE}app/`, 'weekly', '0.9'),
  ...LANGS.map((l) => entry(indexUrl(l.code), 'monthly', '0.8', xalt(allAlternates(indexUrl)))),
  ...all.map((g) => entry(`${SITE}${g.meta.slug}.html`, 'monthly', '0.8', xalt(guideAlternates(g)))),
].join('\n')}
</urlset>
`;

// ---------- Art ----------

function avatar(fur, opts = {}) {
  const P = { ...PAL.dark, ...FURS[fur] };
  const b = builder();
  b.open('translate(64 74) scale(.42)');
  lunaFace(P, b, { headset: opts.headset });
  b.close();
  const bg = { luna: '#3b2f86', grey: '#2c3a5e', snow: '#4a3d8f', brown: '#5a3a33' }[fur] || '#3b2f86';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><circle cx="64" cy="64" r="64" fill="${bg}"/>${b.art.join('')}</svg>\n`;
}

const files = {
  ...Object.fromEntries(Object.entries(out).map(([k, v]) => [`docs/${k}`, v])),
  ...searchFiles,
  'docs/sitemap.xml': sitemap,
  'docs/robots.txt': `User-agent: *\nAllow: /\nDisallow: /howlden/404.html\n\nSitemap: ${SITE}sitemap.xml\n`,
  'docs/.nojekyll': '',
  'docs/favicon.svg': favicon(),
  'assets/favicon.svg': favicon(),
  'assets/mascot.svg': mascot('light'),
  'assets/mascot-dark.svg': mascot('dark'),
  'assets/mascot-head.svg': mascotHead('light'),
  'assets/mascot-head-dark.svg': mascotHead('dark'),
  'assets/banner.svg': banner('light'),
  'assets/banner-dark.svg': banner('dark'),
  'docs/assets/mascot.svg': mascot('light'),
  'docs/assets/mascot-dark.svg': mascot('dark'),
  'docs/assets/mascot-head.svg': mascotHead('light'),
  'docs/assets/mascot-head-dark.svg': mascotHead('dark'),
  'docs/assets/art/avatars/luna.svg': avatar('luna', { headset: true }),
  'docs/assets/art/avatars/fang.svg': avatar('grey'),
  'docs/assets/art/avatars/pip.svg': avatar('snow'),
  'docs/assets/art/avatars/nova.svg': avatar('brown'),
};
for (const [n, f] of Object.entries(OBJECTS)) files[`docs/assets/art/objects/${n}.svg`] = f();
for (const [n, f] of Object.entries(CHARACTERS)) {
  files[`docs/assets/art/characters/${n}.svg`] = f();
  files[`assets/characters/${n}.svg`] = f();
}
files['assets/mark.svg'] = markSvg('#7c5cff');
Object.assign(files, seasonFiles());
files['assets/icons-sheet.svg'] = `${iconSheet('light')}\n`;
files['assets/icons-sheet-dark.svg'] = `${iconSheet('dark')}\n`;
for (const theme of ['light', 'dark']) {
  for (const n of ICON_NAMES) files[`assets/icons/${theme}/${n}.svg`] = iconFile(n, theme);
  for (const n of SCENE_NAMES) {
    const s = scene(n, theme);
    files[`assets/illustrations/${theme}/${n}.svg`] = s;
    files[`docs/assets/art/${theme}/${n}.svg`] = s;
  }
}
void sticker;
void svg;

// ---------- House rules for every generated file ----------

for (const [name, content] of Object.entries(files)) {
  if (new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`).test(content)) problems.push(`${name}: contains an en or em dash`);
  if (/\p{Extended_Pictographic}/u.test(content)) problems.push(`${name}: contains an emoji`);
  if (new RegExp(['tail', 'wind|boot', 'strap|\\bbul', 'ma\\b'].join(''), 'i').test(content)) problems.push(`${name}: names another CSS framework`);
  if (new RegExp(`\\b${'A'}${'I'}\\b`).test(content.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ''))) problems.push(`${name}: names generated code`);
  if (name.endsWith('.html')) {
    // Voodoo reads { expressions } in text, so braces must stay inside code.
    const text = content.replace(/<(script|style|pre|code|kbd|samp|textarea|template|noscript)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '');
    const brace = /.{0,40}[{}].{0,40}/.exec(text);
    if (brace) problems.push(`${name}: braces outside code would be read by Voodoo: ${brace[0]}`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const cacheText = `${JSON.stringify(Object.fromEntries(Object.entries(used).sort()), null, 1)}\n`;
if (check) {
  const stale = Object.entries(files).filter(([name, content]) => !existsSync(join(root, name)) || readFileSync(join(root, name), 'utf8') !== content);
  if (stale.length) {
    console.error(`the site is out of date, run npm run site:\n${stale.map(([n]) => `  ${n}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`site: ${Object.keys(out).length} pages and ${Object.keys(files).length - Object.keys(out).length} other files are up to date`);
} else {
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(join(root, name, '..'), { recursive: true });
    writeFileSync(join(root, name), content);
  }
  writeFileSync(CACHE, cacheText);
  const counts = all.map((g) => `${g.meta.slug} ${words(g.body, g.meta.lang)}`).join(', ');
  console.log(`site: built ${Object.keys(out).length} pages and ${Object.keys(files).length - Object.keys(out).length} other files\nwords: ${counts}`);
}
