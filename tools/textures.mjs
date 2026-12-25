import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const [src, out, pw] = process.argv.slice(2), { chromium } = createRequire(pw + '/')('playwright');
export const GROUND = { moor: ['leafy_grass', 'brown_mud_dry', 'mossy_cobblestone'], quarry: ['grass_path_3', 'brown_mud_rocks_01', 'rock_tile_floor'], citadel: ['brown_mud_03', 'sparse_grass', 'large_sandstone_blocks_01'], valley: ['red_mud_stones', 'rocky_trail_02', 'dry_riverbed_rock'] };
export const DETAIL = { a: ['rock_boulder_dry-d', 'brown_leather-h', 'rough_linen-d'], b: ['rusty_metal_04-d', 'bark_brown_02-d', 'hessian_230-d'] };
const uri = n => 'data:image/jpeg;base64,' + readFileSync(`${src}/${n}.jpg`).toString('base64'), b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage(); mkdirSync(out, { recursive: true });
await p.evaluate(() => {
  const px = async (u, n) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };
  const save = async (d, n, q) => { const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(new ImageData(d, n, n), 0, 0); const b = await new Promise(r => c.toBlob(r, 'image/webp', q)), a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
  const norm = (f, lo = .01, hi = .99) => { const s = Float32Array.from(f).sort(), a = s[s.length * lo | 0], b = s[s.length * hi | 0]; return f.map(v => Math.max(0, Math.min(1, (v - a) / (b - a || 1)))); };
  const blur = (f, n, r) => { const t = new Float32Array(n * n), o = new Float32Array(n * n), w = 2 * r + 1; for (const [A, B, sx, sy] of [[f, t, 1, n], [t, o, n, 1]]) for (let j = 0; j < n; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[j * sy + ((i + n) % n) * sx]; for (let i = 0; i < n; i++) { B[j * sy + i * sx] = s / w; s += A[j * sy + ((i + r + 1) % n) * sx] - A[j * sy + ((i - r + n) % n) * sx]; } } return o; };
  const lum = d => Float32Array.from({ length: d.length / 4 }, (_, i) => d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11), flat = (f, n, r) => { const g = blur(blur(f, n, r), n, r); return f.map((v, i) => v - g[i]); };
  window.color = async (u, n, q) => { const d = await px(u, n), m = [0, 0, 0]; for (const k of [0, 1, 2]) { const f = Float32Array.from({ length: n * n }, (_, i) => d[i * 4 + k]); m[k] = f.reduce((a, b) => a + b, 0) / f.length; const g = blur(blur(f, n, n >> 3), n, n >> 3); for (let i = 0; i < n * n; i++) d[i * 4 + k] = f[i] - (g[i] - m[k]) * .75; } return [await save(d, n, q), m.map(Math.round)]; };
  window.pack = async (us, n, q, hp) => { const o = new Uint8ClampedArray(n * n * 4).fill(255); for (let k = 0; k < 3; k++) { let f = lum(await px(us[k], n)); if (hp) f = flat(f, n, hp); f = norm(f); for (let i = 0; i < n * n; i++) o[i * 4 + k] = f[i] * 255; } return save(o, n, q); };
});
const put = (n, s) => { const d = Buffer.from(s, 'base64'); writeFileSync(`${out}/${n}.webp`, d); return `${n} ${d.length >> 10} KB`; };
for (const [z, l] of Object.entries(GROUND)) { for (let i = 0; i < 3; i++) { const [s, m] = await p.evaluate(([u]) => color(u, 1024, .74), [uri(l[i] + '-d')]); console.log(put(`${z}-${'abc'[i]}`, s), l[i], m.join()); } console.log(put(z + '-h', await p.evaluate(u => pack(u, 1024, .8, 0), l.map(n => uri(n + '-h'))))); }
for (const [k, l] of Object.entries(DETAIL)) console.log(put('detail-' + k, await p.evaluate(u => pack(u, 512, .86, 40), l.map(uri))));
await b.close();
