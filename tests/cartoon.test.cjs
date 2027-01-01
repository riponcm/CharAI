// The cartoon style (src-cartoon/, dist/char-cartoon.js): the files, the script reader, the walk, and that everybody can be drawn.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..'), B = require('../tools/cartoon-build.cjs'), { PEOPLE, ANIMALS } = require('../tools/site/cartoon-data.cjs');
// a canvas that accepts everything and refuses numbers that are not numbers
let strokes = 0;
const num = (k, a) => { for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) assert.fail(k + ' got ' + v); };
const RET = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, transformPoint: p => p, inverse() { return this; } }), getImageData: () => ({ data: new Uint8ClampedArray(4) }), measureText: () => ({ width: 10 }), isPointInPath: () => false }, FN = {};
const fn = k => FN[k] || (FN[k] = RET[k] || (/^create/.test(k) ? () => ({ addColorStop() {}, setTransform() {} }) : (...a) => { if (k === 'fill' || k === 'stroke') strokes++; num(k, a); }));
const ctx = c => new Proxy({ canvas: c }, { get: (o, k) => k in o ? o[k] : fn(k), set: (o, k, v) => (o[k] = v, true) });
const canvas = () => { const c = { width: 300, height: 300 }, x = ctx(c); c.getContext = () => x; return c; };
globalThis.document = globalThis.document || { createElement: canvas };
globalThis.Path2D = class { moveTo(...a) { num('a path', a); } lineTo(...a) { this.moveTo(...a); } bezierCurveTo(...a) { this.moveTo(...a); } quadraticCurveTo(...a) { this.moveTo(...a); } arc() {} ellipse(...a) { num('an ellipse', a); } rect() {} roundRect() {} closePath() {} addPath() {} };
globalThis.DOMPoint = globalThis.DOMPoint || class { constructor(x, y) { this.x = x; this.y = y; } };
const C = require('../dist/char-cartoon.js'), names = Object.keys(C.people()), norm = s => s.replace(/\r\n/g, '\n');
const one = (line, head = 'actor A = cartoon juno at 0') => C.film(`film "t" 9s\n${head}\n${line}`);

test('cartoon: dist/char-cartoon.js is up to date', () => assert.ok(norm(fs.readFileSync(path.join(root, 'dist/char-cartoon.js'), 'utf8')) === norm(B.bundle()), 'run node tools/cartoon-build.cjs'));

test('cartoon: 17 people and 5 animals, each with a clean file, a description and a sheet', () => {
  assert.deepStrictEqual([...names].sort(), PEOPLE.map(p => p[0]).sort()); assert.deepStrictEqual([...C.animals()].sort(), ANIMALS.map(p => p[0]).sort());
  for (const n of names) { assert.deepStrictEqual(C.check(n, C.config(n)), [], n); for (const s of ['', '-small']) assert.ok(fs.existsSync(path.join(root, `site/img/sheets/cartoon-${n}${s}.webp`)), n + ' has no sheet'); }
});

test('cartoon: a script with a mistake gets a clear message with its line', () => {
  assert.match(C.film('film "t" 2s\nactor A = cartoon nobody at 0').problems[0], /line 2.*nobody/);
  assert.match(one('0 A: wavee()').problems[0], /line 3.*wavee.*Did you mean "wave"/);
  assert.match(one('0 A: walk(mood=happy)').problems[0], /line 3.*place to go to/);
  assert.match(one('0 A: walk(to=300, mood=hapy)').problems[0], /Did you mean "happy"/);
  assert.match(one('0 A: hold(item=swrd)').problems[0], /Did you mean "sword"/);
  assert.match(one('0 B: wave()').problems[0], /no actor "B"/);
  assert.match(one('place moon').problems[0], /place "moon"/);
  assert.match(one('0 camera: at(0, zoom=1.8)').notes[0], /cuts off the head of A/);
  assert.deepStrictEqual(one('0 A: walk(to=400), say("Hi, you!", for=2)').problems, []);
});

test('cartoon: a person\'s file with mistakes is refused with the right words', () => {
  const ok = C.config('juno'), bad = (o, re) => assert.match(C.check('mine', { ...ok, ...o }).join('\n'), re);
  bad({ prop: { leg: 9 } }, /prop\.leg must be a number/); bad({ hair: { ...ok.hair, style: 'curlz' } }, /Did you mean "curls"/); bad({ skin: { c: 'red', d: 'red' } }, /skin needs/);
});

test('cartoon: a planted foot stays where it is, in every walk, for a child, a woman and a giant', () => {
  const K = C.kit; K.on(canvas().getContext('2d'));
  for (const n of ['krishna', 'yashoda', 'asuraking']) for (const mood of C.walks()) {
    const t = K.checkGait(n, mood), slip = +/slide ([\d.]+)/.exec(t)[1]; assert.ok(slip < .5, t);
    const P = K.planWalk(K.CAST[n], 1500, mood); assert.ok(Math.abs(K.walkPose(K.CAST[n], P, P.T).x - 1500) < 2, `${n} ${mood}: ends in the right place`);
  }
});

test('cartoon: sitexplain leads with the wrist, settles and returns to the knee', () => {
  const K = C.kit;
  K.on(canvas().getContext('2d'));
  const keys = [[0, 'sit'], [0, 'sitexplain', .42, 'io'], [2, 'sit', .35, 'io']];
  for (const n of ['shiva', 'juno', 'yashoda', 'asuraking']) {
    const at = (t, o = {}) => K.act(K.CAST[n], keys, t, { ones: 1, ...o });
    const rest = at(0), early = at(.05), peak = at(.22), held = at(1), down = at(2.4);
    const wrist = p => p.out.A.armN.w;
    assert.ok(wrist(early)[0] > wrist(rest)[0], n);
    assert.strictEqual(early.armN.roll, rest.armN.roll);
    assert.ok(wrist(peak)[1] < wrist(held)[1] && wrist(held)[1] < wrist(rest)[1], n);
    assert.strictEqual(at(.3).head.eye.shut, 1);
    assert.strictEqual(at(.3, { blink: 0 }).head.eye.shut, 0);
    assert.strictEqual(held.head.eye.shut, 0);
    // Breathing moves the shoulder. Compare with the same instant of ordinary sitting
    // because the reach limit can move the solved wrist on shorter arms.
    const sitting = t => K.act(K.CAST[n], [[0, 'sit']], t, { ones: 1 });
    for (const t of [.05, .22, 1, 2.15, 2.4]) {
      const p = at(t);
      assert.deepStrictEqual(p.armF.w, rest.armF.w, n);
      assert.deepStrictEqual(p.out.A.armF.w, sitting(t).out.A.armF.w, n);
      assert.deepStrictEqual(p.hip, rest.hip, n);
      assert.deepStrictEqual(p.legN.k, rest.legN.k, n);
    }
    assert.deepStrictEqual(wrist(down), wrist(sitting(2.4)), n);
    assert.deepStrictEqual(wrist(at(.22, { flip: true })), wrist(peak), n);
    assert.deepStrictEqual(at(.22).out.A.armN.w, wrist(peak), n);
  }
});

test('cartoon: seated example and timed gesture work with speech and facing left', () => {
  const example = C.film(fs.readFileSync(path.join(root, 'src-cartoon/seated.char'), 'utf8'));
  const timed = one('0 A: sit()\n1 A: sitexplain(for=2, over=.6), say("Hello", for=1)', 'actor A = cartoon shiva at 0 facing left');
  for (const f of [example, timed]) {
    assert.deepStrictEqual([...f.problems, ...f.notes], []);
    assert.strictEqual(f.says.length, 1);
    const c = canvas();
    for (const t of [1.15, 1.4, 3.2, 3.9, 1.15]) f.draw(c, t);
  }
});

test('cartoon: people arrive where the script sends them, and the same time gives the same place', () => {
  const f = one('0 A: walk(to=500, mood=happy)\n6 A: turn(to=left)');
  assert.ok(Math.abs(f.at('A', 8.9) - 500) < 3); assert.strictEqual(f.at('A', 1.3), f.at('A', 1.3)); assert.ok(f.at('A', 1.3) > 0 && f.at('A', 1.3) < 500);
});

test('cartoon: everybody and every animal can be drawn, in every place, action, face and walk', () => {
  const c = canvas(), draw = (s, ...t) => { const f = C.film(s, { width: 640, height: 360 }); assert.deepStrictEqual(f.problems, [], s); for (const q of t) { strokes = 0; f.draw(c, q); assert.ok(strokes > 30, s); } };
  for (const n of names) draw(`film "t" 6s\nactor A = cartoon ${n} at 0 facing left\n0 A: walk(to=300)\n4 A: wave()`, .8, 4.6);
  for (const n of C.animals()) draw(`film "t" 4s\nactor A = cartoon ${n} at 0\n0 A: walk(to=300)\n3 A: sleep()`, 1, 3.8);
  for (const p of C.places()) for (const l of ['day', 'evening', 'night']) draw(`film "t" 2s\nplace ${p} ${l}\nactor A = cartoon juno at 0`, 1);
  for (const a of C.actions()) draw(`film "t" 2s\nactor A = cartoon balram at 0\n0 A: ${a}(${{ walk: 'to=300', run: 'to=300', go: 'to=300', turn: 'to=left', face: 'sad', say: '"Hi"' }[a] || ''})`, .2, 1);
  for (const v of C.faces()) draw(`film "t" 2s\nactor A = cartoon ganesha at 0\n0 A: face(${v})`, 1);
  for (const w of C.walks()) draw(`film "t" 5s\nactor A = cartoon radha at 0\n0 A: walk(to=300, mood=${w})`, 1.4);
});

test('cartoon: the guide\'s script, person and lists are right', () => {
  const md = norm(fs.readFileSync(path.join(root, 'docs/CARTOON.md'), 'utf8')), f = C.film(/```\n(film [\s\S]*?)```/.exec(md)[1]); assert.deepStrictEqual([...f.problems, ...f.notes], []);
  const person = new Function('CAST', /```js\n(CAST\.lena[\s\S]*?)```/.exec(md)[1] + ';return CAST.lena')({}); assert.deepStrictEqual(C.check('lena', person), []);
  const list = md.slice(md.indexOf('### Actions'), md.indexOf('- Short gestures')); for (const a of C.actions()) assert.ok(list.includes('`' + a + '`') || ['go', 'love', 'walk', 'run', 'turn', 'face', 'say'].includes(a), `docs/CARTOON.md does not name ${a}`);
});

test('cartoon: every script on the page is accepted', () => {
  const { ACTS, PLACES, FACES, WALKS } = require('../tools/site/cartoon.cjs');
  for (const [t, a] of ACTS) if (!/^(WALK|RUN)$/.test(a)) assert.deepStrictEqual(one('0.3 A: ' + a).problems, [], t);
  for (const [p] of PLACES) assert.ok(C.places().includes(p), p); for (const v of FACES) assert.ok(C.faces().includes(v), v); for (const w of WALKS) assert.ok(C.walks().includes(w), w);
});

test('cartoon: the command line checks a script without a browser', () => {
  const run = (...a) => { try { return [0, execFileSync(process.execPath, [path.join(root, 'tools/cartoon.cjs'), ...a], { encoding: 'utf8', stdio: 'pipe' })]; } catch (e) { return [e.status, String(e.stderr) + e.stdout]; } };
  assert.match(run('check', path.join(root, 'src-cartoon/example.char')).join(' '), /^0 [\s\S]*ok/); assert.strictEqual(run('check')[0], 1);
});
