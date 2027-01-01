const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports: {} };
new Function('module', 'globalThis', 'Path2D', bundle())(mod, {}, class {
  moveTo() {} lineTo() {} closePath() {}
});
const { CAST, MotionStride: stride, POSES, fit, props } = mod.exports.kit;
function close(a, b) { assert.ok(Math.abs(a - b) < 1e-6, a + ' differs from ' + b); }

test('Stride begins and ends at the fitted stand for every Cartoon character', () => {
  for (const C of Object.values(CAST)) for (const action of stride.actions) {
    const o = { duration: 3, distance: 927.5 };
    const st = fit(C, POSES.stand), keys = stride.keys(C, action, o);
    assert.equal(stride.duration(C, action, o), 3);
    close(keys[0].t, 0); close(keys.at(-1).t, 3);
    assert.ok(keys.every(({ t }, i) => !i || keys[i - 1].t < t));
    for (const t of [-1, 0, 3, 4]) {
      const { p, x, contacts } = stride.sample(C, action, t, o);
      close(x, t <= 0 ? 0 : o.distance);
      assert.deepEqual(contacts, { near: 'flat', far: 'flat' });
      for (const point of ['hip', 'neck']) p[point].forEach((v, i) => close(v, st[point][i]));
      for (const leg of ['legN', 'legF']) p[leg].a.forEach((v, i) => close(v, st[leg].a[i]));
      for (const arm of ['armN', 'armF']) p[arm].w.forEach((v, i) => close(v, st[arm].w[i]));
    }
  }
});

test('World heel and toe pivots agree with the ankle transform and stay planted', () => {
  for (const C of Object.values(CAST)) for (const action of ['walk', 'run']) {
    const B = props(C), T = stride.duration(C, action);
    let last, flight = false;
    const seen = new Set();
    for (let i = 0; i <= 160; i++) {
      const s = stride.sample(C, action, i * T / 160);
      assert.ok(!last || s.x >= last.x);
      assert.ok(s.cycle >= 0 && s.cycle <= 1);
      if (s.contacts.near === 'air' && s.contacts.far === 'air') flight = true;
      for (const [side, name] of [['near', 'legN'], ['far', 'legF']]) {
        const state = s.contacts[side], anchor = s.anchors[side], { a, foot } = s.p[name];
        seen.add(state);
        if (state === 'air') { assert.equal(anchor, null); continue; }
        const r = foot.rot * Math.PI / 180;
        const pivot = ({ toe: 94, heel: -26, flat: 0 })[state] * foot.w;
        close(anchor[0], a[0] + B.foot * (pivot * Math.cos(r) - 64 * Math.sin(r)));
        close(anchor[1], a[1] + B.foot * (pivot * Math.sin(r) + 64 * Math.cos(r)));
        if (last?.contacts[side] === state) close(
          last.x + last.anchors[side][0] * B.scale, s.x + anchor[0] * B.scale);
      }
      last = s;
    }
    assert.deepEqual(seen, new Set(['heel', 'flat', 'toe', 'air']));
    assert.equal(flight, action === 'run');
  }
});

test('Run alternates the driving arm, compresses then flies, and retimes the same poses', () => {
  const C = CAST.juno, o = { distance: 2400, emotion: 'happy', intensity: .9 };
  const T = stride.duration(C, 'run', o);
  const keys = stride.keys(C, 'run', o);
  const at = name => stride.sample(C, 'run', keys.find(k => k.label === name).t, o);
  const a = at('Contact near'), b = at('Contact far'), c = at('Compression near'), d = at('Flight near');
  assert.ok(a.p.armN.w[0] < a.p.armF.w[0] && b.p.armN.w[0] > b.p.armF.w[0]);
  assert.ok(c.p.hip[1] > a.p.hip[1] && c.p.hip[1] > d.p.hip[1]);
  assert.deepEqual(d.contacts, { near: 'air', far: 'air' });
  const fast = stride.sample(C, 'run', T / 4, { ...o, duration: T / 2 });
  assert.deepEqual(fast, stride.sample(C, 'run', T / 2, o));
  assert.notDeepEqual(fast.p, stride.sample(C, 'run', T / 2, { ...o, emotion: 'sad' }).p);
});

test('Jump holds the launch and landing marks and tucks the feet at its apex', () => {
  const C = CAST.krishna, o = { duration: 1, distance: 350 };
  const at = t => stride.sample(C, 'jump', t, o);
  close(at(.31).x, 0); close(at(.51).x, 175); close(at(.71).x, 350);
  assert.equal(at(.31).contacts.near, 'flat');
  assert.equal(at(.71).contacts.near, 'flat');
  assert.deepEqual(at(.51).contacts, { near: 'air', far: 'air' });
  assert.ok(at(.19).p.hip[1] > at(0).p.hip[1] && at(.79).p.hip[1] > at(1).p.hip[1]);
  assert.ok(at(.51).p.hip[1] < at(0).p.hip[1] - 100);
  assert.ok(at(.51).p.legF.a[1] < at(.51).p.legN.a[1]);
  close(stride.sample(C, 'jump', .51, { ...o, distance: 0 }).x, 0);
});
