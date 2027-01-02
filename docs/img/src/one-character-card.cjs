// The "One character. Every scene." card: every scene that Mia is in, playing at once (docs/img/one-character-light.webp and -dark).
// Usage (from the engine folder): node docs/img/src/one-character-card.cjs        needs the clips in website/media/scenes and ffmpeg
const fs = require('node:fs'), path = require('node:path'), { spawn } = require('node:child_process');
const { launch } = require('../../../tools/render.cjs');
const ROOT = path.join(__dirname, '..', '..', '..'), IMG = path.join(ROOT, 'docs', 'img'), TMP = path.join(require('node:os').tmpdir(), 'charai-gfx');
fs.mkdirSync(TMP, { recursive: true });
const FONT = 'system-ui,"Segoe UI",Helvetica,Arial,sans-serif', MONO = 'Consolas,"SF Mono",Menlo,monospace';
const T = {
  light: { panel: '#f7f4ee', card: '#fdfbf7', ink: '#1f1b16', sec: '#5e554a', mute: '#7b7266', hair: 'rgba(31,27,22,.12)', accent: '#c2410c' },
  dark: { panel: '#161513', card: '#1c1a18', ink: '#efe9de', sec: '#aaa398', mute: '#8a847a', hair: 'rgba(239,233,222,.12)', accent: '#f08a4b' },
};
const WHO = 'mia', SEC = 5, FPS = 15, W = 1280, H = 548, PW = 224, PH = 126, X0 = 64, Y0 = 186, GX = 232, GY = 164;
const ORDER = ['mia-hello', 'mia-skip', 'wild-dog-child', 'carry-mia', 'pair-kneel', 'mia-shy', 'mia-fall', 'pair-comfort', 'listen-three', 'mia-tantrum'];
const all = fs.readdirSync(path.join(ROOT, 'stories/scenes')).filter(f => f.endsWith('.char') && new RegExp(`skin ${WHO}\\b`).test(fs.readFileSync(path.join(ROOT, 'stories/scenes', f), 'utf8'))).map(f => f.slice(0, -5));
if (all.sort().join() !== [...ORDER].sort().join()) throw Error('the scenes with ' + WHO + ' changed: ' + all);
const size = f => Buffer.byteLength(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n')), skin = size(`characters/modern/${WHO}.js`), scenes = ORDER.map(n => size(`stories/scenes/${n}.char`));
const total = skin + scenes.reduce((a, b) => a + b, 0), secs = ORDER.reduce((a, n) => a + parseFloat(fs.readFileSync(path.join(ROOT, 'stories/scenes', n + '.char'), 'utf8').match(/^film ".*?" ([\d.]+)s/m)[1]), 0);
const at = i => [X0 + (i % 5) * GX, Y0 + Math.floor(i / 5) * GY];
function front(c) {   // the whole card as one picture with ten windows cut out; the clips show through
  const win = ORDER.map((_, i) => { const [x, y] = at(i), r = 10; return `M${x + r} ${y}h${PW - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${PH - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(PW - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(PH - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`; }).join('');
  const kb = n => (n / 1024).toFixed(1) + ' KB';
  return `<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:transparent}text{font-family:${FONT}}.m{font-family:${MONO}}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<path fill-rule="evenodd" fill="${c.panel}" d="M20 0H${W - 20}a20 20 0 0 1 20 20V${H - 20}a20 20 0 0 1 -20 20H20a20 20 0 0 1 -20 -20V20a20 20 0 0 1 20 -20z${win}"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="${c.hair}"/>
<rect x="64" y="36" width="40" height="4" rx="2" fill="${c.accent}"/>
<text x="62" y="98" font-size="50" font-weight="500" letter-spacing="-1" fill="${c.ink}">One character. Every scene.</text>
<text x="64" y="138" font-size="21" fill="${c.sec}">Mia is one file of ${skin} bytes. These ten scenes add about ${Math.round(scenes.reduce((a, b) => a + b, 0) / 10 / 10) * 10} bytes of script each.</text>
<g transform="translate(948 48)"><rect width="268" height="76" rx="12" fill="${c.card}" stroke="${c.hair}"/><text class="m" x="18" y="32" font-size="16" fill="${c.ink}">skins/${WHO}.js</text><text x="18" y="57" font-size="15" fill="${c.sec}">+ 10 scenes, ${Math.round(secs)} s = ${kb(total)} of text</text></g>
${ORDER.map((n, i) => { const [x, y] = at(i); return `<rect x="${x + .5}" y="${y + .5}" width="${PW - 1}" height="${PH - 1}" rx="9.5" fill="none" stroke="${c.hair}"/><text class="m" x="${x + 2}" y="${y + PH + 20}" font-size="13.5" fill="${c.mute}">${n}</text><text x="${x + PW - 2}" y="${y + PH + 20}" text-anchor="end" font-size="13.5" fill="${c.mute}">${scenes[i]} B</text>`; }).join('')}
</svg>`;
}
(async () => {
  const b = await launch(), png = {};
  for (const th of ['light', 'dark']) { const p = await b.newPage(); await p.setViewport({ width: W, height: H }); await p.setContent(front(T[th])); png[th] = path.join(TMP, `one-${th}.png`); await p.screenshot({ path: png[th], omitBackground: true }); }
  await b.close();
  await Promise.all(['light', 'dark'].map(th => new Promise((ok, no) => {
    const out = path.join(IMG, `one-character-${th}.webp`), args = ['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=${T[th].panel.replace('#', '0x')}:s=${W}x${H}:r=${FPS}:d=${SEC}`];
    for (const n of ORDER) args.push('-i', path.join(ROOT, 'website/media', 'stories/scenes', n + '.mp4'));
    args.push('-loop', '1', '-t', String(SEC), '-r', String(FPS), '-i', png[th]);
    let f = '', last = '0:v';
    ORDER.forEach((n, i) => { const [x, y] = at(i); f += `[${i + 1}:v]fps=${FPS},scale=${PW}:${PH}:flags=lanczos,tpad=stop_mode=clone:stop_duration=${SEC},trim=0:${SEC}[v${i}];[${last}][v${i}]overlay=${x}:${y}[o${i}];`; last = 'o' + i; });
    // the front picture brings the rounded corners: outside them the card is transparent
    f += `[${ORDER.length + 1}:v]format=rgba,split[fa][fb];[${last}][fa]overlay=0:0,format=rgba[c];color=black:s=${W}x${H}:r=${FPS}:d=${SEC},format=gray,geq=lum='255*(1-gt(hypot(max(20-X\\,max(X-${W - 21}\\,0))\\,max(20-Y\\,max(Y-${H - 21}\\,0)))\\,20))'[m];[fb]nullsink;[c][m]alphamerge[out]`;
    args.push('-filter_complex', f, '-map', '[out]', '-t', String(SEC), '-c:v', 'libwebp_anim', '-q:v', '50', '-compression_level', '6', '-loop', '0', out);
    const r = spawn('ffmpeg', args, { stdio: ['ignore', 'inherit', 'inherit'] }); r.on('close', k => k ? no(Error('ffmpeg ' + k)) : (console.log(path.basename(out), (fs.statSync(out).size / 1024).toFixed(0) + ' KB', 'text total', total, 'stories/scenes', scenes.join(' '), 'seconds', secs), ok()));
  })));
})().catch(e => { console.error(e.message); process.exit(1); });
