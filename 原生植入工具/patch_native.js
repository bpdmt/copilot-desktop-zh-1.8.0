// Native patch: embed zh-CN.js into github.exe's embedded /first-paint-theme.js asset.
// Usage: node patch_native.js  (reads config from constants below)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const SRC = process.argv[2] || path.join(__dirname, '..', 'github.exe');
const OUT = process.argv[3] || path.join(__dirname, '..', '_work', 'native_patch', 'github.exe');
const ZH = process.argv[4] || path.join(__dirname, '..', 'zh-CN.js');
const TARGET_KEY = '/first-paint-theme.js';
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const IMG = 0x140000000n;
const rd = (fd, p, l) => { const b = Buffer.alloc(l); fs.readSync(fd, b, 0, l, p); return b; };

const sfd = fs.openSync(SRC, 'r');
const fsize = fs.fstatSync(sfd).size;
const dos = rd(sfd, 0, 0x40);
const peOff = dos.readUInt32LE(0x3c);
const coff = rd(sfd, peOff, 24);
const sig = coff.toString('latin1', 0, 4);
if (sig !== 'PE\0\0') throw new Error('not PE');
const machine = coff.readUInt16LE(4), numSec = coff.readUInt16LE(6);
const sizeOpt = coff.readUInt16LE(20), chars = coff.readUInt16LE(22);
const opt = rd(sfd, peOff + 24, sizeOpt);
const magic = opt.readUInt16LE(0);
if (magic !== 0x20b) throw new Error('not PE32+');
const sizeOfImage = opt.readUInt32LE(56);
const sizeOfHeaders = opt.readUInt32LE(60);
const numDirs = opt.readUInt32LE(108);
const certOff = opt.readUInt32LE(112 + 4 * 8), certSize = opt.readUInt32LE(112 + 4 * 8 + 4);
const secAlign = opt.readUInt32LE(32), fileAlign = opt.readUInt32LE(36);
const sections = [];
for (let i = 0; i < numSec; i++) {
  const h = rd(sfd, peOff + 24 + sizeOpt + i * 40, 40);
  sections.push({ hdrOff: peOff + 24 + sizeOpt + i * 40, name: h.toString('latin1', 0, 8).replace(/\0+$/, ''), vsize: h.readUInt32LE(8), va: h.readUInt32LE(12), rawSize: h.readUInt32LE(16), raw: h.readUInt32LE(20), chars: h.readUInt32LE(36) });
}
const align = (v, a) => Math.ceil(v / a) * a;
console.log('PE: machine', machine.toString(16), 'numSec', numSec, 'fileSize', fsize, '0x' + fsize.toString(16), 'sizeOfImage 0x' + sizeOfImage.toString(16), 'sizeOfHeaders 0x' + sizeOfHeaders.toString(16), 'secAlign 0x' + secAlign.toString(16), 'fileAlign 0x' + fileAlign.toString(16), 'cert', certOff.toString(16), certSize.toString(16));
for (const s of sections) console.log(' sec', s.name.padEnd(8), 'va 0x' + s.va.toString(16), 'vsize 0x' + s.vsize.toString(16), 'raw 0x' + s.raw.toString(16), 'rawSize 0x' + s.rawSize.toString(16), 'hdr@0x' + s.hdrOff.toString(16));
console.log('section table ends at 0x' + (peOff + 24 + sizeOpt + numSec * 40).toString(16), 'headers end 0x' + sizeOfHeaders.toString(16));
for (const s of sections) { if (s.raw + s.rawSize === fsize || s.raw + s.rawSize === certOff) console.log('last-ish section end matches', s.name); }

const rva2off = rva => { for (const s of sections) if (rva >= s.va && rva < s.va + Math.max(s.vsize, s.rawSize)) return s.raw + (rva - s.va); return -1; };

// --- locate asset table entry whose key == TARGET_KEY ---
const T0 = 0x13eea600, T1 = 0x13ef9000;
const tb = rd(sfd, T0, T1 - T0);
let entry = null;
for (let o = 0; o + 32 <= tb.length; o += 8) {
  const kp = tb.readBigUInt64LE(o), kl = tb.readBigUInt64LE(o + 8);
  if (kp < IMG || kl < 2n || kl > 200n) continue;
  const koff = rva2off(Number(kp - IMG));
  if (koff < 0) continue;
  const k = rd(sfd, koff, Number(kl)).toString('utf8');
  if (k === TARGET_KEY) { entry = { fileOff: T0 + o, keyPtr: kp, keyLen: Number(kl), valPtr: tb.readBigUInt64LE(o + 16), valLen: tb.readBigUInt64LE(o + 24) }; break; }
}
if (!entry) throw new Error('asset table entry not found for ' + TARGET_KEY);
console.log('entry @0x' + entry.fileOff.toString(16), 'keyLen', entry.keyLen, 'valPtr 0x' + entry.valPtr.toString(16), 'valLen', entry.valLen.toString());

// --- read + decompress original content ---
const oldValOff = rva2off(Number(entry.valPtr - IMG));
if (oldValOff < 0) throw new Error('bad old val ptr');
const oldBlob = rd(sfd, oldValOff, Number(entry.valLen));
const orig = zlib.brotliDecompressSync(oldBlob);
console.log('orig content', orig.length, 'bytes, head:', orig.toString('utf8', 0, 80).replace(/\s+/g, ' '));

// --- merged content ---
const zh = fs.readFileSync(ZH, 'utf8');
if (!/\(\(\)\s*=>\s*\{/.test(zh.slice(0, 200))) throw new Error('zh-CN.js unexpected head: ' + zh.slice(0, 80));
const merged = Buffer.concat([orig, Buffer.from('\n;\n', 'utf8'), Buffer.from(zh, 'utf8')]);
const comp = zlib.brotliCompressSync(merged, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: merged.length } });
console.log('merged', merged.length, '-> brotli', comp.length, 'bytes (old blob was', entry.valLen.toString(), 'bytes)');

// sanity: roundtrip
const rt = zlib.brotliDecompressSync(comp);
if (!rt.equals(merged)) throw new Error('brotli roundtrip mismatch');

// --- layout new section ---
const lastSecEnd = Math.max(...sections.map(s => s.va + align(Math.max(s.vsize, s.rawSize), secAlign)));
const newVA = align(lastSecEnd, secAlign);
const payloadLen = comp.length;
const newRaw = align(fsize, 0x1000);
const rawSize = align(payloadLen, fileAlign);
const newSizeOfImage = align(newVA + payloadLen, secAlign);
const newSecOff = peOff + 24 + sizeOpt + numSec * 40;
if (newSecOff + 40 > sizeOfHeaders) throw new Error('no room for section header');
console.log('new section .zdata VA 0x' + newVA.toString(16), 'raw 0x' + newRaw.toString(16), 'rawSize 0x' + rawSize.toString(16), 'newSizeOfImage 0x' + newSizeOfImage.toString(16), 'hdr@0x' + newSecOff.toString(16));

// --- create OUT as copy of SRC ---
fs.closeSync(sfd);
fs.copyFileSync(SRC, OUT);
const fd = fs.openSync(OUT, 'r+');
// 1) payload at newRaw (extend file to newRaw+rawSize)
fs.ftruncateSync(fd, newRaw + rawSize);
const pad = Buffer.alloc(rawSize, 0); comp.copy(pad, 0);
fs.writeSync(fd, pad, 0, rawSize, newRaw);
// 2) section header
const sh = Buffer.alloc(40, 0);
sh.write('.zdata\0', 0, 'latin1');
sh.writeUInt32LE(payloadLen, 8);      // VirtualSize
sh.writeUInt32LE(newVA, 12);          // VirtualAddress
sh.writeUInt32LE(rawSize, 16);        // SizeOfRawData
sh.writeUInt32LE(newRaw, 20);         // PointerToRawData
sh.writeUInt32LE(0x40000040, 36);     // INITIALIZED_DATA | MEM_READ
fs.writeSync(fd, sh, 0, 40, newSecOff);
// 3) COFF NumberOfSections
const nb = Buffer.alloc(2); nb.writeUInt16LE(numSec + 1);
fs.writeSync(fd, nb, 0, 2, peOff + 6);
// 4) OptionalHeader SizeOfImage
const sb = Buffer.alloc(4); sb.writeUInt32LE(newSizeOfImage);
fs.writeSync(fd, sb, 0, 4, peOff + 24 + 56);
// 5) redirect asset table entry value pointer + length
const eb = Buffer.alloc(16);
eb.writeBigUInt64LE(IMG + BigInt(newVA), 0);
eb.writeBigUInt64LE(BigInt(payloadLen), 8);
fs.writeSync(fd, eb, 0, 16, entry.fileOff + 16);
fs.fsyncSync(fd);
fs.closeSync(fd);
console.log('patched ->', OUT, 'size', fs.statSync(OUT).size);
fs.writeFileSync(path.join(path.dirname(OUT), 'patch_info.json'), JSON.stringify({ src: SRC, out: OUT, targetKey: TARGET_KEY, entryFileOff: '0x' + entry.fileOff.toString(16), oldValPtr: '0x' + entry.valPtr.toString(16), oldValLen: Number(entry.valLen), newSection: { name: '.zdata', va: '0x' + newVA.toString(16), raw: '0x' + newRaw.toString(16), rawSize, payloadLen }, newSizeOfImage: '0x' + newSizeOfImage.toString(16), origLen: orig.length, mergedLen: merged.length, compLen: comp.length, zhLen: zh.length }, null, 2));
