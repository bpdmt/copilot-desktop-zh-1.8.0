// Static verification of patched github.exe
const fs = require('fs'), zlib = require('zlib');
const exe = process.argv[2] || require('path').join(__dirname, '..', 'github.exe');
const fd = fs.openSync(exe, 'r');
const rd = (p, l) => { const b = Buffer.alloc(l); fs.readSync(fd, b, 0, l, p); return b; };
const fsize = fs.fstatSync(fd).size;
const peOff = rd(0, 0x40).readUInt32LE(0x3c);
const coff = rd(peOff, 24);
const numSec = coff.readUInt16LE(6), sizeOpt = coff.readUInt16LE(20);
const opt = rd(peOff + 24, sizeOpt);
const sizeOfImage = opt.readUInt32LE(56);
const secs = [];
for (let i = 0; i < numSec; i++) { const h = rd(peOff + 24 + sizeOpt + i * 40, 40); secs.push({ name: h.toString('latin1', 0, 8).replace(/\0+$/, ''), vsize: h.readUInt32LE(8), va: h.readUInt32LE(12), rawSize: h.readUInt32LE(16), raw: h.readUInt32LE(20), chars: h.readUInt32LE(36) }); }
console.log('file', fsize, 'numSec', numSec, 'sizeOfImage 0x' + sizeOfImage.toString(16));
for (const s of secs) console.log(' ', s.name.padEnd(8), 'va 0x' + s.va.toString(16), 'vsize 0x' + s.vsize.toString(16), 'raw 0x' + s.raw.toString(16), 'rawSize 0x' + s.rawSize.toString(16), 'chars 0x' + s.chars.toString(16), 'inFile', s.raw + s.rawSize <= fsize);
const z = secs.find(s => s.name === '.zdata');
if (!z) throw new Error('no .zdata');
// check alignment rules
if (z.va % 0x1000) throw new Error('va misaligned');
if (z.raw % 0x200) throw new Error('raw misaligned');
if (z.raw + z.rawSize > fsize) throw new Error('raw beyond eof');
const IMG = 0x140000000n;
const rva2off = rva => { for (const s of secs) if (rva >= s.va && rva < s.va + Math.max(s.vsize, s.rawSize)) return s.raw + (rva - s.va); return -1; };
// scan table for the key again
const T0 = 0x13eea600, T1 = 0x13ef9000, tb = rd(T0, T1 - T0);
let entry = null;
for (let o = 0; o + 32 <= tb.length; o += 8) {
  const kp = tb.readBigUInt64LE(o), kl = tb.readBigUInt64LE(o + 8);
  if (kp < IMG || kl < 2n || kl > 200n) continue;
  const koff = rva2off(Number(kp - IMG)); if (koff < 0) continue;
  if (rd(koff, Number(kl)).toString('utf8') === '/first-paint-theme.js') { entry = { off: T0 + o, vp: tb.readBigUInt64LE(o + 16), vl: tb.readBigUInt64LE(o + 24) }; break; }
}
console.log('entry found @0x' + entry.off.toString(16), 'valPtr 0x' + entry.vp.toString(16), 'valLen', entry.vl.toString());
const voff = rva2off(Number(entry.vp - IMG));
console.log('val file offset 0x' + voff.toString(16), 'in .zdata:', voff >= z.raw && voff < z.raw + z.rawSize);
const blob = rd(voff, Number(entry.vl));
const out = zlib.brotliDecompressSync(blob, { maxOutputLength: 50 * 1024 * 1024 });
const txt = out.toString('utf8');
console.log('decoded', out.length, 'chars; startsWith classic comment:', txt.startsWith('// Classic'), '; contains zh marker:', txt.includes('__githubCopilotChineseVersion'), '; ends with IIFE close:', txt.trimEnd().endsWith('})();'));
// verify all assets in table still decode (sampled full scan using entries with brotli head validity)
let ok = 0, bad = 0, zhHit = 0;
for (let o = 0; o + 32 <= tb.length; o += 8) {
  const kp = tb.readBigUInt64LE(o), kl = tb.readBigUInt64LE(o + 8), vp = tb.readBigUInt64LE(o + 16), vl = tb.readBigUInt64LE(o + 24);
  if (kp < IMG || kl < 2n || kl > 200n || vl < 1n || vl > 0x2000000n) continue;
  const koff = rva2off(Number(kp - IMG)); if (koff < 0) continue;
  const key = rd(koff, Number(kl)).toString('utf8');
  if (!key.startsWith('/')) continue;
  const vo = rva2off(Number(vp - IMG)); if (vo < 0) continue;
  try { const o2 = zlib.brotliDecompressSync(rd(vo, Number(vl)), { maxOutputLength: 300 * 1024 * 1024 }); ok++; if (o2.includes(Buffer.from('__githubCopilotChineseVersion'))) zhHit++; } catch { bad++; if (bad < 6) console.log('  BAD asset', key, vl.toString()); }
}
console.log('assets decode ok', ok, 'bad', bad, 'withZh', zhHit);
fs.closeSync(fd);