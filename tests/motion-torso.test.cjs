const test = require('node:test'), assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports: {} };
new Function('module', 'globalThis', 'Path2D', bundle())(mod, {}, class { moveTo() {} lineTo() {} closePath() {} });
const { motion, kit } = mod.exports;
const { MotionRig, CAST, fit, POSES, props } = kit;
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b);

test('front, three-quarter and profile use distinct rib, pelvis and surface projections', () => {
  for (const C of Object.values(CAST)) {
    const pose = fit(C, POSES.stand), B = props(C);
    let last = Infinity;
    for (const view of [0, .5, 1]) {
      const p = MotionRig.apply(C, pose, 0, { view, intensity: 0 });
      const Q = MotionRig.trunkAt(p, B);
      close(p.rig.turn, view);
      close(p.rig.pelvisTurn, view);
      close(p.rig.shoulderDepth, 55 * Math.sin(view * Math.PI / 2) * B.wide);
      close(p.rig.hipDepth, 34 * Math.sin(view * Math.PI / 2) * B.wide);
      const width = Q(70, .88)[0] - Q(-70, .88)[0];
      assert.ok(width < last, C.title);
      last = width;
      // The chest seam must stay inside the chest, including in profile.
      if (!view) assert.deepEqual(Q.surface(0, .8), Q(0, .8));
      else assert.ok(Q(0, .8)[0] < Q.surface(0, .8)[0] && Q.surface(0, .8)[0] < Q(70, .8)[0]);
      assert.deepEqual(p.legN.a, pose.legN.a);
      assert.deepEqual(p.legF.a, pose.legF.a);
    }
    assert.equal(pose.rig, undefined);
  }
});

test('a stride reverses rib and hip rotation without changing foot targets or slipping at wrap', () => {
  for (const action of ['walk', 'run']) {
    const clip = motion.create({ action, view: .64, character: 'juno', intensity: 1 });
    const { C, options } = clip;
    const extremes = new Set();
    let previous;
    for (let i = 0; i <= 240; i++) {
      const t = clip.duration * i / 240;
      const frame = kit.MotionStride.sample(C, action, t, options);
      const p = MotionRig.apply(C, frame.p, t, { ...options, phase: frame.cycle });
      const r = p.rig;
      if (Math.abs(r.twist) > .14) extremes.add(Math.sign(r.twist));
      assert.ok((r.turn - .64) * (r.pelvisTurn - .64) <= 0);
      if (previous) assert.ok(Math.abs(previous.turn - r.turn) < .06);
      previous = r;
      for (const k of ['legN', 'legF']) assert.deepEqual(p[k], frame.p[k]);
    }
    assert.equal(extremes.size, 2);
  }
});

test('seated rotation keeps the pelvis planted and active torso locks keep the authored pose', () => {
  for (const character of ['krishna', 'shiva', 'juno', 'ganesha']) {
    const clip = motion.create({ action: 'sitexplain', character, view: .62 });
    const rest = clip.sample(0).p, raised = clip.sample(.47 * clip.duration).p;
    assert.ok(raised.rig.turn > rest.rig.turn);
    assert.equal(raised.rig.pelvisTurn, rest.rig.pelvisTurn);
    for (const k of ['hip', 'legN', 'legF']) assert.deepEqual(raised[k], rest[k]);
    const C = CAST[character], authored = fit(C, POSES.wave);
    const locked = MotionRig.apply(C, authored, .6, { locks: ['torso', 'legs'], view: .9, turn: .16 });
    assert.equal(locked.rig.twist, 0);
    for (const k of ['hip', 'neck', 'bend', 'legN', 'legF']) assert.deepEqual(locked[k], authored[k]);
  }
});

test('reach and offer turn across the body while hand-held props retain the wrist target', () => {
  for (const character of ['krishna', 'juno']) {
    const clip = motion.create({ action: 'reach', character, view: .62 });
    const r = clip.sample(clip.duration * .44).p.rig;
    assert.ok(r.turn < .62 && r.pelvisTurn > .62);
    const C = CAST[character], base = kit.MotionAct.sample(C, 'give', 1, { duration: 2 });
    for (const view of [.5, .65, .8, .95, 1]) {
      const p = MotionRig.apply(C, base, 1, { view, action: 'give' });
      assert.deepEqual(p.armF.w, base.armF.w);
      assert.deepEqual(p.armF.contact, base.armF.contact);
    }
  }
});
