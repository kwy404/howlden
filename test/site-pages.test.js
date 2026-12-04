// Checks the built website in docs/ (not the app): SEO tags, guides, hreflang
// pairs, the sitemap, the footer and the house rules on every page.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const docs = join(process.cwd(), 'docs');
const SITE = 'https://kwy404.github.io/howlden/';
const read = (p) => readFileSync(join(docs, p), 'utf8');
const words = (html) => html.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const attr = (html, re) => (re.exec(html) || [])[1];

const en = readdirSync(join(process.cwd(), 'scripts', 'site', 'guides')).filter((f) => f.endsWith('.html'));
const langs = ['pt', 'es', 'ja'];
const TAGS = { pt: 'pt-BR', es: 'es', ja: 'ja' };
const local = Object.fromEntries(langs.map((l) => [l, readdirSync(join(process.cwd(), 'scripts', 'site', 'guides', l)).filter((f) => f.endsWith('.html'))]));
const translated = langs.flatMap((l) => local[l].map((f) => `${l}/${f}`));
const homes = ['index.html', 'guides.html', ...langs.flatMap((l) => [`${l}/index.html`, `${l}/guides.html`])];
const pages = [...homes, '404.html', ...en, ...translated];

describe('site pages', () => {
  it('keeps a small set of guides, at most 4, each one translated into pt, es and ja', () => {
    expect(en.length).toBeGreaterThanOrEqual(1);
    expect(en.length).toBeLessThanOrEqual(4);
    for (const l of langs) expect(local[l].length, l).toBe(en.length);
  });

  it('has no keyword lists in meta tags or JSON-LD', () => {
    for (const p of pages) {
      const html = read(p);
      expect(html).not.toMatch(/<meta name="keywords"/);
      expect(html).not.toMatch(/"keywords":/);
    }
  });

  it.each(pages)('%s loads the seasons script before the styles and has the season chip', (p) => {
    const html = read(p);
    const at = html.search(/<script src="(\.\.\/|\/howlden\/)?seasons\.js\?v=[0-9a-f]{10}"><\/script>/);
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(html.indexOf('site.css'));
    expect(html).toContain('id="season-chip"');
  });

  it('ships the costumes, icons and hero accents for every season', () => {
    for (const s of ['newyear', 'carnival', 'easter', 'valentine', 'junina', 'halloween', 'christmas']) {
      for (const who of ['luna', 'fang', 'pip', 'nova', 'moss', 'ember']) expect(existsSync(join(docs, 'assets', 'seasons', s, `${who}.svg`))).toBe(true);
      for (const t of ['light', 'dark']) expect(existsSync(join(docs, 'assets', 'seasons', s, `hero-${t}.svg`))).toBe(true);
      expect(readdirSync(join(docs, 'assets', 'seasons', s, 'icons')).length).toBeGreaterThanOrEqual(6);
      expect(read('index.html')).toContain(`id="s-${s}-`);
    }
  });

  it('shows the two window demo and the 30 second tour on the home page', () => {
    const html = read('index.html');
    expect(html).toContain('id="demo"');
    expect((html.match(/class="dm-step"/g) || []).length).toBe(5);
    expect(html).toContain('id="tour"');
    expect((html.match(/class="tr-scene"/g) || []).length).toBe(6);
    expect(html).toContain('id="preview"');
    const css = readFileSync(join(docs, 'site.css'), 'utf8');
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });

  it.each(pages)('%s has a title, a description, OG tags and the footer', (p) => {
    const html = read(p);
    const title = attr(html, /<title>([^<]+)<\/title>/);
    const desc = attr(html, /<meta name="description" content="([^"]+)"/);
    expect(title.length).toBeGreaterThan(10);
    expect(title.length).toBeLessThanOrEqual(70);
    expect(desc.length).toBeGreaterThanOrEqual(50);
    expect(desc.length).toBeLessThanOrEqual(160);
    const og = attr(html, /<meta property="og:image" content="([^"]+)"/);
    expect(og.startsWith(SITE)).toBe(true);
    expect(existsSync(join(docs, og.slice(SITE.length)))).toBe(true);
    expect(html).toContain('rel="me noopener"');
    for (const repo of ['monsoon', 'Voodoo.js', 'glyphfox']) expect(html).toContain(`<a href="https://github.com/kwy404/${repo}">`);
    if (html.includes('<html lang="en">')) expect(html).toMatch(/Built with <a href="https:\/\/github\.com\/kwy404\/monsoon">Monsoon<\/a>, <a href="https:\/\/github\.com\/kwy404\/Voodoo\.js">Voodoo\.js<\/a> and <a href="https:\/\/github\.com\/kwy404\/glyphfox">glyphfox<\/a>/);
    for (const name of ['monsoon', 'Voodoo.js', 'glyphfox', 'filefinch', 'breakhound', 'vueleap', 'graphemely', 'numberparrot', 'edgegoat', 'cookieowl', 'installkite', 'a11ymedic', 'fontsketch', 'kastor']) {
      expect(html).toContain(`https://kwy404.github.io/${name}/`);
    }
    expect(html).toContain('https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css');
    expect(html).toContain('https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js');
  });

  it.each(pages)('%s follows the house rules', (p) => {
    const html = read(p);
    expect(html).not.toMatch(new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`));
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u);
    for (const m of html.matchAll(/<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/g)) expect(() => JSON.parse(m[1])).not.toThrow();
  });

  it.each([...en, ...translated])('%s is a real guide with canonical, FAQ and 800+ words', (p) => {
    const html = read(p);
    expect(html).toContain(`<link rel="canonical" href="${SITE}${p}">`);
    expect(html).toContain('"@type": "FAQPage"');
    expect(html).toContain('"@type": "TechArticle"');
    expect(html).toContain('"@type": "BreadcrumbList"');
    const body = /<div class="guide-prose">([\s\S]*?)<section id="faq"/.exec(html)[1];
    // Japanese has no spaces between words: two characters count as one.
    const size = p.startsWith('ja/') ? body.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]/gu, '').length / 2 : words(body);
    expect(size).toBeGreaterThanOrEqual(800);
    expect(html).toMatch(/href="(\.\.\/)?app\/"/);
  });

  it('pairs every translated guide with its English twin through hreflang', () => {
    for (const p of translated) {
      const html = read(p);
      const tag = TAGS[p.slice(0, 2)];
      expect(html).toContain(`<html lang="${tag}">`);
      const enUrl = attr(html, /hreflang="en" href="([^"]+)"/);
      expect(enUrl).toBeTruthy();
      const twin = read(enUrl.slice(SITE.length));
      expect(twin).toContain(`hreflang="${tag}" href="${SITE}${p}"`);
      for (const t of Object.values(TAGS)) expect(html).toContain(`hreflang="${t}"`);
      expect(html).toContain('hreflang="x-default"');
    }
  });

  it('links each guide index and home page to guides in its own language', () => {
    for (const l of ['en', ...langs]) {
      for (const page of ['index.html', 'guides.html']) {
        const html = read(l === 'en' ? page : `${l}/${page}`).replace(/<footer class="lk-foot"[\s\S]*$/, '');
        const own = l === 'en' ? en : local[l].map((f) => `${l}/${f}`);
        const linked = [...html.matchAll(/href="(?:\.\.\/)?((?:[a-z]{2}\/)?[a-z0-9-]+\.html)"/g)].map((m) => m[1]).filter((h) => !/(^|\/)(guides|index)\.html$/.test(h));
        expect(linked.length, `${l}/${page}`).toBeGreaterThan(0);
        for (const h of linked) expect(own, `${l}/${page} links ${h}`).toContain(h);
      }
    }
  });

  it('lists every indexable page in the sitemap, and robots points to it', () => {
    const sitemap = read('sitemap.xml');
    for (const p of pages.filter((x) => x !== '404.html')) expect(sitemap).toContain(`<loc>${SITE}${p.replace(/(^|\/)index\.html$/, '$1')}</loc>`);
    expect(sitemap).toContain('xhtml:link rel="alternate" hreflang="pt-BR"');
    expect(read('robots.txt')).toContain(`Sitemap: ${SITE}sitemap.xml`);
    expect(read('404.html')).toContain('<meta name="robots" content="noindex">');
  });

  it('ships the home page and the guide index in four languages, linked by hreflang', () => {
    const tags = { en: 'en', pt: 'pt-BR', es: 'es', ja: 'ja' };
    for (const page of ['index.html', 'guides.html']) {
      for (const [l, tag] of Object.entries(tags)) {
        const html = read(l === 'en' ? page : `${l}/${page}`);
        expect(html).toContain(`<html lang="${tag}">`);
        for (const [o, otag] of Object.entries(tags)) expect(html).toContain(`hreflang="${otag}" href="${SITE}${o === 'en' ? '' : `${o}/`}${page === 'index.html' ? '' : page}"`);
        expect(html).toContain('hreflang="x-default"');
        expect(existsSync(join(docs, `search.${l}.json`))).toBe(true);
      }
    }
    const ja = read('ja/index.html');
    expect(ja).not.toContain('Call your pack');
    expect(ja).toContain('id="lk-i18n"');
  });

  it('describes the app as a WebApplication with price 0 and an FAQ', () => {
    const html = read('index.html');
    expect(html).toContain('"@type": "WebApplication"');
    expect(html).toMatch(/"price": "0"/);
    expect(html).toContain('"@type": "FAQPage"');
    expect(html).toMatch(/href="app\/"/);
  });

  it('keeps the security copy honest', () => {
    const all = pages.map(read).join('\n').replace(/<[^>]+>/g, ' ');
    expect(all).not.toMatch(/impossible to hack|unhackable|military grade|100% secure|completely anonymous/i);
    expect(all).toMatch(/No server of ours ever sees/);
    expect(all).toMatch(/DTLS/);
    expect(all).toMatch(/TURN relay/);
  });
});
