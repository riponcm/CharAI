const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');

function finite(...args) {
  for (const x of args) if (typeof x === 'number' && !Number.isFinite(x)) throw Error('Invalid fabric path');
}
const mod = { exports: {} };
new Function('module', 'globalThis', 'Path2D', bundle())(mod, {}, class {
  moveTo = finite; lineTo = finite; rect = finite; ellipse = finite; arc = finite;
  bezierCurveTo = finite; quadraticCurveTo = finite; addPath() {} closePath() {}
});
const { kit, motion } = mod.exports;
const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (k === 'globalAlpha' ? 1 : finite) });
const { MotionCloth, MotionRig } = kit;
function frame(character, action, t, options = {}) {
  const clip = motion.create({ character, action, duration: 3, ...options });
  const { p } = clip.draw(ctx, t, { measureOnly: true });
  const { B, C } = clip;
  const R = { B, C, p, ...p.out, Q: MotionRig.trunkAt(p, B), w: p.wind || 0,
    sash: p.sash || 0, belly: B.belly * 26, m: B.limb };
  R.cloth = MotionCloth.solve(R);
  return R;
}

test('Sleeves and hem respond to reaching, including a hand holding an orange', () => {
  const rest = frame('juno', 'give', 0), reach = frame('juno', 'give', 1.4);
  assert.ok(reach.cloth.near > rest.cloth.near);
  const hem = r => MotionCloth.shirtPoint(r, -72, -.1);
  assert.notDeepEqual(hem(reach), hem({ ...reach, cloth: rest.cloth }));
  assert.deepEqual(hem(reach), hem(frame('juno', 'give', 1.4)));
});

test('Cloth follows the delayed motion channels and can be sampled without lag', () => {
  for (const name of ['krishna', 'radha', 'juno']) {
    const r = frame(name, 'run', 1.25);
    const before = structuredClone([r.A.armN.w, r.G.legN.a]);
    const off = MotionCloth.solve({ ...r, p: { ...r.p, rig: { ...r.p.rig, secondary: false } } });
    assert.equal(off.lag, 0);
    assert.ok(r.cloth.lag < 0);
    const hem = [[-116, -60], [0, -54], [116, -60]];
    const trail = MotionCloth.skirtHem(r, hem);
    assert.ok(trail[1][0] < MotionCloth.skirtHem({ ...r, cloth: off }, hem)[1][0]);
    assert.deepEqual([r.A.armN.w, r.G.legN.a], before);
  }
});

test('Drawing paths stay finite on every cast member and only opt in on the motion rig', () => {
  let calls = 0;
  const original = MotionCloth.solve;
  MotionCloth.solve = R => { calls++; return original(R); };
  try {
    kit.on(ctx);
    kit.show(kit.CAST.krishna, kit.POSES.stand, { shadow: 0 });
    motion.create({ character: 'juno', correctives: false }).draw(ctx, 1);
    assert.equal(calls, 0);
    const people = Object.keys(kit.CAST);
    for (const character of people) for (const action of ['give', 'run', 'sitexplain']) {
      motion.create({ character, action, duration: 3 }).draw(ctx, 1.47);
    }
    assert.equal(calls, 3 * people.length);
  } finally { MotionCloth.solve = original; }
});
