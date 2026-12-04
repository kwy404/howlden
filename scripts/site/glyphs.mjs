// UI icons of the site, taken from glyphfox (https://github.com/kwy404/glyphfox)
// at build time and inlined as one sprite, so the page makes no icon request.
// Each entry maps a site name to a glyphfox icon; "off" variants add a slash.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const ICONS = JSON.parse(readFileSync(join(root, 'node_modules', 'glyphfox', 'dist', 'icons.json'), 'utf8'));
export const GLYPHFOX_VERSION = JSON.parse(readFileSync(join(root, 'node_modules', 'glyphfox', 'package.json'), 'utf8')).version;

const SLASH = '<path d="M3 3l18 18"/>';
const MAP = {
  search: 'search',
  github: 'brand-github',
  linkedin: 'brand-linkedin',
  sun: 'sun',
  moon: 'moon',
  menu: 'menu',
  copy: 'copy',
  check: 'check',
  arrow: 'arrow-right',
  plus: 'plus',
  hash: 'hash',
  speaker: 'speaker',
  mic: 'mic',
  micoff: 'mic-off',
  head: 'headphones',
  headoff: ['headphones', SLASH],
  gear: 'settings',
  screen: 'monitor',
  video: 'video',
  phone: 'phone',
  send: 'send',
  smile: 'smile',
  clip: 'paperclip',
  users: 'users',
  chevron: 'chevron-down',
  lock: 'lock',
  external: 'external-link',
  globe: 'globe',
  x: 'x',
  play: 'play',
  pause: 'pause',
  radio: 'radio',
  signal: 'signal',
  wave: 'waveform',
  headset: 'headset',
  campfire: 'campfire',
  paw: 'paw',
  tree: 'tree-pine',
  book: 'book-open',
  qr: 'qr-code',
};

export const GLYPH_NAMES = Object.keys(MAP);

function body(name) {
  const [icon, extra = ''] = Array.isArray(MAP[name]) ? MAP[name] : [MAP[name]];
  const g = ICONS[icon];
  if (!g) throw new Error(`glyphfox has no icon named ${icon}`);
  return g.body + extra;
}

/** The sprite symbols, stroked with currentColor like glyphfox draws them. */
export function glyphSymbols() {
  return GLYPH_NAMES.map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body(n)}</symbol>`).join('');
}
