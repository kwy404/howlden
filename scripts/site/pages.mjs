// Guide pages, the guide index (one per language) and the 404 page.
import { SCENES } from './scenes.mjs';
import { LANGS, STR, fmt } from './i18n.mjs';
import { SITE, UPDATED, art, esc, guidesOf, homeOf, icon, pic } from './layout.mjs';
import { noSignal } from './radio-art.mjs';

const plain = (html) => html.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
/** Word count. Japanese has no spaces, so there two characters count as a word, about the same reading time. */
export const words = (html, lang = 'en') =>
  lang === 'ja' ? Math.round(plain(html).replace(/[^\p{L}\p{N}]/gu, '').length / 2) : plain(html).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const CODES = { 'pt-BR': 'pt', es: 'es', ja: 'ja' };
const codeOf = (m) => CODES[m.lang] || 'en';
const tagOf = (code) => (code === 'pt' ? 'pt-BR' : code);

/** Turns figure placeholders into pictures. */
function figures(body, base) {
  return body.replace(/<figure data-scene="([a-z-]+)"><\/figure>/g, (_, name) => {
    const s = SCENES[name];
    if (!s) throw new Error(`unknown scene ${name}`);
    return `<figure class="fig">${pic(base, name, s.alt, { cls: 'lk-sstv' })}<figcaption>${esc(s.alt)}</figcaption></figure>`;
  });
}

const faqHtml = (items) => items.map((f, i) => `<details class="lk-faq-item"${i === 0 ? ' open' : ''}><summary><h3>${f.q}</h3>${icon('chevron', 'ic lk-chev')}</summary><div class="lk-faq-a"><p>${f.a}</p></div></details>`).join('');

export function guideBody(g, all, base) {
  const m = g.meta;
  const lang = codeOf(m);
  const t = STR[lang].article;
  const toc = [...g.body.matchAll(/<section id="([^"]+)"><h2>([\s\S]*?)<\/h2>/g)].map(([, id, h]) => `<li><a href="#${id}">${h}</a></li>`).join('');
  const minutes = Math.max(3, Math.round(words(g.body, lang) / 220));
  const same = all.filter((x) => codeOf(x.meta) === lang && x.meta.slug !== m.slug);
  // related names English slugs; a translation picks its own versions of them.
  const pick = (m.related || []).map((s) => same.find((x) => (x.meta.en || x.meta.slug) === s)).filter(Boolean);
  for (const x of same) if (pick.length < 3 && !pick.includes(x)) pick.push(x);
  const href = (x) => `${x.meta.slug.replace(/^[a-z]{2}\//, '')}.html`;
  const related = pick.slice(0, 3).map((x) => `<li><a href="${href(x)}" class="lk-guide-card">${art(x.meta.icon, 'hi hi-lg')}<span class="lk-gc-b"><b>${esc(x.meta.short)}</b><small>${esc(x.meta.description)}</small></span>${icon('arrow', 'ic lk-go')}</a></li>`).join('');
  const twin = lang === 'en' ? '' : `<a class="lk-lang-link" href="../${m.en}.html" hreflang="en" lang="en">${icon('globe')}Read in English</a>`;
  const sc = SCENES[m.scene];
  return `
<article class="lk-guide" lang="${tagOf(lang)}">
  <header class="lk-guide-hero">
    <div class="wrap lk-guide-hero-grid">
      <div>
        <nav class="lk-crumbs" aria-label="Breadcrumb"><ol><li><a href="${homeOf(base, lang)}">${t.home}</a></li><li><a href="${guidesOf(base, lang)}">${t.guides}</a></li><li aria-current="page">${esc(m.short)}</li></ol></nav>
        <p class="lk-kicker"><span class="lk-freq">${art(m.icon)}</span>${t.guide}</p>
        <h1 class="lk-h1 lk-h1-md">${esc(m.h1)}</h1>
        <p class="lk-lede">${m.lede}</p>
        <p class="lk-guide-meta"><span>${t.updated} <time datetime="${UPDATED}">${t.date}</time></span><span>${minutes} ${t.read}</span>${twin}</p>
      </div>
      ${pic(base, m.scene, sc.alt, { lazy: false, cls: 'lk-guide-pic lk-sstv' })}
    </div>
  </header>
  <div class="wrap lk-guide-layout">
    <aside class="lk-toc" aria-labelledby="toc-title"><p id="toc-title" class="lk-toc-title">${t.toc}</p><ol>${toc}<li><a href="#faq">${t.faq}</a></li></ol></aside>
    <div class="guide-prose">
${figures(g.body, base)}
      <section id="faq" class="lk-guide-faq"><h2>${t.faq}</h2><div class="lk-faq">${faqHtml(m.faq)}</div></section>
      <aside class="lk-cta-card">${pic(base, 'campfire-voice', '', { cls: 'lk-cta-pic lk-sstv' })}<div><h2>${t.cta}</h2><p>${t.ctaText}</p><a href="${base}app/" class="lk-btn lk-btn-lg">${icon('radio')}${t.open}</a></div></aside>
      <nav class="lk-related" aria-labelledby="rel-title"><h2 id="rel-title">${t.related}</h2><ul class="lk-guides">${related}</ul></nav>
    </div>
  </div>
</article>`;
}

export function guideJsonLd(g) {
  const m = g.meta;
  const url = `${SITE}${m.slug}.html`;
  const code = codeOf(m);
  const tag = tagOf(code);
  const dir = code === 'en' ? '' : `${code}/`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: m.h1,
      description: m.description,
      inLanguage: tag,
      url,
      mainEntityOfPage: url,
      image: `${SITE}og/${m.slug.replace('/', '-')}.png`,
      datePublished: '2026-10-14',
      dateModified: UPDATED,
      author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' },
      publisher: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' },
      about: { '@type': 'WebApplication', name: 'howlden', url: SITE },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: tag,
      mainEntity: m.faq.map((f) => ({ '@type': 'Question', name: f.q.replace(/<[^>]+>/g, ''), acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'howlden', item: `${SITE}${dir}` },
        { '@type': 'ListItem', position: 2, name: STR[code].article.guides, item: `${SITE}${dir}guides.html` },
        { '@type': 'ListItem', position: 3, name: m.short, item: url },
      ],
    },
  ];
}

/** The guide index of one language: every guide, in that language. */
export function indexBody(lang, base, list) {
  const t = STR[lang].guidesPage;
  const cards = list.map((g) => `<li><a href="${base}${g.meta.slug}.html" class="lk-guide-card lk-guide-card-big">${pic(base, g.meta.scene, '', { cls: 'lk-card-pic lk-sstv' })}<span class="lk-gc-b">${art(g.meta.icon, 'hi hi-lg')}<b>${esc(g.meta.short)}</b><small>${esc(g.meta.description)}</small></span></a></li>`).join('');
  return `
<section class="lk-guide-hero lk-index-hero">
  <div class="wrap">
    <nav class="lk-crumbs" aria-label="Breadcrumb"><ol><li><a href="${homeOf(base, lang)}">${t.home}</a></li><li aria-current="page">${t.crumb}</li></ol></nav>
    <p class="lk-kicker"><span class="lk-freq">${icon('book')}</span>${t.crumb}</p>
    <h1 class="lk-h1 lk-h1-md">${t.h1}</h1>
    <p class="lk-lede">${t.lede}</p>
  </div>
</section>
<section class="lk-band" aria-labelledby="g-list"><div class="wrap"><h2 id="g-list" class="sr-only">${t.crumb}</h2><ul class="lk-guides lk-guides-big">${cards}</ul></div></section>`;
}

export function indexJsonLd(lang, list) {
  const S = STR[lang];
  const url = `${SITE}${lang === 'en' ? '' : `${lang}/`}guides.html`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: S.guidesPage.h1,
      inLanguage: lang === 'pt' ? 'pt-BR' : lang,
      url,
      hasPart: list.map((g) => ({ '@type': 'TechArticle', headline: g.meta.h1, url: `${SITE}${g.meta.slug}.html`, inLanguage: g.meta.lang || 'en' })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'howlden', item: `${SITE}${lang === 'en' ? '' : `${lang}/`}` },
        { '@type': 'ListItem', position: 2, name: S.guidesPage.crumb, item: url },
      ],
    },
  ];
}

/** The 404 page: English first, then a line in every other language. */
export function notFoundBody() {
  const t = STR.en.notFound;
  const others = LANGS.filter((l) => l.code !== 'en').map((l) => `<li lang="${l.html}">${STR[l.code].notFound.short} <a href="${l.dir}">${STR[l.code].notFound.home}</a></li>`).join('');
  return `
<section class="lk-nf">
  <div class="wrap lk-nf-in">
    <div class="lk-nf-art">${noSignal(esc(t.art))}</div>
    <div>
      <p class="lk-kicker"><span class="lk-freq">404</span>${t.kicker}</p>
      <h1 class="lk-h1 lk-h1-md">${t.title}</h1>
      <p class="lk-lede">${t.lede}</p>
      <p class="lk-cta"><a href="./" class="lk-btn lk-btn-lg">${icon('radio')}${t.home}</a><a href="guides.html" class="lk-btn lk-btn-lg lk-btn-ghost">${t.browse}</a></p>
      <p class="lk-nf-note">${fmt(t.note, 'app/')}</p>
      <ul class="lk-nf-langs">${others}</ul>
    </div>
  </div>
</section>`;
}
