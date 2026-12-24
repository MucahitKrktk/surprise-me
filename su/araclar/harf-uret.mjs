// Rubik'in harflerini three.js'in kalınlaştırabileceği çizgilere çevirir: node araclar/harf-uret.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const F = ['latin', 'latin-ext'].map((a) => {
  const b = readFileSync(
    new URL(`../node_modules/@fontsource/rubik/files/rubik-${a}-900-normal.woff`, import.meta.url),
  );
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
});

const glyphs = {};

for (const c of 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZQWXÂÎÛ0123456789!?&+=.,:;\'"-/()#@%*') {
  const f = F.find((x) => x.charToGlyphIndex(c) > 0);
  if (!f) {
    console.log('yok:', c);
    continue;
  }
  const g = f.charToGlyph(c);

  const o = g
    .getPath(0, 0, 1000)
    .commands.map((k) => {
      const n = (x, y) => `${Math.round(x)} ${Math.round(-y)}`;
      return k.type === 'Z'
        ? ''
        : k.type === 'M'
          ? `m ${n(k.x, k.y)}`
          : k.type === 'L'
            ? `l ${n(k.x, k.y)}`
            : k.type === 'Q'
              ? `q ${n(k.x, k.y)} ${n(k.x1, k.y1)}`
              : `b ${n(k.x, k.y)} ${n(k.x1, k.y1)} ${n(k.x2, k.y2)}`;
    })
    .filter(Boolean)
    .join(' ');

  glyphs[c] = { ha: Math.round((g.advanceWidth * 1000) / f.unitsPerEm), o };
}

writeFileSync(
  new URL('../src/harfler.json', import.meta.url),
  JSON.stringify({
    glyphs,
    familyName: 'Rubik',
    ascender: 935,
    descender: -250,
    resolution: 1000,
    boundingBox: { yMin: -250, yMax: 1000 },
    underlineThickness: 50,
  }),
);

console.log(Object.keys(glyphs).length, 'harf');
