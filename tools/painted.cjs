// Painted people from the command line.
// Usage: node tools/painted.cjs check <person.json ...>                      names every mistake (no browser needed)
//        node tools/painted.cjs look <out.png> <person | person.json> ...    one row per person: three views, a wave, two steps, the face
//                                                                             (--back: the same people from behind)
//        node tools/painted.cjs shot <out.png> <film.char> <seconds>         one moment of a film
//        node tools/painted.cjs render <film.char> <out.mp4>                 the whole film (ffmpeg must be on PATH)
// Options: --people=<folder of person .json files> --fps=30 --size=1920x1080 --background=hills|paper|none|#rrggbb --from=0 --to=<end>
//          --blur (motion blur of a film camera, render only; --blur=90 for a shorter shutter) --pages=3 (browser pages at work with --blur)
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), { spawn } = require('node:child_process'), ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || '1']; })), [cmd, ...rest] = args.filter(a => !a.startsWith('--'));
const readPerson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw Error(f + ' is not valid JSON: ' + e.message); } };
const stop = m => { console.error(m); process.exit(1); };
async function open(people) {
  const b = await require('./render.cjs').launch(), p = await b.newPage(); p.on('pageerror', e => console.error('page: ' + e.message));
  await p.setContent('<!doctype html><body style="margin:0"><canvas id="c"></canvas>'); for (const f of ['char.js', 'char-painted.js']) await p.addScriptTag({ path: repo('dist', f) });
  if (opt.blur) await p.evaluate(require('./blur.cjs').inPage); await p.evaluate(list => { for (const w of list) CharPainted.add(w); }, people); return { b, p };
}
const extra = () => opt.people ? fs.readdirSync(opt.people).filter(f => f.endsWith('.json')).map(f => readPerson(path.join(opt.people, f))) : [];
const size = () => { const [w, h] = (opt.size || '1920x1080').split('x').map(Number); return { width: w, height: h }; };
const LOOK = 'film "look" 16s\nactor P = painted NAME at 0\n0 P: face(happy)\n0.2 P: turn(to=threequarter)\n2.4 P: wave()\n5 P: turn(to=front)\n7 P: turn(to=side)\n8.4 P: walk(to=900)\n';
const BACK = 'film "look" 16s\nactor P = painted NAME at 0\n0 P: turn(to=back)\n2.4 P: wave()\n5 P: turn(to=backquarter)\n7 P: turn(to=back)\n8.4 P: walk(view=back, far=3)\n';
async function main() {
  if (cmd === 'check') {
    const { check } = require('../dist/char-painted.js'); let bad = 0; if (!rest.length) stop('which file? node tools/painted.cjs check my-person.json');
    for (const f of rest) { let m; try { m = check(readPerson(f)); } catch (e) { m = [e.message]; } if (m.length) { bad++; console.log(m.join('\n')); } else console.log(path.basename(f) + ': ok'); } if (bad) process.exit(1); return;
  }
  if (cmd === 'look') {
    const [out, ...who] = rest; if (!out || !who.length) stop('node tools/painted.cjs look <out.png> <person | person.json> ...');
    const own = who.filter(w => /\.json$/.test(w)).map(readPerson), names = who.map(w => /\.json$/.test(w) ? readPerson(w).name : w), { b, p } = await open([...extra(), ...own]);
    const url = await p.evaluate((names, script, times) => { const CW = 380, CH = 640, cols = 7, c = document.getElementById('c'); c.width = CW * cols; c.height = CH * names.length; const x = c.getContext('2d'), t = document.createElement('canvas'), errs = [];
      names.forEach((n, r) => { const f = CharPainted.film(script.replace('NAME', n), { width: CW, height: CH, background: 'paper', view: { zoom: 300, at: 0, ground: 600 } }); if (f.problems.length) errs.push(...f.problems);
        const J = f.joints('P', 1.6); times.forEach((at, i) => { const g = CharPainted.film(script.replace('NAME', n), { width: CW, height: CH, background: 'paper', view: { zoom: 300, at: (f.joints('P', at) || J).x * CharPainted.METRE, ground: 600 } }); g.draw(t, at); x.drawImage(t, i * CW, r * CH); });
        const h = J.head[1], g = CharPainted.film(script.replace('NAME', n), { width: CW, height: CH, background: 'paper', view: { zoom: 950, at: 0, ground: 320 + h * 950 } }); g.draw(t, 1.6); x.drawImage(t, 6 * CW, r * CH); x.fillStyle = '#4a2f35'; x.font = '22px sans-serif'; x.fillText(n, 14, r * CH + 30); });
      return { errs, png: c.toDataURL('image/png') }; }, names, opt.back ? BACK : LOOK, opt.back ? [0, 1.6, 6.6, 3.6, 9.6, 11.2] : [0, 1.6, 6.6, 3.6, 9.6, 9.95]);
    await b.close(); if (url.errs.length) stop(url.errs.join('\n')); fs.writeFileSync(out, Buffer.from(url.png.split(',')[1], 'base64')); console.log('wrote ' + out); return;
  }
  if (cmd === 'shot' || cmd === 'render') {
    const film = cmd === 'shot' ? rest[1] : rest[0], out = cmd === 'shot' ? rest[0] : rest[1]; if (!film || !out) stop('node tools/painted.cjs ' + (cmd === 'shot' ? 'shot <out.png> <film.char> <seconds>' : 'render <film.char> <out.mp4>'));
    const blur = require('./blur.cjs'), shut = cmd === 'render' && blur.angle(opt.blur) / 360 / +(opt.fps || 30), load = p => p.evaluate((txt, o) => { window.F = CharPainted.film(txt, o); return { d: F.duration, problems: F.problems, n: F.people.length }; }, fs.readFileSync(film, 'utf8'), { ...s, background: opt.background || 'hills' });
    const s = size(), { b, p } = await open(extra()), info = await load(p);
    for (const m of info.problems) console.error(m); if (!info.n) { await b.close(); process.exit(1); }
    const frame = async (t, type) => Buffer.from((await p.evaluate((t, type) => { const c = document.getElementById('c'); F.draw(c, t); return c.toDataURL(type, .95); }, t, type)).split(',')[1], 'base64');
    if (cmd === 'shot') { fs.writeFileSync(out, await frame(+rest[2] || 0, 'image/png')); await b.close(); console.log('wrote ' + out); return; }
    const fps = +(opt.fps || 30), a = +(opt.from || 0), z = Math.min(info.d, +(opt.to || info.d)), n = Math.max(1, Math.round((z - a) * fps)), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-', '-c:v', 'libx264', '-crf', opt.crf || '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => { ff.on('error', () => no(Error('ffmpeg was not found; install it and put it on PATH'))); ff.on('close', c => c ? no(Error('ffmpeg stopped with code ' + c)) : ok()); });
    const write = async f => { if (!ff.stdin.write(f)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done]); };
    done.catch(() => {}); if (!shut) for (let i = 0; i < n; i++) await write(await frame(a + i / fps, 'image/jpeg'));
    else { const more = await Promise.all(Array.from({ length: Math.max(0, +(opt.pages || 3) - 1) }, () => open(extra()))); for (const q of more) await load(q.p);   // a browser for each page, so they really work side by side
      console.log(await blur.run([p, ...more.map(q => q.p)], n, async (p, i) => { const r = await p.evaluate(async (t, len) => { const c = document.getElementById('c'), moments = await BLUR.onCanvas(F, c, t, len); return { moments, u: c.toDataURL('image/jpeg', .95) }; }, a + i / fps, shut); return { moments: r.moments, jpeg: Buffer.from(r.u.split(',')[1], 'base64') }; }, write)); await Promise.all(more.map(q => q.b.close())); }
    ff.stdin.end(); await done; await b.close(); console.log(`wrote ${out} (${n} frames)`); return;
  }
  stop(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 8).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
}
main().catch(e => stop(e.message));
