// node --test tests/carry-listen.test.cjs : carrying a box, stumble, and idle listeners (people with look 'v2').
const test = require('node:test');
const assert = require('node:assert');
const { loadEngine } = require('../tools/check.cjs');

const E = loadEngine();
const film = body => E.CharStage.compile(E.CharScript.parse(`film "t" 5s\nstage width=3000 ground=600 scale=100\n${body}`), E.lib);
const errors = f => f.diagnostics.filter(d => d.severity === 'error');
const v2 = Object.keys(E.lib.skins).filter(n => { const s = E.lib.skins[n]; return (s.look || (E.lib.skins[s.extends] || {}).look) === 'v2'; });

test('a v2 person holds a box in bent arms against the body, both hands placed', () => {
  for (const n of ['bram', 'mia', 'kai', 'tallwoman']) {
    const f = film(`prop box as B\nactor A = skin ${n} at 500\n0 A: hold(prop=B, how=front, weight=1, quick=1)\n0.2 A: walk(to=900, gait=carry)`);
    assert.deepStrictEqual(errors(f), [], n);
    const a = f.actors[0];
    for (const t of [0, 1, 2]) {
      const s = a.sample(t), box = s.held.carry;
      assert.ok(box, `${n} carries`);
      assert.ok(s.pose.arms.near.elbow > 0.5, `${n} near elbow bent`);
      const height = E.lib.skins[n].body.height;
      assert.ok(box.c[1] > 0.35 * height && box.c[1] < 0.75 * height, `${n} box between hip and chest, got ${box.c[1]}`);
      assert.ok(box.c[0] < 0.4 * height, `${n} box close to the body`);
    }
  }
});

test('scale= sizes a carried box; classic people hold as before', () => {
  const size = scale => film(`prop box as B${scale}\nactor A = skin mia at 500\n0 A: hold(prop=B, quick=1)`).actors[0].sample(1).held.carry.size[1];
  assert.ok(Math.abs(size(' scale=1.3') / size('') - 1.3) < 1e-6);
  const c = film('prop box as B\nactor A = skin classic-kai at 500\n0 A: hold(prop=B, quick=1)');
  assert.strictEqual(c.actors[0].sample(1).held.carry, undefined);
});

test('pickup takes the box from the floor and putdown leaves it there', () => {
  const up = film('prop box as B at 700\nactor A = skin tess at 560\n0 A: pickup(prop=B)');
  assert.deepStrictEqual(errors(up), []);
  const end = up.actors[0].sample(4).held.carry;
  assert.ok(end.c[1] > 0.4, 'held at the belly after standing up');
  let low = Infinity;
  for (let t = 0; t < 2; t += 0.05) { const h = up.actors[0].sample(t).held; if (h && h.carry) low = Math.min(low, h.carry.c[1]); }
  assert.ok(low < 0.25, `starts near the floor, got ${low}`);
  const down = film('prop box as B\nactor A = skin zuri at 560\n0 A: hold(prop=B, quick=1)\n0.5 A: putdown()\n+0 A: drop(quiet=1)');
  assert.deepStrictEqual(errors(down), []);
  assert.ok(!down.actors[0].sample(4).held, 'hands are empty after standing up');
  assert.ok(!down.actors[0].sample(2.4).held, 'let go at the bottom of the bend, not after standing up');
});

test('stumble keeps a foot on the ground for every v2 person', () => {
  for (const n of v2) {
    const a = film(`actor A = skin ${n} at 500\n0.2 A: stumble()`).actors[0];
    for (let t = 0; t < 4; t += 1 / 30) {
      const j = a.joints(t), gap = 600 - Math.max(j.feet.near.low, j.feet.far.low);
      assert.ok(gap <= 3, `${n} floats ${gap.toFixed(1)} px at ${t.toFixed(2)}s`);
    }
  }
});

const TALK = 'actor S = skin rosa at 400\nactor L = skin mia at 750 facing left\n0.2 S: say("Now listen! Tonight we bake a cake, a BIG one, and nobody peeks.", for=4)';
const head = (f, t) => f.actors[1].sample(t).pose.headTilt;
const times = [...Array(100)].map((_, i) => i * 0.05);
const moved = (a, b) => Math.max(...times.map(t => Math.abs(head(a, t) - head(b, t))));

test('an idle listener reacts, subtly and the same way every time', () => {
  const on = film(TALK), off = film(TALK.replace('facing left', 'facing left listen=off')), stageOff = film('stage listen=off\n' + TALK);
  assert.deepStrictEqual(errors(on), []);
  assert.deepStrictEqual(errors(off), []);
  const m = moved(on, off);
  assert.ok(m > 0.05 && m < 0.6, `head moves ${m}`);
  assert.ok(moved(stageOff, off) < 1e-9, 'stage listen=off is the same as actor listen=off');
  const again = film(TALK);
  for (const t of [3.1, 0.7, 2.2]) assert.strictEqual(head(again, t), head(on, t), 'same picture for the same time');
  for (const t of times) for (const side of ['near', 'far']) for (const k of ['heel', 'toe']) {
    const p = on.actors[1].joints(t).feet[side][k], q = off.actors[1].joints(t).feet[side][k];
    assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.6, `feet stay planted at ${t}`);
  }
});

test('listening gives way to the listener\'s own lines and needs a speaker it faces', () => {
  const own = '\n1.5 L: walk(to=900)';
  const on = film(TALK + own), off = film(TALK.replace('facing left', 'facing left listen=off') + own);
  for (const t of [1.6, 2, 2.4]) assert.ok(Math.abs(head(on, t) - head(off, t)) < 0.02, `scripted walk wins at ${t}`);
  const away = TALK.replace('facing left', 'facing right');
  assert.ok(moved(film(away), film(away.replace('facing right', 'facing right listen=off'))) < 1e-9, 'back turned: no reaction');
  const classic = TALK.replace('skin mia', 'skin classic-tess');
  assert.ok(moved(film(classic), film(classic.replace('facing left', 'facing left listen=off'))) < 1e-9, 'classic people stay as they were');
});

test('a box keeps its size when it changes hands between people of different height', () => {
  const f = film('prop box as B\nactor A = skin kai at 500\nactor C = skin nora at 860 facing left\n0 A: hold(prop=B, how=front, weight=1, quick=1)\n0.3 A: give(with=C, prop=B)');
  assert.deepStrictEqual(errors(f), []);
  const px = (a, t) => { const s = a.sample(t); return s.held.carry.size[1] * s.scale; };
  assert.ok(Math.abs(px(f.actors[1], 4.5) / px(f.actors[0], 0.1) - 1) < 0.01, `${px(f.actors[0], 0.1)} then ${px(f.actors[1], 4.5)}`);
});
