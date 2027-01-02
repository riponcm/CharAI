// Painted people (src/painted/, dist/char-painted.js): the files, the checker, the joints, and that everybody can be painted.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..'), B = require('../tools/painted-build.cjs');
// a canvas that accepts everything: enough to run the whole painter without a browser
let strokes = 0;
const num = (k, a) => { for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) assert.fail(k + ' got ' + v); };
const RET = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), getImageData: () => ({ data: new Uint8ClampedArray(4) }), measureText: () => ({ width: 10 }) }, FN = {};
const fn = k => FN[k] || (FN[k] = RET[k] || (/^create/.test(k) ? () => ({ addColorStop() {} }) : (...a) => { if (k === 'fill' || k === 'stroke') strokes++; num(k, a); }));
const ctx = c => new Proxy({ canvas: c }, { get: (o, k) => k in o ? o[k] : fn(k), set: (o, k, v) => (o[k] = v, true) });
const canvas = () => { const c = { width: 300, height: 300 }; const x = ctx(c); c.getContext = () => x; return c; };
globalThis.document = globalThis.document || { createElement: canvas };
globalThis.Path2D = globalThis.Path2D || class { moveTo(...a) { num('a path', a); } lineTo(...a) { this.moveTo(...a); } bezierCurveTo(...a) { this.moveTo(...a); } quadraticCurveTo(...a) { this.moveTo(...a); } arc() {} ellipse() {} rect() {} closePath() {} addPath() {} };
const before = globalThis.CharActions, P = require('../dist/char-painted.js'), names = Object.keys(P.people());
const solo = (n, lines, o) => P.film(`film "t" 9s\nactor A = painted ${n} at 0\n${lines}`, { width: 640, height: 360, ...o });
const norm = s => s.replace(/\r\n/g, '\n'), len = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

test('painted: dist/char-painted.js is up to date', () => assert.ok(norm(fs.readFileSync(repo('dist/char-painted.js'), 'utf8')) === norm(B.bundle()), 'run node tools/painted-build.cjs'));

test('painted: sixteen people, each with a clean file and a description', () => {
  assert.strictEqual(names.length, 16);
  for (const w of B.people()) { assert.deepStrictEqual(P.check(w), [], w.name); assert.ok(w.note && w.note.length > 12, w.name + ' needs a note'); }
});

test('painted: the checker names each mistake and the allowed words', () => {
  const w = P.people().tilda, bad = f => { const o = JSON.parse(JSON.stringify(w)); f(o); return P.check(o).join('\n'); };
  assert.match(bad(o => o.hair.style = 'mohawk'), /tilda\.hair\.style.*must be one of:.*braid/);
  assert.match(bad(o => o.skin = 'pink'), /tilda\.skin/); assert.match(bad(o => o.body.height = 9), /tilda\.body\.height/);
  assert.match(bad(o => delete o.wear.shoes), /shoes is missing/); assert.match(bad(o => o.wear.wings = '#ffffff'), /wings/);
  assert.ok(P.check(null).length && P.check([]).length && P.check({ name: 'x' }).length);
});

test('painted: scripts get clear messages with the right line', () => {
  assert.match(P.film('film "t" 2s\nactor A = painted nobody at 0').problems[0], /line 2.*no painted person "nobody".*tilda/);
  assert.match(P.film('film "t" 2s\nactor A = skin mia at 0').problems[0], /line 2.*no painted person/);
  assert.match(solo('kofi', '1 A: wavve()').problems[0], /^line 3: A has no action 'wavve'/);
  assert.ok(P.film('film "t" 2s').problems.length && P.film('').problems.length);
});

test('painted: one person can play two parts, and a page keeps its own actions', () => {
  const f = P.film('film "t" 3s\nactor A = painted leo at 0\nactor B = painted leo at 400 facing left\n1 A: nod()'); assert.deepStrictEqual(f.problems, []); assert.strictEqual(f.people.length, 2);
  assert.strictEqual(globalThis.CharActions, before);
  const mine = { ...P.people().leo, name: 'nia' }, g = P.film('film "t" 2s\nactor A = painted nia at 0', { people: { nia: mine } }); assert.deepStrictEqual(g.problems, []); assert.ok(!P.people().nia, 'a film does not add people to the list');
});

test('painted: everybody stands upright with nearly straight knees', () => {
  for (const n of names) { const f = solo(n, ''), j = f.joints('A', 3), D = 180 / Math.PI;
    j.legs.forEach(l => { const u = l.hip.map((v, i) => v - l.knee[i]), d = l.ankle.map((v, i) => v - l.knee[i]), a = 180 - Math.acos(u.reduce((s, v, i) => s + v * d[i], 0) / Math.hypot(...u) / Math.hypot(...d)) * D; assert.ok(a < 22, `${n}: knee bends ${a.toFixed(0)} degrees`); });
    const ank = (j.legs[0].ankle[0] + j.legs[1].ankle[0]) / 2; assert.ok(Math.abs(j.head[0] - ank) < .1 * j.size.height, `${n}: the head is ${(j.head[0] - ank).toFixed(2)} m in front of the ankles`); }
});

test('painted: hands and feet move without jumps, and planted feet stay', () => {
  for (const n of ['tilda', 'bram', 'pip', 'oda']) { const f = solo(n, '0 A: turn(to=threequarter)\n1.5 A: wave()\n4.5 A: say("Good morning to all of you.")\n7 A: turn(to=side)'); assert.deepStrictEqual(f.problems, []); let a = f.joints('A', 0);
    for (let t = 1 / 60; t < 9; t += 1 / 60) { const b = f.joints('A', t); b.arms.forEach((o, i) => assert.ok(len(o.wrist, a.arms[i].wrist) < .085, `${n}: a hand jumps ${(len(o.wrist, a.arms[i].wrist) * 100).toFixed(1)} cm at ${t.toFixed(2)} s`)); assert.ok(len(b.head, a.head) < .03, `${n}: the head jumps at ${t.toFixed(2)} s`); if (t > 1.6 && t < 6.9) b.legs.forEach((l, i) => assert.ok(len(l.ankle, a.legs[i].ankle) < .012, `${n}: a foot slides at ${t.toFixed(2)} s`)); a = b; } }
});

test('painted: everybody can be painted from all three views, walking and sitting', () => {
  for (const n of names) for (const [lines, t] of [['', 1], ['0 A: turn(to=threequarter)\n1.5 A: wave()', 2.7], ['0 A: turn(to=front), face(happy)', 2], ['0 A: walk(to=900)', 1.3], ['0 A: turn(to=threequarter)\n1.5 A: sit(on=130)', 4]]) { const f = solo(n, lines, { background: 'none' }); assert.deepStrictEqual(f.problems, [], n); strokes = 0; f.draw(canvas(), t); assert.ok(strokes > 100, `${n}: only ${strokes} strokes`); }
});

test('painted: everybody can be painted from behind, standing, walking, running, waving and sitting', () => {
  for (const n of names) for (const [lines, t] of [['0 A: turn(to=back)', 2], ['0 A: turn(to=backquarter)', 2], ['0 A: turn(to=back)', .6], ['0 A: turn(to=back)\n1.5 A: wave()', 2.7], ['0 A: turn(to=back)\n1.5 A: walk(view=back, far=2)', 2.6], ['0 A: walk(to=600, view=backquarter)', 1.5], ['0 A: walk(view=back, far=3)\n+0 A: walk(view=front, far=3)', 7], ['0 A: turn(to=back)\n1.5 A: run(view=back, far=6)', 2.4], ['0 A: turn(to=back)\n1.5 A: sit(on=130)', 4]]) { const f = solo(n, lines, { background: 'none' }); assert.deepStrictEqual(f.problems, [], n); strokes = 0; f.draw(canvas(), t); assert.ok(strokes > 90, `${n}: only ${strokes} strokes`); }
});

test('painted: turn(to=back) holds the back, turns round again, and turn() alone still faces the other way', () => {
  const f = solo('tilda', '0 A: turn(to=back)\n3 A: turn(to=backquarter)\n5 A: turn(to=front)'); assert.deepStrictEqual(f.problems, []); const at = t => Math.round(f.joints('A', t).turn);
  assert.deepStrictEqual([at(2), at(2.9), at(4.8), at(7)], [-90, -90, -50, 90]);
  const g = solo('tilda', '0 A: turn()'); assert.strictEqual(Math.round(g.joints('A', 2).turn), 10); assert.deepStrictEqual(g.problems, []);
  assert.strictEqual(Math.round(solo('tilda', '0 A: turn(to=back)\n2 A: walk(to=600)').joints('A', 4).turn), 10, 'a normal walk shows the side again');
  assert.match(solo('tilda', '0 A: walk(to=600, view=behind)').problems[0], /view=behind is not valid.*Use back/); assert.match(solo('tilda', '0 A: turn(to=behind)').problems[0], /to=behind is not a direction/);
});

test('painted: somebody who walks away gets smaller on the spot, at a walking pace, and their feet do not slide', () => {
  for (const n of ['raj', 'pip', 'oda', 'rosa']) { const f = solo(n, '0 A: turn(to=back)\n1.5 A: turn(to=front)\n3 A: turn(to=back)\n4.5 A: walk(view=back, far=2)'); assert.deepStrictEqual(f.problems, []); const far = j => 8 / j.scale - 8; let a = f.joints('A', 0), fast = 0;
    for (let t = 1 / 60; t < 9; t += 1 / 60) { const b = f.joints('A', t); b.arms.forEach((o, i) => assert.ok(len(o.wrist, a.arms[i].wrist) < .085, `${n}: a hand jumps at ${t.toFixed(2)} s`)); assert.ok(len(b.head, a.head) < .03, `${n}: the head jumps at ${t.toFixed(2)} s`); fast = Math.max(fast, (far(b) - far(a)) * 60);
      b.legs.forEach((l, i) => { const p = a.legs[i]; assert.ok(len(l.knee, p.knee) < .075, `${n}: a knee jumps at ${t.toFixed(2)} s`); if (t > 4.6 && l.ankle[1] < .1 && Math.abs(l.ankle[1] - p.ankle[1]) < .0008) assert.ok(Math.abs(far(b) + l.ankle[0] - far(a) - p.ankle[0]) < .004, `${n}: a foot slides at ${t.toFixed(2)} s`); }); a = b; }
    assert.ok(Math.abs(a.scale - .8) < .01, `${n}: two metres away is a fifth smaller, not ${a.scale.toFixed(2)}`); assert.ok(a.rise < -.2 && Math.abs(a.x) < .01, n + ' walks away, not across'); assert.ok(fast > .7 && fast < 1.6, `${n}: ${fast.toFixed(2)} m/s`); }
});

test('painted: the page shows everybody, and each of its actions runs', () => {
  const html = fs.readFileSync(repo('painted/index.html'), 'utf8'), un = s => s.replace(/&quot;/g, '"');
  assert.deepStrictEqual([...html.matchAll(/data-n="(\w+)"/g)].map(m => m[1]).sort(), names.slice().sort());
  const acts = [...html.matchAll(/data-a="([^"]*)"/g)].map(m => un(m[1])).filter(Boolean); assert.ok(acts.length > 14);
  for (const a of acts) assert.deepStrictEqual(solo('raj', `0 A: turn(to=threequarter)\n2 A: ${a}`).problems, [], a);
  for (const m of [...html.matchAll(/<option value="(\w+)"/g)].map(m => m[1]).filter(v => !/^(hang|strap|belt|hip|clasp)$/.test(v))) assert.deepStrictEqual(solo('raj', `0 A: face(${m})`).problems, [], m);
  for (const f of ['portraits.webp', 'lineup.webp', 'lineup.jpg', 'painted-people.webp']) assert.ok(fs.existsSync(repo('painted', f)), f);
});

test('painted: the guide names real people and working actions, and the command line works', () => {
  const g = norm(fs.readFileSync(repo('docs/other-styles/PAINTED.md'), 'utf8')), ex = JSON.parse(g.match(/```json\n([\s\S]*?)```/)[1]); assert.deepStrictEqual(P.check(ex), []);
  for (const n of names) assert.ok(g.includes('`' + n + '`'), n + ' is not in docs/other-styles/PAINTED.md');
  const line = g.split('\n').find(l => /^These actions were looked at/.test(l)).split('Others run')[0]; for (const [, a] of line.matchAll(/`(\w+)`/g)) if (!/^(walk|run|turn|say|face)$/.test(a)) assert.deepStrictEqual(solo('kofi', `0 A: ${a}()`).problems, [], a);
  for (const [, s] of g.matchAll(/```\n(film "[\s\S]*?)```/g)) assert.deepStrictEqual(P.film(s).problems, []);
  assert.deepStrictEqual(P.film(fs.readFileSync(repo('src/painted/example.char'), 'utf8')).problems, []);
  assert.match(execFileSync(process.execPath, ['tools/painted.cjs', 'check', 'characters/painted/raj.json'], { cwd: root, encoding: 'utf8' }), /raj\.json: ok/);
});

test('painted: walking away and coming back, the hands swing against the legs and the weight goes over the standing foot', () => {
  for (const n of ['raj', 'tilda']) for (const view of ['back', 'front']) { const f = solo(n, `0.3 A: walk(view=${view}, far=4)`); let opp = 0, seen = 0, high = 0; const z = [];
    for (let t = 1.1; t < 2.9; t += 1 / 30) { const j = f.joints('A', t), step = j.legs[0].ankle[0] - j.legs[1].ankle[0], d = j.arms[0].wrist[0] - j.arms[1].wrist[0]; z.push((j.legs[0].hip[2] + j.legs[1].hip[2]) / 2); if (Math.abs(step) > .3) { seen++; if (step * d < 0) opp++; high = Math.max(high, Math.sign(d) * (j.arms[0].wrist[1] - j.arms[1].wrist[1])); } }
    assert.ok(seen > 5 && opp === seen, `${n} ${view}: ${opp} of ${seen}`); assert.ok(high > .06, `${n} ${view}: the hand in front is higher (${high.toFixed(3)})`); assert.ok(Math.max(...z) > .008 && Math.min(...z) < -.008 && Math.max(...z.map(Math.abs)) < .05, `${n} ${view}: weight ${Math.min(...z).toFixed(3)} ${Math.max(...z).toFixed(3)}`); }
});
