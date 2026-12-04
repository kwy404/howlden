# howlden site design: the lookout radio

The den is a small shortwave station in a fire lookout tower on a pine ridge.
The pack talks on air, with nothing in the middle but the sky. Every part of
the site borrows from a ham radio shack: tuning dials, QSL contact cards,
VU needles, a magic eye tuning tube and slow scan TV pictures.

## Type

- Display: **Bungee**, the lettering of a radio dial and a station sign.
  Headlines only, never body text.
- Text: **Rethink Sans**, plain and warm, for everything people read.
- Mono: **Space Mono**, for frequencies, call signs, the six words and code.
- Japanese: **Dela Gothic One** for headlines and **M PLUS 2** for text,
  loaded only on the Japanese pages.

## Palette

Light is a QSL card on a sunny desk; dark is the lookout at night.

| Token | Light | Dark |
| --- | --- | --- |
| Paper | QSL card stock `#f5ecd3` | night pine `#0b1410` |
| Ink | pine ink `#14201b` | dial glass `#f6e7bd` |
| Accent | bakelite oxblood `#a33a24` | ember `#ff8a5b` |
| Pine | lookout pine `#1f5c45` | `#6fc59b` |
| Dial | dial amber `#e08a2c` | lit dial `#f6d690` |
| Signal | magic eye green `#2fd07f` | glow `#4dffa0` |

## Grid and shapes

- A 12 column grid with wide gutters; sections alternate between card stock
  and a ruled log sheet background.
- Corners are small (6 to 10 px), like printed cards and bakelite panels.
  Borders are 2 px ink lines with an offset print shadow, never soft blur.
- No aurora gradients, no tilted code window, no bento grid, no three step
  cards.

## Hero

The lookout tower on its ridge, drawn as one inline SVG that follows the
theme: a day sky with a sun disc in light mode, stars and a moon at night.
Radio rings pulse from the mast. Next to it the headline, the CTAs and a
frequency readout. The connection demo sits right under the hero inside a
radio console with two VU meters and a magic eye.

## Motion

- The tuning dial under the top bar: a needle glides to the section in view.
- The magic eye closes as the demo connects, and glows when Luna and Nova
  talk.
- Tour scenes arrive like slow scan TV: each picture paints in from the top,
  line by line, in the two ink duotone of the site.
- Radio rings from the tower mast, a slow needle wobble on the VU meters.
- All of it stops with prefers-reduced-motion.

## Three signature interactions

1. The tuning dial navigation with a needle that follows the scroll.
2. Invites as QSL cards: six words go out on one card, six words come back on
   the reply card, and the cards straighten when you point at them.
3. The magic eye tube in the demo console, which tracks the connection.

## Illustrations

Hand drawn SVG in `scripts/site/radio-art.mjs`: the lookout scene, the magic
eye, VU meters, the QSL stamp, the antenna mesh of five towers, the lost
signal for the 404 page, and the closing ridge. They use CSS variables so one
drawing serves both themes. The pack (Luna, Fang, Pip, Nova, Moss, Ember)
keeps its existing art, which the app also uses.

## Stack

Monsoon 0.2.1 for the base and tokens, Voodoo.js 1.1.1 for the islands
(demo, tour, preview, search, language menu, theme toggle), glyphfox 1.3.1
for the UI icons, inlined at build time. New classes are prefixed `lk-`;
the component classes kept from the earlier site (`dm-`, `tr-`, `app-`) were
checked against Monsoon and do not collide.
