// Banners for the README and the social cards, in the lookout radio style of
// the website (scripts/site/DESIGN.md). The README banner is an SVG in a light
// and a dark variant; the social preview and the per page Open Graph images
// are HTML cards rendered to PNG (see scripts/site/render-images.mjs).
import { PAL, builder, lunaHowl, sticker } from './art.mjs';
import { lookoutScene, sceneStyle } from './radio-art.mjs';

const FONT = "'Segoe UI Variable Display','Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif";
const MONO = "'Space Mono',Consolas,'Courier New',monospace";
const PILLS = ['No account', 'End to end encrypted', 'Invite only', 'Up to 5 people'];

const INK = {
  light: { paper: '#f5ecd3', card: '#fbf6e8', ink: '#14201b', ink2: '#33433b', accent: '#a33a24', rule: 'rgba(31,92,69,.12)', shadow: '#14201b' },
  dark: { paper: '#0b1410', card: '#12211b', ink: '#f3e6c2', ink2: '#d4cbb0', accent: '#ff8a5b', rule: 'rgba(121,207,163,.08)', shadow: '#000' },
};

/** README banner, 1280 by 400: a QSL card with the lookout on the right. */
export function banner(theme = 'light') {
  const c = INK[theme];
  let x = 64;
  const pills = PILLS.map((p) => {
    const w = 36 + p.length * 10.6;
    const g = `<g transform="translate(${x} 300)"><rect width="${w.toFixed(1)}" height="40" rx="6" fill="${c.card}" stroke="${c.ink}" stroke-width="2"/><text x="18" y="26" font-family="${MONO}" font-size="16" font-weight="700" fill="${c.ink}">${p.toUpperCase()}</text></g>`;
    x += w + 12;
    return g;
  }).join('');
  const scene = lookoutScene('').replace('<svg class="lk-scene" viewBox="0 0 640 600" role="img" aria-label="">', '<svg x="868" y="26" width="356" height="334" viewBox="0 40 640 560" preserveAspectRatio="xMidYMid slice">');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 400" width="1280" height="400" role="img" aria-label="howlden: serverless group chat, voice and video in your browser">
<style>${sceneStyle(theme)}</style>
<defs><pattern id="rule-${theme}" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 47.5H48M47.5 0V48" stroke="${c.rule}" stroke-width="1"/></pattern></defs>
<rect width="1280" height="400" rx="20" fill="${c.paper}"/><rect width="1280" height="400" rx="20" fill="url(#rule-${theme})"/>
<rect x="10" y="10" width="1260" height="380" rx="14" fill="none" stroke="${c.ink}" stroke-width="2" stroke-dasharray="7 6" opacity=".35"/>
<g transform="translate(64 58)"><rect width="206" height="34" rx="17" fill="${c.card}" stroke="${c.ink}" stroke-width="2"/><circle cx="20" cy="17" r="7" fill="#e0392b"/><text x="36" y="23" font-family="${MONO}" font-size="15" font-weight="700" fill="${c.ink}">ON AIR, NO SERVER</text></g>
<text x="60" y="190" font-family="Bungee,${FONT}" font-size="104" font-weight="900" letter-spacing="-2" fill="${c.ink}">howl<tspan fill="${c.accent}">den</tspan></text>
<text x="64" y="244" font-family="${FONT}" font-size="28" font-weight="600" fill="${c.ink2}">Group chat, voice and video between browsers.</text>
<text x="64" y="278" font-family="${FONT}" font-size="21" fill="${c.ink2}">Up to 5 friends, six words to invite, nothing in the middle.</text>
${pills}
<rect x="876" y="34" width="356" height="334" rx="12" fill="${c.shadow}"/>
<rect x="868" y="26" width="356" height="334" rx="12" fill="${c.paper}"/>
${scene}
<rect x="868" y="26" width="356" height="334" rx="12" fill="none" stroke="${c.ink}" stroke-width="3"/>
</svg>
`;
}

const CARD_CSS = `*{margin:0;box-sizing:border-box}html,body{width:100%;height:100%}body{font-family:'Rethink Sans',${FONT};overflow:hidden;background:#f5ecd3;color:#14201b}
.card{position:relative;width:100%;height:100%;padding:58px 64px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(900px 500px at 90% -10%,rgba(224,138,44,.18),transparent 60%),repeating-linear-gradient(0deg,transparent 0 47px,rgba(31,92,69,.12) 47px 48px),repeating-linear-gradient(90deg,transparent 0 47px,rgba(31,92,69,.12) 47px 48px),#f5ecd3}
.card::before{content:'';position:absolute;inset:14px;border:2px dashed rgba(20,32,27,.3);border-radius:10px;pointer-events:none}
.top{display:flex;align-items:center;gap:14px;font-family:Bungee,sans-serif;font-size:32px}.top img{width:58px;height:58px}.top b{color:#a33a24;font-weight:400}
.kind{margin-left:16px;font:700 17px 'Space Mono',monospace;letter-spacing:2px;text-transform:uppercase;color:#f5ecd3;background:#14201b;padding:6px 14px;border-radius:5px}
h1{font-family:Bungee,sans-serif;font-weight:400;font-size:52px;line-height:1.02;text-transform:uppercase;max-width:58%;text-wrap:balance}
p{font-size:24px;line-height:1.35;color:#33433b;max-width:54%;margin-top:18px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.pills{display:flex;gap:10px;flex-wrap:wrap;max-width:60%}.pills span{font:700 14px 'Space Mono',monospace;text-transform:uppercase;padding:7px 12px;border-radius:5px;background:#fbf6e8;border:2px solid #14201b;box-shadow:3px 3px 0 #14201b}
.pic{position:absolute;right:58px;top:50%;transform:translateY(-50%);width:36%;border-radius:12px;overflow:hidden;border:3px solid #14201b;box-shadow:8px 8px 0 #14201b}.pic svg{display:block;width:100%;height:auto}`;

/** One social card as a full HTML document. */
export function cardHtml({ title, sub = '', kind = '', head = '', pills = PILLS }) {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Rethink+Sans:wght@400;600&family=Space+Mono:wght@700&display=swap"><style>${CARD_CSS}${sceneStyle('light')}</style></head><body><div class="card"><div class="top">${head ? `<img src="${head}" alt="">` : ''}<span>howl<b>den</b></span>${kind ? `<span class="kind">${kind}</span>` : ''}</div><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="pills">${pills.map((p) => `<span>${p}</span>`).join('')}</div><div class="pic">${lookoutScene('')}</div></div></body></html>`;
}

/** The mascot standalone, small, for embedding in the cards. */
export function lunaBadge() {
  const P = PAL.dark;
  return sticker(lunaHowl(P, builder()), P, { rim: 14 });
}
