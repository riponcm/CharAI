// Records the playground in use (choose mia, name her Luna, click three actions) as an animated
// WebP card for the readme. The film is stepped frame by frame, so the card is smooth on any machine.
// Usage: node docs/img/src/playground-card.cjs [light|dark]
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '../../..');
const { launch } = require(path.join(root, 'tools/render.cjs'));
const scheme = process.argv[2] === 'dark' ? 'dark' : 'light';
const W = 1280, H = 860, FPS = 12;
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pgcard-'));
  const b = await launch(); const p = await b.newPage();
  await p.setViewport({ width: W, height: H });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
  await p.goto('file:///' + path.join(root, 'playground/index.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await p.evaluate(() => {
    const c = document.createElement('div'); c.id = 'rec-cursor';
    c.innerHTML = '<svg width="26" height="30" viewBox="0 0 26 30"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#1f1b16" stroke="#fdfbf7" stroke-width="2" stroke-linejoin="round"/></svg>';
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none;transform:translate(640px,640px)'; document.body.append(c);
  });
  let n = 0, cur = [640, 640];
  const shot = async () => { await p.screenshot({ path: path.join(dir, 'f' + String(n++).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 }); };
  const hold = async k => { for (let i = 0; i < k; i++) await shot(); };
  const pause = () => p.evaluate(() => { const b = document.getElementById('play'); if (/pause/i.test(b.textContent)) b.click(); });
  const move = async (to, k = 6) => {
    const from = cur;
    for (let i = 1; i <= k; i++) { const e = i / k, s = e * e * (3 - 2 * e); cur = [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s];
      await p.evaluate(([x, y]) => { document.getElementById('rec-cursor').style.transform = `translate(${x}px,${y}px)`; }, cur); await shot(); }
  };
  const at = h => h.evaluate(e => { const r = e.getBoundingClientRect(); return [r.x + r.width * 0.6, r.y + r.height * 0.6]; });
  const seek = u => p.evaluate(u => { const s = document.getElementById('scrub'); s.value = +s.min + (s.max - s.min) * u; s.dispatchEvent(new Event('input', { bubbles: true })); }, u);
  const dur = () => p.evaluate(() => +document.getElementById('time').textContent.split('/')[1].replace(/[^\d.]/g, ''));
  const settle = async () => { await new Promise(r => setTimeout(r, 700)); await pause(); };
  await settle(); await seek(0); await hold(4);
  const who = await p.$('#p-cast select'); await move(await at(who));
  await p.evaluate(() => { const s = document.querySelector('#p-cast select'); s.value = [...s.options].find(o => /^mia$/i.test(o.textContent.trim())).value; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await settle(); await seek(0); await hold(5);
  const name = await p.$('#p-cast input[type=text], #p-cast input:not([type])'); await move(await at(name), 5);
  for (const v of ['L', 'Lu', 'Lun', 'Luna']) { await p.evaluate(v => { const i = document.querySelector('#p-cast input[type=text], #p-cast input:not([type])'); i.value = v; for (const e of ['input', 'change']) i.dispatchEvent(new Event(e, { bubbles: true })); }, v); await new Promise(r => setTimeout(r, 250)); await pause(); await seek(0); await hold(2); }
  const done = [];
  for (const [label, max] of [['skip', 2.6], ['turn to camera', 1.4], ['jump', 2.2]]) {
    const btn = await p.evaluateHandle(l => [...document.querySelectorAll('#actions button')].find(x => x.textContent.trim() === l), label);
    if (!btn.asElement()) throw new Error('no button ' + label);
    await move(await at(btn)); const before = await dur();
    await btn.evaluate(e => { e.style.outline = '3px solid #c2410c'; e.style.outlineOffset = '2px'; }); await hold(2);
    await btn.evaluate(e => { e.style.outline = ''; e.click(); }); await settle();
    const d = await dur(), from = done.length ? Math.max(0, before - 0.4) : 0, to = Math.min(d, from + max);
    for (let t = from; t <= to; t += 1 / FPS) { await seek(t / d); await shot(); }
    done.push([label, before, d]);
  }
  await hold(8); await b.close();
  const out = path.join(root, 'docs/img/playground-' + scheme + '.webp');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'), '-vf', 'scale=960:-2:flags=lanczos', '-loop', '0', '-q:v', '68', '-compression_level', '6', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(JSON.stringify({ scheme, frames: n, done, bytes: fs.statSync(out).size }));
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
