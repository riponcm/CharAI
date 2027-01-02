// Motion blur for exported video (tools/blur.cjs): the average, the number of moments, exchanged drawings, cuts, captions, and the twos of the cartoon style.
const { repo } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..'), { shutter, angle, open, run, inPage } = require('../tools/blur.cjs');
// a small picture: a white bar on black whose left edge is at x(u), with soft edges
const W = 200, H = 12, paint = f => { const b = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.round(255 * f(x, y)), k = (y * W + x) * 4; b[k] = b[k + 1] = b[k + 2] = v; b[k + 3] = 255; } return b; };
const cover = (x, a, b) => Math.max(0, Math.min(x + 1, b) - Math.max(x, a)), bar = (at, wide = 20) => paint(x => cover(x, at, at + wide)), row = p => Array.from({ length: W }, (_, x) => p[x * 4]);

test('blur: nothing moves, nothing changes', async () => {
  let n = 0; assert.strictEqual(await shutter(() => { n++; return bar(40); }), null); assert.ok(n <= 3, 'a still frame costs only a few looks');
  assert.strictEqual(await shutter(u => bar(40 + .04 * u)), null, 'a breath of a twentieth of a pixel counts as still');
});

test('blur: the faster it moves, the more moments, and the smear has no steps', async () => {
  const slow = await shutter(u => bar(40 + 2 * u)), fast = await shutter(u => bar(40 + 60 * u, 6)); assert.ok(slow.moments <= 9, `slow: ${slow.moments}`); assert.ok(fast.moments >= 17 && fast.moments > slow.moments, `fast: ${fast.moments}`);
  const r = row(fast.pixels); for (let x = 50; x < 96; x++) assert.ok(Math.abs(r[x] - r[x + 1]) <= 14, `a ghost copy at ${x}: ${r.slice(44, 104)}`);
});

test('blur: light is averaged, not the numbers of the file', async () => {
  const r = await shutter(u => paint(x => cover(x, 100 * u, 300))); // a white field that leaves half of the frame: pixel 50 is white for half the time
  assert.ok(Math.abs(row(r.pixels)[49] - 188) <= 4, 'half the light of white is 188, not 128: ' + row(r.pixels)[49]);
});

test('blur: pixels that do not move keep their exact value', async () => {
  const back = (x, y) => (x * 7 + y * 31) % 256 / 255, r = await shutter(u => paint((x, y) => y < 6 ? back(x, y) : cover(x, 30 + 20 * u, 60 + 20 * u))), b = paint(back);
  for (let i = 0; i < W * 6; i++) { assert.strictEqual(r.moved[i], 0); assert.strictEqual(r.pixels[i * 4], b[i * 4]); } assert.ok(r.moved.some(v => v));
});

test('blur: an exchanged drawing is never mixed with the one before it', async () => {
  const at = async k => { const r = await shutter(u => u < k ? bar(20) : bar(120)); return row(r ? r.pixels : bar(20)); };
  assert.deepStrictEqual(await at(.7), row(bar(20)), 'the longer side is the first drawing'); assert.deepStrictEqual(await at(.3), row(bar(120)), 'the longer side is the second drawing');
  const both = await shutter(u => paint(x => Math.max(cover(x, 10 + 8 * u, 30 + 8 * u), u < .8 ? cover(x, 80, 110) : cover(x, 140, 170)))), r = row(both.pixels); assert.strictEqual(r[95], 255); assert.strictEqual(r[155], 0); assert.ok(r[13] > 0 && r[13] < 255, 'the rest still smears');
});

test('blur: the option, and the shutter that closes at a cut', () => {
  for (const [v, a] of [[undefined, 0], ['0', 0], ['no', 0], [true, 180], ['1', 180], ['90', 90], ['360', 360]]) assert.strictEqual(angle(v), a); for (const v of ['fast', '-90', '720', '3']) assert.throws(() => angle(v), /shutter angle in degrees, from 5 to 360/);
  const L = 1 / 48, cuts = [[1, 1], [2, 2 + 1 / 60]]; assert.ok(Math.abs(open(.5, L, cuts) - L) < 1e-9); const s = open(.99, L, cuts); assert.ok(s < .01 && s > .009, 'closes just before the cut'); assert.ok(Math.abs(open(1, L, cuts) - L) < 1e-9, 'the first picture after a cut is free'); assert.strictEqual(open(2.01, L, cuts), 0, 'inside a jump of the camera'); assert.ok(Math.abs(open(3, L) - L) < 1e-9);
});

test('blur: frames are written in order whatever page is ready first, and a mistake in the page stops the render', async () => {
  const got = [], say = await run([1, 2, 3], 11, async (p, i) => { await new Promise(r => setTimeout(r, (i * 7) % 5)); return { jpeg: i, moments: i % 2 ? 9 : 1 }; }, async b => { got.push(b); }); assert.deepStrictEqual(got, [...Array(11).keys()]); assert.match(say, /9 at most; 6 of 11 frames did not move/);
  await assert.rejects(run([1, 2], 9, async (p, i) => { if (i === 3) throw Error('broken'); return { jpeg: i, moments: 1 }; }, async () => {}), /broken/); new Function(inPage);
});

test('blur: a film page can be drawn without its words, and its words alone', () => {
  const { CharStage, CharScript } = require('../tools/check.cjs').loadEngine(repo('examples')), f = CharStage.compile(CharScript.parse('film "t" 6s\nactor K = skin kai at 300\n0 K: walk(to=700)\n1 caption: "Sharp words", for=1\n3 card: "The end", for=1\n5 cam: cut(to=700)\n5.5 cam: pan(to=300)'), { skins: { kai: require('../characters/modern/kai.js') } });
  const all = f.frame(1.5), scene = f.frame(1.5, 'scene'), words = f.frame(1.5, 'words'), inner = s => s.slice(s.indexOf('<g clip-path'), s.lastIndexOf('</g></svg>'));
  assert.ok(all.includes('Sharp words') && !scene.includes('Sharp words') && words.includes('Sharp words')); assert.ok(all.startsWith(scene.slice(0, scene.lastIndexOf('</g></svg>'))), 'the scene is the first part of the whole frame'); assert.ok(inner(all).length > inner(scene).length);
  assert.strictEqual(f.frame(.5, 'words'), ''); assert.ok(f.frame(3.5, 'words').includes('The end')); assert.ok(!f.frame(3.5, 'scene').includes('The end')); assert.deepStrictEqual(f.cuts, [[5, 5]]);
});

test('blur: the cartoon style never shows two held drawings in one frame', () => {
  const code = `
    let log = []; const RET = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, transformPoint: p => p, inverse() { return this; } }), getImageData: () => ({ data: new Uint8ClampedArray(4) }), measureText: () => ({ width: 10 }), isPointInPath: () => false };
    const ctx = c => new Proxy({ canvas: c }, { get: (o, k) => k in o ? o[k] : RET[k] || (/^create/.test(k) ? () => ({ addColorStop() {}, setTransform() {} }) : (...a) => { log.push(k + (k === 'fillText' ? a[0] : a.filter(v => typeof v === 'number'))); }), set: (o, k, v) => (o[k] = v, true) });
    const canvas = () => { const c = { width: 300, height: 300 }, x = ctx(c); c.getContext = () => x; return c; }; globalThis.document = { createElement: canvas }; globalThis.Path2D = class { moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {} arc() {} ellipse() {} rect() {} roundRect() {} closePath() {} addPath() {} }; globalThis.DOMPoint = class { constructor(x, y) { this.x = x; this.y = y; } };
    const C = require(${JSON.stringify(repo('dist/char-cartoon.js'))}), assert = require('assert'), K = C.kit, c = canvas(); K.on(c.getContext('2d'));
    const keys = [[0, {}], [1, { head: { y: -60 } }, .5]], head = (t, hold) => K.beast('mouse', keys, t, hold === undefined ? {} : { hold }).pose.head.y, S = 1 / 48;
    assert.strictEqual(head(1.2), head(1.24), 'without blur a drawing is held on twos'); assert.strictEqual(head(1.2, 1.2), head(1.2), 'the shutter opens on the drawing of the frame');
    const at = 1.24, steps = [0, .25, .5, .75, 1].map(u => head(at + u * S, at)), d = steps.slice(1).map((v, i) => Math.abs(v - steps[i])); assert.ok(at + S > 1.25 && Math.abs(head(1.24) - head(1.2501)) > 4 * Math.max(...d), 'a new held drawing begins inside this shutter'); assert.ok(Math.max(...d) < 2 * Math.min(...d), 'but the blur moves evenly: ' + steps);
    const f = C.film('film "t" 3s\\nactor A = cartoon juno at 0\\n0 A: say("Hello", for=2)\\n1.02 camera: at(300, cut=1)'), draw = m => { log = []; const r = f.draw(c, 1, m); return [log.join(), r]; }; assert.deepStrictEqual(f.cuts, [[62 / 60, 63 / 60]]);
    assert.ok(draw()[0].includes('Hello') && !draw({ words: false })[0].includes('Hello')); const w = draw({ words: 'only' }); assert.ok(w[0].includes('Hello') && w[1] === true && w[0].length < 500); log = []; assert.strictEqual(f.draw(c, 2.5, { words: 'only' }), false); assert.strictEqual(draw({ hold: 1 })[0], draw()[0]);`;
  execFileSync(process.execPath, ['-e', code]);
});

test('blur: the painted style moves between its 60 solved poses a second only when it is asked to', () => {
  const code = `
    let log = []; const RET = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), getImageData: () => ({ data: new Uint8ClampedArray(4) }), measureText: () => ({ width: 10 }) };
    const ctx = c => new Proxy({ canvas: c }, { get: (o, k) => k in o ? o[k] : RET[k] || (/^create/.test(k) ? () => ({ addColorStop() {} }) : (...a) => { if (k === 'translate') log.push(a[0]); }), set: (o, k, v) => (o[k] = v, true) }), canvas = () => { const c = { width: 300, height: 300 }, x = ctx(c); c.getContext = () => x; return c; };
    globalThis.document = { createElement: canvas }; globalThis.Path2D = class { moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {} arc() {} ellipse() {} rect() {} closePath() {} addPath() {} };
    const P = require(${JSON.stringify(repo('dist/char-painted.js'))}), assert = require('assert'), f = P.film('film "t" 3s\\nactor A = painted meera at 0\\n0 A: run(to=1500)', { width: 640, height: 360, background: 'none' }), c = canvas(), x = (t, between) => { f.draw(c, t, 1, between); log = []; f.draw(c, t, 1, between); return log[0]; };
    const a = x(1.5), b = x(1.5 + 1 / 60); assert.ok(b - a > 1, 'she runs'); assert.strictEqual(x(1.5 + .2 / 60), a, 'a normal frame shows the nearest pose'); assert.ok(Math.abs(x(1.5, true) - a) < 1e-6, 'the shutter opens on it'); for (const u of [.25, .5, .75]) assert.ok(Math.abs(x(1.5 + u / 60, true) - a - u * (b - a)) < .01 * (b - a) + 1e-6, 'and then she moves on evenly');`;
  execFileSync(process.execPath, ['-e', code]);
});
