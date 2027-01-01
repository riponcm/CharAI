const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');

// Sampling requires no canvas. A few character outlines are built on load.
const mod = { exports: {} };
new Function('module', 'globalThis', 'Path2D', bundle())(mod, {}, class {
  moveTo() {} lineTo() {} closePath() {}
});
const { CAST, MotionAct: A, POSES, H, fit, props } = mod.exports.kit;
const juno = CAST.juno;

test('each gesture fits the whole cast and returns to its start drawing', () => {
  for (const C of Object.values(CAST)) for (const action of A.actions) {
    const d = A.duration(action);
    assert.deepEqual(A.sample(C, action, 0), A.sample(C, action, d));
    for (const u of [.13, .32, .5, .88]) {
      const p = A.sample(C, action, d * u);
      assert.equal(p.fitted, 1);
      for (const v of [p.neck, p.hip, p.armN.w, p.armF.w, p.legN.a, p.legF.a])
        assert.ok(v.every(Number.isFinite), action + ' on ' + C.title);
    }
  }
});

test('retiming preserves poses, accents, ease controls and exact seated rest', () => {
  const action = 'sitexplain', o = { duration: 4 };
  const keys = A.keys(action, o);
  assert.equal(keys.at(-1).t, 4);
  assert.deepEqual(A.sample(juno, action, 0), fit(juno, POSES.sit));
  const at = t => A.sample(juno, action, t, o);
  assert.deepEqual(at(.52), A.sample(juno, action, .26, { duration: 2 }));
  assert.notDeepEqual(at(.52).armN.w, A.sample(juno, action, .52, { ...o, ease: x => x ** 3 }).armN.w);
  const peak = at(keys[2].t), settled = at(keys[3].t);
  assert.ok(peak.armN.w[1] < settled.armN.w[1]);
  assert.deepEqual(peak.armF, at(0).armF);
  assert.equal(A.sample(juno, 'wave', 1, { intensity: 0 }).name, 'stand');
});

test('hands use separate finger chains, trail the wrist and do not mutate drawings', () => {
  const wave = (hand, extra) => A.sample(juno, 'wave', 1.5, { hand, ...extra }).armF.hand;
  const shapes = A.hands.map(name => JSON.stringify(wave(name)));
  assert.ok(new Set(shapes).size >= 35);
  const h = wave('two', { fingerCurl: [1, 0, 1, 0, 1], spread: 0 });
  assert.equal(h.fan, 0);
  assert.deepEqual(h.f, [H.palm.f[0], H.fist.f[1], H.palm.f[2], H.fist.f[3]]);
  const early = A.sample(juno, 'wave', A.keys('wave')[2].t, { hand: 'fist' });
  const ratio = i => (early.armF.hand.f[i][0] - H.rest.f[i][0]) / (H.fist.f[i][0] - H.rest.f[i][0]);
  assert.ok(ratio(0) > ratio(3));
  wave('point').f[0][0] = -1000;
  assert.deepEqual(wave('point'), H.point);
  const rest = A.sample(juno, 'wave', 0);
  rest.armF.hand.th[0][0] = -1000;
  assert.notEqual(H.rest.th[0][0], -1000);
});

test('emotion changes timing and posture, locks preserve selected channels', () => {
  const f = (emotion, locks) => A.sample(juno, 'cheer', 1.6, { emotion, locks });
  const base = fit(juno, POSES.stand);
  assert.ok(A.keys('cheer', { emotion: 'angry' })[2].t < A.keys('cheer', { emotion: 'sad' })[2].t);
  assert.notDeepEqual(f('angry').head.brow, f('sad').head.brow);
  assert.notDeepEqual(f('angry').neck, f('sad').neck);
  const locked = f('happy', ['legs', 'torso', 'head', 'near']);
  for (const key of ['legF', 'legN', 'hip', 'neck', 'head', 'armN']) assert.deepEqual(locked[key], base[key]);
  assert.notDeepEqual(locked.armF, base.armF);
});

test('point tracks a local target and a cup retains its cradle during a sip', () => {
  const point = y => A.sample(juno, 'point', 1.5, { target: [400, y] }).armF;
  assert.ok(point(-820).abs < 0 && point(-450).abs > 0);
  for (const C of Object.values(CAST)) {
    for (const t of [0, .4, 1.6, 2.7, 3.2]) {
      const a = A.sample(C, 'drink', t, { hand: 'open', spread: 2 }).armF;
      assert.equal(a.grip, 'cradle');
      assert.equal(a.item, 'cup');
      assert.deepEqual(a.hand, H.offer);
      if (t === 0 || t === 3.2) assert.ok(a.abs > -45 && a.abs < 0);
      if (a.sip === 1) assert.ok(a.abs < -90);
      if (t === 1.6) assert.equal(a.sip, 1);
    }
  }
});

test('the far elbow reverses through extension without jumping sides', () => {
  const B = props(juno);
  let last = -1, crossed = false;
  for (let n = 0; n <= 180; n++) {
    const p = A.sample(juno, 'wave', n / 180), a = p.armF;
    assert.ok(Math.abs(a.dir - last) < .35);
    if (Math.abs(a.dir) < .1) crossed = true;
    assert.ok(Math.abs(a.w[0]) < 350 * B.arm);
    last = a.dir;
  }
  assert.ok(crossed);
  assert.equal(last, 1);
});

test('Cup lift and supporting palm follow the forearm through a turn',()=>{
  const ctx={save(){},restore(){},rotate(){},translate(){},scale(){}};
  for(const character of Object.keys(CAST)) for(const view of [0,49/90,1]) {
    for(const action of ['drink','give']) {
      const clip=mod.exports.motion.create({character,view,action,fps:30});
      let last;
      for(let i=0;i<=96;i++) {
        const {p}=clip.draw(ctx,i/30,{measureOnly:true});
        const a=p.out.A[action==='drink'?'armF':'armN'];
        const axis=Math.atan2(a.w[1]-a.e[1],a.w[0]-a.e[0]);
        const bend=Math.acos(Math.cos(axis-a.abs*Math.PI/180))*180/Math.PI;
        assert.ok(bend<55,[character,action,view,i,bend].join(' '));
        if(action==='give' && i===45) assert.ok(a.roll>45 && a.roll<100 && a.abs<15);
        if(action==='drink'){
          if(a.sip===1) assert.ok(bend<35);
          const thumb=a.contact.pads[0];
          if(last) assert.ok(Math.hypot(thumb[0]-last[0],thumb[1]-last[1])<46*clip.B.arm);
          last=thumb;
        }
      }
    }
  }
});

test('grip geometry follows the drawn cup rim and orange surface on every body', () => {
  for (const C of Object.values(CAST)) {
    const B = props(C);
    for (const action of ['drink', 'give']) {
      const item = action === 'drink' ? 'cup' : 'orange';
      for (const t of [0,.5,.96,1.55,2.35,3.2]) {
        const a = A.sample(C, action, t).armF, c = a.contact;
        assert.equal(c.item, item);
        assert.equal(c.pads.length, 5);
        assert.ok(c.gap < 1e-8);
        if (item === 'cup') {
          const u = a.ia*Math.PI/180, x = Math.cos(u), y = Math.sin(u);
          const rim = [c.center[0] + B.hand*(-29*x + 52*y),
            c.center[1] + B.hand*(-29*y - 52*x)];
          assert.ok(Math.hypot(...rim.map((v,i) => v - c.rim[i])) < 1e-8);
          if (t === 1.55) {
            assert.equal(c.engaged,true);
            assert.ok(Math.hypot(...rim.map((v,i) => v - c.lip[i])) < 1e-8);
          }
        } else {
          c.pads.forEach(([x,y],i) => {
            const r = c.chains[i].at(-1)[2] * B.hand;
            const z = 30*B.hand * c.padDepths[i] / r;
            assert.ok(Math.abs(Math.hypot(x-c.center[0],y-c.center[1],z) - 30*B.hand) < 1e-8);
          });
        }
      }
    }
  }
});

test('carried props clear the torso and upper face, including at mixed exposures', () => {
  for (const character of Object.keys(CAST)) for (const action of ['drink', 'give']) {
    const clip = mod.exports.motion.create({ character, action, faceFPS:12, handFPS:24, fps:60 });
    for (let i = 0; i <= 32; i++) {
      const p = clip.sample(i/10).p, c = p.armF.contact;
      assert.ok(c.clearance >= 0, [character, action, i, c.clearance].join(' '));
      if (c.engaged) assert.ok(Math.hypot(...c.rim.map((v,j) => v - c.lip[j])) < 1e-8);
    }
  }
});

test('crowded poses move away from the ribs without drift or violating a far lock', () => {
  const p = A.sample(juno, 'give', .5);
  p.armF.contact.raw = [35,p.armF.w[1]];
  A.resolveContacts(juno,p);
  const x = p.armF.w[0];
  assert.ok(x > 35);
  A.resolveContacts(juno,p);
  assert.equal(p.armF.w[0],x);
  A.resolveContacts(juno,p,{locks:['far']});
  assert.equal(p.armF.w[0],35);
});
