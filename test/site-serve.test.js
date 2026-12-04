// The local server answers under /howlden/ as GitHub Pages does, so the
// absolute links in 404.html work on a local checkout too.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { serve } from '../scripts/serve.mjs';

let server;
let base;

beforeAll(async () => {
  server = await serve(0, 'docs');
  base = `http://127.0.0.1:${server.address().port}`;
});

afterAll(() => new Promise((ok) => server.close(ok)));

describe('local server', () => {
  it('serves the same files at the root and under /howlden/', async () => {
    for (const path of ['/seasons.js', '/howlden/seasons.js', '/howlden/favicon.svg', '/howlden/', '/howlden']) {
      const res = await fetch(base + path);
      expect(res.status, path).toBe(200);
    }
  });

  it('answers a missing page with 404.html, whose links then load', async () => {
    const res = await fetch(`${base}/no-such-page`);
    expect(res.status).toBe(404);
    const html = await res.text();
    const links = [...html.matchAll(/(?:href|src)="(\/howlden\/[^"#?]*)"/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(3);
    for (const link of new Set(links)) expect((await fetch(base + link)).status, link).toBe(200);
  });
});
