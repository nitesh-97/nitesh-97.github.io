// Builds src/data/shaped-words.json: each word as glyph outlines, laid out twice.
//   typed  = one glyph per character in typing order, spaced by advance width (no shaping)
//   shaped = the result of HarfBuzz shaping
// Run with `npm run shape` after changing a word or font.
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as hb from 'harfbuzzjs';

const DIR = 'node_modules/@fontsource/';
const WORDS = [
  { id: 'hi', lang: 'hi', label: 'Hindi', text: 'शक्ति', font: 'anek-devanagari/files/anek-devanagari-devanagari-700-normal.woff' },
  { id: 'or', lang: 'or', label: 'Odia', text: 'ଶକ୍ତି', font: 'anek-odia/files/anek-odia-oriya-700-normal.woff' },
];

// HarfBuzz needs a plain sfnt; WOFF 1 is an sfnt with zlib-compressed tables.
function unwoff(b) {
  const n = b.readUInt16BE(12);
  const head = Buffer.alloc(12 + n * 16);
  b.copy(head, 0, 4, 8);
  head.writeUInt16BE(n, 4);
  const parts = [head];
  let pos = head.length;
  for (let i = 0; i < n; i++) {
    const e = 44 + i * 20;
    const [off, clen, len, sum] = [4, 8, 12, 16].map((o) => b.readUInt32BE(e + o));
    let d = b.subarray(off, off + clen);
    if (clen < len) d = zlib.inflateSync(d);
    b.copy(head, 12 + i * 16, e, e + 4);
    head.writeUInt32BE(sum, 12 + i * 16 + 4);
    head.writeUInt32BE(pos, 12 + i * 16 + 8);
    head.writeUInt32BE(len, 12 + i * 16 + 12);
    const pad = Buffer.alloc((4 - (len % 4)) % 4);
    parts.push(d, pad);
    pos += len + pad.length;
  }
  return Buffer.concat(parts);
}

const out = WORDS.map(({ font: file, ...word }) => {
  const face = new hb.Face(new hb.Blob(new Uint8Array(unwoff(fs.readFileSync(DIR + file)))));
  const font = new hb.Font(face);
  const ext = font.hExtents();

  let x = 0;
  const typed = [...word.text].map((ch) => {
    const gid = font.nominalGlyph(ch.codePointAt(0));
    const g = { gid, x, y: 0, d: font.glyphToPath(gid) };
    x += font.glyphHAdvance(gid);
    return g;
  });
  const typedWidth = x;

  const buf = new hb.Buffer();
  buf.addText(word.text);
  buf.guessSegmentProperties();
  hb.shape(font, buf);
  x = 0;
  const shaped = buf.getGlyphInfosAndPositions().map((g) => {
    const gid = g.codepoint;
    const r = { gid, x: x + g.xOffset, y: g.yOffset, d: font.glyphToPath(gid) };
    x += g.xAdvance;
    return r;
  });
  // Pair each typed glyph with the shaped glyph it ends up in, so the page can move it there.
  // Matching is by glyph name; letters absorbed by a conjunct fall back to the conjunct.
  const names = shaped.map((g) => font.glyphName(g.gid).toLowerCase());
  const conjunct = names.findIndex((n) => n.startsWith('kata'));
  for (const g of typed) {
    const base = font.glyphName(g.gid).split('.')[0].toLowerCase();
    const i = names.findIndex((n) => n.startsWith(base));
    g.to = i >= 0 ? i : conjunct;
    g.mark = base === 'matrai';
  }
  shaped.forEach((g, i) => (g.mark = names[i].startsWith('matrai')));
  if (process.env.DEBUG) console.log(word.id, ext, typed.map((g) => [font.glyphName(g.gid), g.x]), shaped.map((g) => [font.glyphName(g.gid), g.x, g.y]));
  return { ...word, ascent: ext.ascender, descent: ext.descender, typed, typedWidth, shaped, shapedWidth: x };
});
fs.writeFileSync('src/data/shaped-words.json', JSON.stringify(out));
