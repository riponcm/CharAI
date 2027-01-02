// Proves that the old pictures of the cartoon style did not change: draws the same scenes with two engines and compares every pixel.
// Usage: node tools/cartoon-same.cjs <other engine folder> [part, for example 2/4]      needs Chrome or Edge; prints the number of pictures and every difference
const { repo } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), ROOT = path.resolve(__dirname, '..'), { launch } = require('./render.cjs');
const norm = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
// every script of the examples, the guide and the tests, with the moments to draw
function scenes(C, root = ROOT) {
  const S = [], add = (s, ...t) => S.push([s, t]), line = (l, head = 'actor A = cartoon juno at 0', d = 9) => `film "t" ${d}s\n${head}\n${l}`;
  for (const f of ['src/cartoon/example.char', 'docs/CARTOON.md']) { const t = norm(repo(f)), s = f.endsWith('.md') ? /```\n(film [\s\S]*?)```/.exec(t)[1] : t; add(s, ...Array.from({ length: 24 }, (_, i) => .2 + i * .5)); }
  for (const n of Object.keys(C.people())) { add(`film "t" 6s\nactor A = cartoon ${n} at 0 facing left\n0 A: walk(to=300)\n4 A: wave()`, 0, .3, .8, 1.5, 4.6, 5.8); add(`film "t" 6s\nactor A = cartoon ${n} at -400\n0 A: run(to=600, mood=flee)\n3 A: say("Hello you"), explain()\n5 A: sit()`, .2, .9, 1.7, 3.5, 5.8); }
  for (const n of C.animals()) add(`film "t" 4s\nactor A = cartoon ${n} at 0\n0 A: walk(to=300)\n3 A: sleep()`, .2, 1, 3.8);
  for (const p of C.places()) for (const l of ['day', 'evening', 'night']) add(`film "t" 2s\nplace ${p} ${l}\nactor A = cartoon juno at 0\nactor B = cartoon cow at 500`, 1);
  for (const who of ['balram', 'radha', 'asura2']) for (const a of C.actions()) add(line(`0 A: ${a}(${{ walk: 'to=300', run: 'to=300', turn: 'to=left', face: 'sad', say: '"Hi"' }[a] || ''})`, `actor A = cartoon ${who} at 0`, 2), .2, 1);
  for (const v of C.faces()) add(line(`0 A: face(${v})`, 'actor A = cartoon ganesha at 0', 2), 1);
  for (const w of C.walks()) add(line(`0 A: walk(to=300, mood=${w})`, 'actor A = cartoon radha at 0', 5), .2, 1.4);
  for (const w of C.runs()) add(line(`0 A: run(to=900, mood=${w})`, 'actor A = cartoon indra at -900', 5), .3, .8, 1.3);
  for (const i of C.things()) add(line(`0 A: hold(item=${i})`, 'actor A = cartoon kartikeya at 0 facing left', 2), 1);
  for (const h of ['right', 'left', 'both']) for (const a of ['guard', 'windup', 'strike', 'block', 'raise']) add(line(`0 A: ${a}(item=sword, hand=${h})`, 'actor A = cartoon asuraking at 0', 2), 1);
  return S; }
module.exports = { scenes };
if (require.main === module) (async () => {
  const other = process.argv[2], [k, n] = (process.argv[3] || '1/1').split('/').map(Number); if (!other) { console.error('node tools/cartoon-same.cjs <other engine folder> [1/4]'); process.exit(1); }
  const B = require('./cartoon-build.cjs'), C = B.load(norm(path.join(path.resolve(other), 'dist/char-cartoon.js'))), list = scenes(C, path.resolve(other)).filter((_, i) => i % n === k - 1), b = await launch();
  const first = require('./cartoon-marks.cjs').firstBody, draw = async dir => { const p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.setContent('<canvas id="c"></canvas>'); await p.evaluate(() => { const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return f.call(this, k, { ...o, willReadFrequently: true }); }; });   // drawn by the processor: a graphics card is not exact to the last bit
    await p.addScriptTag({ path: path.join(path.resolve(dir), 'dist/char-cartoon.js') }); const out = [];
    for (const [s0, ts] of list) { const s = dir === ROOT ? first(s0) : s0; const r = await p.evaluate(async (s, ts) => { const c = document.getElementById('c'), F = CharCartoon.film(s, { width: 960, height: 540 }), o = [F.problems.join() + F.notes.join()]; for (const t of ts) { F.draw(c, t); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, w = new Uint32Array(d.buffer); let h = 1, k = 7; for (const v of w) { h = Math.imul(h ^ v, 16777619) >>> 0; k = (Math.imul(k, 31) + v) >>> 0; } o.push(h + '.' + k); } return o; }, s, ts).catch(e => ['error ' + e.message]); while (r.length < ts.length + 1) r.push(r[0]); out.push(...r); } await p.close(); return out; };
  const B2 = await draw(ROOT), A = await draw(other); await b.close(); let bad = 0, i = 0; for (const [s, ts] of list) for (const t of ['text', ...ts]) { if (A[i] !== B2[i] || /^error/.test(A[i])) { bad++; console.log(`different at ${t}:\n${s}\n`); } i++; }
  console.log(`${list.reduce((a, [, t]) => a + t.length, 0)} pictures of ${list.length} scenes, ${bad} different`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
