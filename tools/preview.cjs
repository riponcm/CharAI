// Makes the small moving previews of the scenes: media/scenes/<name>.webp from media/scenes/<name>.mp4, cropped to where the characters move.
// Usage: node tools/preview.cjs [name ...]     (no names: every clip)     needs ffmpeg with libwebp_anim
// A new scene: node tools/render.cjs stories/scenes/x.char media/scenes/x.mp4 --bg=warm, then this, then tools/scenes.cjs and tools/readme.cjs.
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), { spawn } = require('node:child_process');
const DIR = repo('media', 'scenes'), W = 160, H = 90;
const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter(f => f.endsWith('.mp4')).map(f => f.slice(0, -4));
const run = args => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-v', 'error', ...args], { stdio: ['ignore', 'pipe', 'inherit'] }), b = []; p.stdout.on('data', d => b.push(d)); p.on('close', k => k ? no(Error('ffmpeg failed: ' + args.join(' '))) : ok(Buffer.concat(b))); });
async function one(n) {
  const src = path.join(DIR, n + '.mp4'), px = await run(['-threads', '1', '-i', src, '-vf', `fps=6,scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let f = 0; f < px.length / (W * H * 3); f++) for (let y = 0; y < H; y++) {
    const o = (f * H + y) * W * 3, med = [0, 1, 2].map(c => { const v = []; for (let x = 0; x < W; x += 2) v.push(px[o + x * 3 + c]); return v.sort((a, b) => a - b)[v.length >> 1]; });
    for (let x = 0; x < W; x++) if (Math.abs(px[o + x * 3] - med[0]) + Math.abs(px[o + x * 3 + 1] - med[1]) + Math.abs(px[o + x * 3 + 2] - med[2]) > 95) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  }
  if (x1 <= x0) { x0 = y0 = 0; x1 = W; y1 = H; }
  const w = Math.min(W, Math.max(56, (x1 - x0) * 1.08, (y1 - y0) * 1.14 * 16 / 9)), h = w * 9 / 16;   // 16:9 window around everything that moves
  const x = Math.max(0, Math.min(W - w, (x0 + x1) / 2 - w / 2)), y = Math.max(0, Math.min(H - h, y1 + h * 0.07 - h));
  const crop = [w / W, h / H, x / W, y / H].map(v => v.toFixed(4));
  await run(['-y', '-threads', '1', '-i', src, '-vf', `crop=iw*${crop[0]}:ih*${crop[1]}:iw*${crop[2]}:ih*${crop[3]},fps=15,scale=256:144:flags=lanczos`, '-c:v', 'libwebp_anim', '-q:v', '45', '-compression_level', '5', '-loop', '0', path.join(DIR, n + '.webp')]);
  return [n, w / W];
}
(async () => {
  const q = [...names], out = [];
  await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) out.push(await one(q.shift())); }));
  const kb = names.reduce((a, n) => a + fs.statSync(path.join(DIR, n + '.webp')).size, 0) / 1024;
  console.log(`${names.length} previews, ${kb.toFixed(0)} KB, window ${Math.min(...out.map(o => o[1])).toFixed(2)} to 1.00 of the frame`);
})().catch(e => { console.error(e.message); process.exit(1); });
