// Generates pwa/icon-192.png and pwa/icon-512.png (an acorn on the game's dark background) with no dependencies.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = T[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4), sum = Buffer.alloc(4), body = Buffer.concat([Buffer.from(type), data]);
  len.writeUInt32BE(data.length); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
function png(size) {
  const inEll = (u, v, cx, cy, rx, ry) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
  const row = size * 3 + 1, raw = Buffer.alloc(row * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + 0.5) / size, v = (y + 0.5) / size;
    let c = [16 + 22 * (1 - v), 20 + 23 * (1 - v), 43 + 18 * (1 - v)];   // background gradient, full bleed so the icon can be masked
    if (u > 0.47 && u < 0.53 && v > 0.2 && v < 0.32) c = [122, 78, 40];  // stem
    else if (inEll(u, v, 0.5, 0.4, 0.31, 0.13)) c = [138, 90, 43];       // cap
    else if (inEll(u, v, 0.5, 0.56, 0.25, 0.26)) c = [255, 201, 60];     // body
    if (inEll(u, v, 0.42, 0.62, 0.05, 0.09)) c = [255, 232, 150];        // highlight
    const o = y * row + 1 + x * 3; raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2];
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const size of [192, 512]) writeFileSync(new URL('pwa/icon-' + size + '.png', import.meta.url), png(size));
console.log('wrote pwa/icon-192.png and pwa/icon-512.png');
