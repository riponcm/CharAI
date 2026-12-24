// Makes the website's still pictures in site/img/ (run only when the art changes):
//   the two transparent cast rows from site/src/*.char, the demo and film posters, the app icon.
// Usage: node tools/site/pictures.cjs [cast] [posters]      Needs Chrome or Edge, and ffmpeg.
const { execFileSync: run } = require('node:child_process'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const root = path.join(__dirname, '..', '..'), out = path.join(root, 'site', 'img'), want = process.argv.slice(2), on = k => !want.length || want.includes(k);
const ff = (...a) => run('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
if (on('cast')) for (const n of ['people', 'animals']) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'charai-'));
  run(process.execPath, [path.join(root, 'tools/export.cjs'), path.join(root, `site/src/${n}.char`), tmp, '--format=png', '--fps=10', '--w=2880', '--h=1620', '--from=1', '--to=1.1'], { stdio: 'ignore', cwd: root });
  const png = path.join(tmp, fs.readdirSync(tmp).filter(f => f.endsWith('.png'))[0]);
  // crop to the drawing; the bottom edge is the ground line (y 500 of 720 = 1125 of 1620)
  const log = require('node:child_process').spawnSync('ffmpeg', ['-i', png, '-vf', 'alphaextract,cropdetect=limit=8:round=2:reset=0:skip=0', '-frames:v', '1', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const [w0, , x0, y0] = log.match(/crop=(\d+):(\d+):(\d+):(\d+)/).slice(1).map(Number), y = Math.max(0, y0 - 40), x = Math.max(0, x0 - 14), w = Math.min(2880 - x, w0 + x0 - x + 14);
  ff('-i', png, '-vf', `crop=${w}:${1129 - y}:${x}:${y},scale=2400:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '82', path.join(out, `cast-${n}.webp`));
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (on('posters')) {
  const { DEMO } = require('./demo.cjs');
  for (const d of DEMO) ff('-ss', String(d.at), '-i', path.join(root, `media/scenes/${d.slug}.mp4`), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', path.join(out, `demo-${d.slug}.webp`));
  // the film posters, from watch/films.json (posterAt)
  const watch = require('./watch.cjs');
  for (const f of watch.films()) watch.poster(f);
}
console.log('pictures done');
