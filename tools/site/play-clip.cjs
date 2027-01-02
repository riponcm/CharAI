// The moving picture of the playground for the readme: docs/img/readme/playground-light.webp and -dark.webp.
// Usage: node tools/site/play-clip.cjs <folder for the frames> light|dark     (ffmpeg must be on PATH)
// It uses the real page with its clock in our hand, so every frame is exact, and draws the mouse on top.
const { repo } = require('../paths.cjs');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), { launch } = require('../render.cjs'), [,, dir, mode = 'light'] = process.argv, FPS = 10, W = 1280, H = 900, TOP = 178;
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', svg: 'image/svg+xml' };
(async () => {
  const server = http.createServer((q, r) => { let f = repo(decodeURIComponent(q.url.split(/[?#]/)[0])); if (/[\\/]$/.test(f)) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await launch(), p = await b.newPage(); fs.mkdirSync(dir, { recursive: true });
  await p.setViewport({ width: W, height: H }); await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: mode }]);
  await p.evaluateOnNewDocument(() => {
    let now = 0, q = [], id = 0; performance.now = () => now; window.requestAnimationFrame = f => { q.push(f); return ++id; };
    window.step = ms => { const end = now + ms; while (now < end - 1e-6) { now = Math.min(end, now + 40); const l = q; q = []; l.forEach(f => f(now)); } };
  });
  await p.goto(`http://127.0.0.1:${server.address().port}/playground/`);
  for (let i = 0; i < 300 && await p.evaluate(() => { step(1); return !!document.querySelector('#poster'); }); i++) await new Promise(r => setTimeout(r, 50));
  await p.addStyleTag({ content: '*{transition:none!important;scroll-behavior:auto!important}.s-head,header{position:static!important}#mouse{position:fixed;left:0;top:0;width:30px;height:30px;z-index:99;pointer-events:none}#ring{position:fixed;width:44px;height:44px;margin:-22px;border-radius:50%;border:4px solid #c2410c;z-index:98;pointer-events:none;opacity:0}' });
  await p.evaluate(top => { scrollTo(0, top); document.body.insertAdjacentHTML('beforeend', '<div id="ring"></div><svg id="mouse" viewBox="0 0 24 24"><path d="M4 2l15 12-7 1 4 7-3 1.500-4-7-5 5z" fill="#111" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/></svg>'); }, TOP);
  let n = 0, m = [900, 700], ring = 0, at = [0, 0];
  const shot = async () => {
    await p.evaluate(([x, y], [rx, ry], r, ms) => { step(ms); const c = document.querySelector('#mouse'), o = document.querySelector('#ring'); c.style.transform = `translate(${x - 5}px,${y - 3}px)`; o.style.left = rx + 'px'; o.style.top = ry + 'px'; o.style.opacity = r; o.style.transform = `scale(${1.6 - r * .8})`; }, m, at, ring, 1000 / FPS);
    await p.screenshot({ path: path.join(dir, `f${String(n++).padStart(4, '0')}.png`) }); ring = Math.max(0, ring - .25);
  };
  const play = async s => { for (let i = 0; i < Math.round(s * FPS); i++) await shot(); };
  const go = async (x, y) => { const a = m, k = 6; for (let i = 1; i <= k; i++) { const e = i / k, s = e * e * (3 - 2 * e); m = [a[0] + (x - a[0]) * s, a[1] + (y - a[1]) * s]; await shot(); } };
  const spot = (sel, i = 0) => p.evaluate((sel, i) => { const r = [...document.querySelectorAll(sel)][i].getBoundingClientRect(); return [r.x + r.width * .5, r.y + r.height * .55]; }, sel, i);
  const click = async (sel, i = 0) => { const s = await spot(sel, i); if (s[1] > H - 10) throw Error(`${sel} ${i} is below the picture: ${s}`); await go(...s); at = s; ring = 1; await p.evaluate((sel, i) => [...document.querySelectorAll(sel)][i].click(), sel, i); };
  const nth = (sel, text) => p.evaluate((sel, text) => [...document.querySelectorAll(sel)].findIndex(x => x.textContent.trim() === text), sel, text);
  const press = async (sel, text) => { const i = await nth(sel, text); if (i < 0) throw Error(`no button "${text}"`); await click(sel, i); };
  // a list of the page: the mouse goes there, the new value appears and the page answers
  const choose = async (sel, v) => { const s = await spot(sel); await go(...s); at = s; ring = 1; await shot(); await shot(); await p.evaluate((sel, v) => { const e = document.querySelector(sel); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, sel, v); };
  const write = async (from, steps) => { const s = await p.evaluate(from => { const f = document.querySelector('#file'), r = f.getBoundingClientRect(), L = f.value.split('\n'), i = L.findIndex(l => l.includes(from)); return [r.x + 52 + (L[i].indexOf(from) + from.length) * 7.57, r.y + 14 + (i + .6) * 21.3]; }, from); await go(...s); at = s; ring = 1; let now = from; for (const t of steps) { await p.evaluate((now, t, last) => { const f = document.querySelector('#file'); f.value = f.value.replace(now, t); if (last) f.dispatchEvent(new Event('input', { bubbles: true })); }, now, t, t === steps.at(-1)); now = t; await shot(); } await new Promise(r => setTimeout(r, 900)); };
  // Explore: another person, a feeling, the bones, another action, one word of the script. Then a whole story
  await p.evaluate(() => step(700)); await play(1.5);
  { const s = await spot('#kfaces'); await go(...s); const top = await p.evaluate(() => { const u = document.querySelector('#kfaces'), b = u.querySelector('[data-n=leo]'); return [u.scrollTop, b.offsetTop - u.offsetTop - 60]; }); for (let i = 1; i <= 6; i++) { const e = i / 6; await p.evaluate(y => document.querySelector('#kfaces').scrollTop = y, top[0] + (top[1] - top[0]) * e * e * (3 - 2 * e)); await shot(); } }
  await click('#kfaces [data-n=leo]'); await play(1.5);
  await choose('#k-emo', 'afraid'); await play(.7);
  await click('#bones'); await play(1.9); await click('#bones');
  await choose('#k-act', 'dance()'); await choose('#k-emo', 'excited'); await play(1.6);
  await write('place beach evening', ['place beach eveni', 'place beach eve', 'place beach ', 'place beach ni', 'place beach night']); await play(1.5);
  await press('#modes button', 'Stories'); await play(.5);
  await press('#stories button', 'The Chase'); await play(4.5);
  console.log(n + ' frames', await p.evaluate(() => document.querySelector('#msg').textContent)); await b.close(); server.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'), '-vf', 'scale=1000:-2:flags=lanczos', '-c:v', 'libwebp_anim', '-q:v', '68', '-compression_level', '5', '-loop', '0', repo(`docs/img/readme/playground-${mode}.webp`)]);
  console.log((fs.statSync(repo(`docs/img/readme/playground-${mode}.webp`)).size / 1e6).toFixed(2) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
