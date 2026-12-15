// Records the playground being used (pick the bird, name it, click actions) as an
// animated WebP card for the readme. Usage: node docs/img/src/playground-card.cjs [light|dark]
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '../../..');
const { launch } = require(path.join(root, 'tools/render.cjs'));
const scheme = process.argv[2] === 'dark' ? 'dark' : 'light';
const W = 1280, H = 860, FPS = 10;
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pgcard-'));
  const b = await launch(); const p = await b.newPage();
  await p.setViewport({ width: W, height: H });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
  await p.goto('file:///' + path.join(root, 'playground/index.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  let n = 0;
  const shot = async () => { await p.screenshot({ path: path.join(dir, 'f' + String(n++).padStart(4, '0') + '.png') }); };
  const hold = async k => { for (let i = 0; i < k; i++) { await shot(); await new Promise(r => setTimeout(r, 55)); } };
  const click = async re => p.evaluate(src => {
    const r = new RegExp(src, 'i');
    const el = [...document.querySelectorAll('button')].find(x => r.test(x.textContent.trim()));
    if (el) { el.click(); return el.textContent.trim(); } return null;
  }, re);
  await hold(8);
  await p.evaluate(() => { const s = document.querySelector('select'); s.value = [...s.options].find(o => /^bird$/i.test(o.value) || /^bird$/i.test(o.textContent.trim())).value; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await hold(8);
  for (const part of ['K', 'Ki', 'Kiw', 'Kiwi']) {
    await p.evaluate(v => { const i = document.querySelector('input[type=text], input:not([type])'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, part);
    await hold(3);
  }
  await hold(4);
  const labels = await p.evaluate(() => [...document.querySelectorAll('button')].map(x => x.textContent.trim()));
  const done = [];
  for (const re of ['^hop', '^peck', '^flutter|^fly|^flap']) { const l = await click(re); done.push(l); await hold(24); }
  await hold(10);
  await b.close();
  const out = path.join(root, 'docs/img/playground-' + scheme + '.webp');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'), '-vf', 'scale=960:-2:flags=lanczos', '-loop', '0', '-q:v', '70', '-compression_level', '6', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(JSON.stringify({ scheme, frames: n, clicked: done, bytes: fs.statSync(out).size, labels: labels.slice(0, 30) }));
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
