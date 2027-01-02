// Small portraits of every character, drawn by the engine: site/img/faces-<style>.webp (96 x 96 each, 16 in a row) and site/img/faces.json with the names.
//   node tools/site/faces.cjs            needs Chrome or Edge, and ffmpeg. Run it after adding a character.
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process'), { launch } = require('../render.cjs');
const root = path.join(__dirname, '..', '..'), S = 96, COLS = 16;
(async () => {
  const src = fs.readFileSync(path.join(root, 'dist/char-all.js'), 'utf8').replace('scenery = (name, cam, t, o = {}) => {', `scenery = (name, cam, t, o = {}) => { g.fillStyle = '#eadfcb'; g.fillRect(-10, -10, 1940, 1100); g.save(); g.translate(960, 540); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); if (o.world) o.world(); g.restore(); return;`);
  const b = await launch(), names = {};
  await Promise.all(['cartoon', 'modern', 'painted', 'classic', 'animals'].map(async style => {
    const p = await b.newPage(); p.on('pageerror', e => console.log(style, e.message)); await p.setContent('<canvas></canvas>'); await p.addScriptTag({ content: src });
    const r = await p.evaluate(async (style, S, COLS) => {
      const C = CharCartoon, K = Object.keys, v2 = n => CharSkins[n].look === 'v2';
      const list = { cartoon: () => [...new Set([...C.rig.also(), ...K(C.rig.people())])].map(n => ['cartoon ' + n, n]), modern: () => K(CharSkins).filter(v2).map(n => ['modern ' + n, n]), classic: () => K(CharSkins).filter(n => !v2(n)).map(n => [n, n]), painted: () => K(CharPainted.people()).map(n => ['painted ' + n, n]), animals: () => [...C.animals().map(n => ['cartoon ' + n, 'cartoon-' + n]), ...K(CharPuppets).map(n => [n, n])] }[style]().filter(x => !/mannequin/.test(x[1]));
      const out = document.createElement('canvas'), q = document.createElement('canvas'), W = 1920, H = 1080; out.width = S * COLS; out.height = S * Math.ceil(list.length / COLS); q.width = W; q.height = H; const g = out.getContext('2d'), bad = [], hs = []; g.imageSmoothingQuality = 'high';
      for (const [i, [who, n]] of list.entries()) { const f = C.film(`film "x" 2s\nactor A = ${who} at 0\n0 camera: at(0, y=-640, zoom=.62, cut=1)`, { width: W, height: H }); if (f.problems.length) { bad.push(n + ': ' + f.problems[0]); continue; }
        f.draw(q, .6); const d = q.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, on = (x, y) => { const k = (y * W + x) * 4; return Math.abs(d[k] - 234) + Math.abs(d[k + 1] - 223) + Math.abs(d[k + 2] - 203) > 60; };
        let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (on(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const h = y1 - y0; hs.push(n + ' ' + h); let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = Math.max(x1 - x0, h) * 1.1;
        if (style !== 'animals') { let n_ = 0, sx = 0; for (let y = y0 + h * .06; y < y0 + h * .3; y += 2) for (let x = Math.max(x0, 960 - 140); x < Math.min(x1, 1100); x += 2) if (on(x, Math.round(y))) { n_++; sx += x; } cx = sx / n_; s = h * { cartoon: .37, modern: .4, painted: .3, classic: .34 }[style] * Math.max(1, Math.min(1.7, 620 / h)); cy = y0 + s * .48; }
        g.save(); g.beginPath(); g.rect(i % COLS * S, Math.floor(i / COLS) * S, S, S); g.clip(); g.fillStyle = '#eadfcb'; g.fillRect(i % COLS * S, Math.floor(i / COLS) * S, S, S); g.drawImage(q, cx - s / 2, cy - s / 2, s, s, i % COLS * S, Math.floor(i / COLS) * S, S, S); g.restore(); }
      return { names: list.map(x => x[1]), png: out.toDataURL('image/png').split(',')[1], bad, hs };
    }, style, S, COLS);
    const tmp = path.join(root, `site/img/faces-${style}.png`); fs.writeFileSync(tmp, Buffer.from(r.png, 'base64')); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-c:v', 'libwebp', '-q:v', '82', tmp.replace('.png', '.webp')]); fs.rmSync(tmp);
    names[style] = r.names; console.log(style, r.names.length, r.bad.slice(0, 5).join(' | '), process.argv[2] ? r.hs.join(', ') : '');
  })); await b.close();
  fs.writeFileSync(path.join(root, 'site/img/faces.json'), JSON.stringify(Object.fromEntries(['cartoon', 'modern', 'painted', 'classic', 'animals'].map(s => [s, names[s]]))) + '\n');
})();
// The first picture of the playground, seen while the engine loads.
// the pictures of the playground: the page opens with the Explore side (webp), a shared link shows the story Hello (jpg)
if (!process.argv[2]) for (const [file, t, e, q] of [['explore.char', '1.5', 'webp', ['-c:v', 'libwebp', '-q:v', '84']], ['stories/hello.char', '4.2', 'jpg', ['-q:v', '3']]]) { const out = path.join(root, 'playground/poster.png'); execFileSync('node', [path.join(root, 'tools/cartoon.cjs'), 'shot', out, path.join(root, 'playground', file), t, '--size=1280x720'], { stdio: 'inherit' }); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', out, ...q, out.replace('png', e)]); fs.rmSync(out); }
