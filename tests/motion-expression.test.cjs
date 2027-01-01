const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports: {} };
new Function('module', 'globalThis', 'Path2D', bundle())(mod, {}, class {
  moveTo() {} lineTo() {} closePath() {}
});
const { motion, kit } = mod.exports;
const { CAST, MotionExpression, MotionAct } = kit;

test('All Cartoon people have an individual facial drawing and a single profile eye', () => {
  const drawings = new Set();
  for (const character of Object.keys(CAST)) {
    const o = { character, action: 'explain', duration: 3, intensity: 1, emotion: 'happy' };
    const side = motion.create({ ...o, view: 1 }).sample(1.6).p.head;
    const front = motion.create({ ...o, view: 0 }).sample(1.6).p.head;
    assert.equal(side.expression.far, 0, character);
    assert.equal(side.expression.profile, 1, character);
    assert.equal(front.expression.far, 1, character);
    assert.equal(front.expression.profile, 0, character);
    drawings.add([side.eye.taper, side.eye.size, side.expression.chin, side.expression.width].join());
  }
  assert.equal(drawings.size, Object.keys(CAST).length);
});

test('Far eye narrows monotonically and blinks have intermediate lid shapes', () => {
  let last = 1;
  for (let i = 0; i <= 40; i++) {
    const { p } = motion.create({ character: 'ganesha', action: 'explain', view: i / 40 }).sample(1.6);
    assert.ok(p.head.expression.far <= last);
    last = p.head.expression.far;
  }
  const m = motion.create({ action: 'wave', duration: 3 });
  const peak = m.keys.find(k => k.label === 'Accent').t;
  const lid = dt => m.sample(peak + dt).p.head.eye.lid;
  assert.equal(lid(-.08), 0);
  assert.ok(lid(0) > 0 && lid(0) < 1);
  assert.equal(lid(.05), 1);
  assert.equal(lid(.24), 0);
  assert.equal(motion.create({ action: 'wave', blink: false }).sample(.9).p.head.eye.lid, undefined);
});

test('Head locks, a point target and a lip contact survive expression edits', () => {
  const C = CAST.shiva, t = 1.7;
  for (const action of ['point', 'drink']) {
    const o = { action, target: [205, -666], view: 1, duration: 3 };
    const source = MotionAct.sample(C, action, t, o), old = structuredClone(source);
    const posed = MotionExpression.apply(C, source, t, o);
    assert.deepEqual(old, source);
    assert.equal(MotionExpression.apply(C, source, t, { ...o, locks: ['head'] }), source);
    if (action === 'point') {
      assert.equal(posed.head.eye.px, old.head.eye.px);
      assert.equal(posed.head.eye.py, old.head.eye.py);
    } else {
      for (const name of ['jaw', 'yaw', 'tilt', 'pitch', 'mx', 'ms'])
        assert.equal(posed.head[name], old.head[name]);
      assert.equal(posed.head.profile, 0);
    }
  }
});

test('The facial pass respects its own exposure and arbitrary seeks', () => {
  const clip = motion.create({ action: 'explain', fps: 120, faceFPS: 12 });
  const first = clip.sample(.25).p.head;
  clip.sample(1.02);
  assert.deepEqual(clip.sample(.25).p.head, first);
  assert.deepEqual(clip.sample(.3).p.head.eye, first.eye);
  assert.notDeepEqual(clip.sample(.4).p.head.eye, first.eye);
});
