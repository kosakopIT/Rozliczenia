// Generuje ikony PNG aplikacji (bez bibliotek): zielony kwadrat z trzema słupkami wykresu.
// node ikony.js  → ikona-192.png, ikona-512.png, ikona-maskable-512.png
const zlib = require('zlib'), fs = require('fs');
function crc(buf) { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  let x = 0xffffffff; for (const b of buf) x = t[(x ^ b) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; }
function kawalek(typ, dane) { const d = Buffer.concat([Buffer.from(typ), dane]); const l = Buffer.alloc(4); l.writeUInt32BE(dane.length);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(d)); return Buffer.concat([l, d, c]); }
function png(n, piksel) {
  const wiersze = [];
  for (let y = 0; y < n; y++) { const w = Buffer.alloc(1 + n * 4); for (let x = 0; x < n; x++) { const p = piksel(x, y); p.forEach((v, i) => { w[1 + x * 4 + i] = v; }); } wiersze.push(w); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(n, 0); ihdr.writeUInt32BE(n, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), kawalek('IHDR', ihdr), kawalek('IDAT', zlib.deflateSync(Buffer.concat(wiersze))), kawalek('IEND', Buffer.alloc(0))]);
}
function zaokr(x, y, x0, y0, x1, y1, r) { // punkt w prostokącie z zaokrąglonymi rogami
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}
function ikona(n, maskowalna) {
  const TLO = [31, 111, 74], BIEL = [255, 255, 255], S = 4;           // 4×4 próbki na piksel = gładkie krawędzie
  const sk = maskowalna ? 0.62 : 0.78;                                // maskowalna: znak w bezpiecznym kole (80%)
  const bok = (1 - sk) / 2;
  const slupki = [[0.16, 0.58], [0.42, 0.36], [0.68, 0.14]];         // [x od, wierzchołek] w ramach znaku
  return png(n, (px, py) => {
    let a = 0, b = 0;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
      const x = (px + (i + 0.5) / S) / n, y = (py + (j + 0.5) / S) / n;
      const tlo = maskowalna || zaokr(x, y, 0.04, 0.04, 0.96, 0.96, 0.2);
      if (!tlo) continue;
      a++;
      const u = (x - bok) / sk, v = (y - bok) / sk;
      if (slupki.some(([x0, top]) => zaokr(u, v, x0, top + 0.1, x0 + 0.18, 0.86, 0.05)) || zaokr(u, v, 0.08, 0.9, 0.92, 0.95, 0.02)) b++;
    }
    if (!a) return [0, 0, 0, 0];
    const k = b / a;
    return TLO.map((c, i) => Math.round(c + (BIEL[i] - c) * k)).concat([Math.round(255 * a / (S * S))]);
  });
}
fs.writeFileSync('ikona-192.png', ikona(192, false));
fs.writeFileSync('ikona-512.png', ikona(512, false));
fs.writeFileSync('ikona-maskable-512.png', ikona(512, true));
console.log('ikony gotowe');
