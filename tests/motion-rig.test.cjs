const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');

function finite(...values) {
  for (const n of values) if (typeof n === 'number') assert.ok(Number.isFinite(n));
}
global.Path2D = class {
  cubics = [];
  folds = [];
  moveTo(...v) { finite(...v); }
  lineTo(...v) { finite(...v); }
  ellipse(...v) { finite(...v); }
  rect(...v) { finite(...v); }
  arc(...v) { finite(...v); }
  quadraticCurveTo(...v) { finite(...v); this.folds.push(v); }
  bezierCurveTo(...v) { finite(...v); this.cubics.push(v); }
  addPath(other) { this.cubics.push(...other.cubics); this.folds.push(...other.folds); }
  closePath() {}
};
const kit = new Function('module', bundle() + '\nreturn module.exports.kit;')({ exports: {} });
const { CAST, MotionRig, POSES, fit, show } = kit;
kit.on(new Proxy({}, { get: (obj, k) => obj[k] ?? (k === 'globalAlpha' ? 1 : finite) }));
const draw = (C, p) => show(C, p, { shadow: 0 }).out;
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('A free arm follows through at the wrist and fingertips without stretching either bone',()=>{
  for (const C of Object.values(CAST)) {
    const B=kit.props(C), p=MotionRig.apply(C,fit(C,POSES.stand));
    const at = t => {
      const a = MotionRig.followArm(p.armN,p.rig.armN,p.hip,B,false,
        delay=>Math.min(1,Math.max(0,(t-delay)*20)));
      return kit.person(C,{...p,armN:a},true).out.A.armN;
    };
    const rest=at(0), elbow=at(.1), wrist=at(.2), fingers=at(.26), open=at(.4);
    assert.ok(distance(rest.e,elbow.e)>15*B.arm);
    assert.equal(elbow.roll,rest.roll);
    assert.notEqual(wrist.roll,rest.roll);
    assert.deepEqual(wrist.hand.f,rest.hand.f);
    assert.notDeepEqual(fingers.hand.f[0],rest.hand.f[0]);
    assert.deepEqual(fingers.hand.f[3],rest.hand.f[3]);
    for (const a of [rest,elbow,wrist,fingers,open]) {
      assert.ok(Math.abs(distance(a.s,a.e)-106*B.arm)<1e-6);
      assert.ok(Math.abs(distance(a.e,a.w)-104*B.arm)<1e-6);
    }
    assert.deepEqual(at(0),rest);
  }
});

test('The spare arm in solo gestures responds to the beat and respects locks and contact',()=>{
  const C=CAST.krishna;
  for(const action of ['wave','reach','point']) {
    const o={action,duration:3,intensity:.8};
    const pose=kit.MotionAct.sample(C,action,.9,o);
    const at=opts=>MotionRig.apply(C,pose,.9,{...o,...opts});
    const on=at({}),off=at({secondary:false});
    assert.ok(distance(on.armN.w,off.armN.w)>10);
    // Keep breathing enabled in both samples when comparing the active arm.
    assert.deepEqual(on.armF.w,at({locks:['near']}).armF.w);
    assert.deepEqual(at({locks:['near']}).armN,pose.armN);
    const held={...pose.armN,item:'cup'};
    assert.equal(MotionRig.followArm(held,on.rig.armN,on.hip,kit.props(C),false,()=>1),held);
  }
});

test('cartoon rig projects all cast members without changing the fitted source or a planted ankle', () => {
  for (const C of Object.values(CAST)) {
    const p = fit(C, POSES.wave), saved = structuredClone(p);
    let width = Infinity;
    for (const view of [0, .5, 1]) {
      const q = MotionRig.apply(C, p, .5, { view });
      const { A, G } = draw(C, q);
      const d = distance(A.armN.s, A.armF.s);
      assert.ok(d < width, C.title);
      width = d;
      for (const k of ['legN', 'legF']) {
        assert.deepEqual(G[k].a, p[k].a);
        assert.deepEqual(G[k].foot, p[k].foot);
      }
      assert.equal(q.head.yaw, view);
    }
    assert.deepEqual(p, saved);
  }
});

test('cartoon rig keeps seated contacts, shared flute targets and locks in place', () => {
  for (const C of [CAST.krishna, CAST.juno, CAST.shiva, CAST.asuraking]) {
    for (const name of ['sit', 'playflute']) {
      const p = fit(C, POSES[name]), q = MotionRig.apply(C, p, .7, { view: 1 });
      const { A, fl, G } = draw(C, q);
      if (name === 'sit') {
        assert.deepEqual(q.hip, p.hip);
        assert.deepEqual(G.legN.k, p.legN.k);
        assert.deepEqual(G.legF.k, p.legF.k);
      } else assert.deepEqual(fl, draw(C, p).fl);
      for (const a of Object.values(A)) {
        assert.ok(a.short < 1e-6);
        if (!a.gw) assert.ok(distance(a.w, a.side === 1 ? p.armN.w : p.armF.w) < 1e-6);
      }
    }
    const p = fit(C, POSES.wave);
    const q = MotionRig.apply(C, p, .2, { locks: ['near', 'far', 'legs', 'head', 'torso'] });
    for (const k of ['armN', 'armF', 'legN', 'legF', 'neck', 'hip', 'head']) assert.deepEqual(q[k], p[k]);
  }
});

test('cartoon rig is seekable, has optional follow through and preserves stride swing vectors', () => {
  const C = CAST.juno, p = fit(C, POSES.stand);
  const sample = t => MotionRig.apply(C, p, t);
  const a = sample(.7);
  assert.notEqual(sample(.2).sash, a.sash);
  assert.deepEqual(sample(.7), a);
  assert.deepEqual(MotionRig.apply(C, p, .7, { secondary: false }), MotionRig.apply(C, p, .2, { secondary: false }));
  for (const w of [-.6, -.31, 0, .31, .6]) {
    const source = { ...p, legN: { ...p.legN, foot: { w } } };
    const q = MotionRig.apply(C, source, .7, { locomotion: true, view: 1 });
    const old = draw(C, source), next = draw(C, q);
    assert.equal(next.G.legN.foot.w, w);
    for (const k of ['armN', 'armF']) {
      const swing = a => a.w.map((x, i) => x - a.s[i]);
      assert.ok(distance(swing(old.A[k]), swing(next.A[k])) < 1e-6);
    }
  }
});

test('cartoon rig lifts the socket with the elbow and leaves disabled contours alone', () => {
  const C = CAST.juno, p = fit(C, POSES.wave);
  const enabled = draw(C, MotionRig.apply(C, p, .5, { view: .5 }));
  const off = draw(C, MotionRig.apply(C, p, .5, { view: .5, correctives: false }));
  const legacy = draw(C, p);
  assert.ok(enabled.A.armF.s[1] < off.A.armF.s[1]);
  assert.ok(enabled.A.armF.T.cubics.length > 0);
  assert.ok(enabled.A.armF.sl.cubics.length > 0);
  for (const out of [off, legacy]) {
    assert.equal(out.A.armF.T.cubics.length, 0);
    assert.equal(out.A.armF.sl.cubics.length, 0);
  }
});

test('cartoon folds round both bend directions without extending beyond the cuff', () => {
  const s = [0, 0], e = [100, 0];
  for (const y of [-100, 100]) {
    const w = [100, y], a = { s, e, w, hs: 1 };
    const bare = MotionRig.armPath(a, 1);
    const sleeve = MotionRig.armPath(a, 1, { sleeve: 1.62 });
    const knee = MotionRig.trousers({ h: s, k: e, a: w }, [100, y * .82], 1);
    for (const path of [bare, sleeve, knee]) {
      assert.equal(path.folds.length, 1);
      const [cx, cy] = path.folds[0];
      assert.ok(cx > 0 && cx < 100 && cy / y > 0 && cy / y < .62);
    }
    for (const point of sleeve.hem) assert.ok(Math.abs(point[1] - y * .62) < 1e-9);
  }
  for (const w of [[200, 0], [0, 0], [100, 0]]) {
    const path = MotionRig.armPath({ s, e, w, hs: 1 }, 1);
    assert.equal(path.folds.length, 0);
  }
});
