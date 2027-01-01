const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports:{} };
new Function('module','globalThis','Path2D',bundle())(mod,{},class {
  moveTo() {} lineTo() {} closePath() {}
});
const { CAST, MotionAct:A, props, H } = mod.exports.kit;

test('transfer follows the externally solved wrist without moving the arm', () => {
  for (const C of Object.values(CAST)) {
    const p = A.sample(C,'give',1.5), arm = p.armF;
    const initial = arm.contact.center, dx = -50, dy = 17;
    const w = arm.w = [arm.w[0]+dx,arm.w[1]+dy];
    for (const amount of [0,.12,.34,.67,.99,1]) {
      const q = A.orangeContact(C,p,amount);
      assert.equal(q,arm.contact);
      assert.equal(q.correction,0);
      assert.equal(arm.w,w);
      assert.ok(Math.hypot(q.center[0]-initial[0]-dx,q.center[1]-initial[1]-dy) < 1e-8);
      assert.equal(q.amount,amount);
      if (amount === 1) assert.ok(q.gap < 1e-8);
    }
  }
});

test('one orange keeps its orientation and radius on a differently sized hand', () => {
  for (const C of Object.values(CAST)) {
    const p = A.sample(C,'give',0), B = props(C);
    const worldRadius = 30 * props(CAST.juno).hand * props(CAST.juno).scale;
    const scale = worldRadius/(30 * B.scale * B.hand);
    Object.assign(p.armF.contact,{ hideItem:true, mirrorItem:true, itemScale:scale });
    const q = A.orangeContact(C,p,1);
    assert.equal(q.hideItem,true);
    assert.equal(q.mirrorItem,true);
    assert.equal(q.itemScale,scale);
    assert.ok(q.gap < 1e-8);
    q.pads.forEach(([x,y],i) => {
      const angleSin = q.padDepths[i]/(B.hand*q.chains[i].at(-1)[2]);
      const dist = Math.hypot((x-q.center[0])*B.scale,(y-q.center[1])*B.scale,worldRadius*angleSin);
      assert.ok(Math.abs(dist-worldRadius) < 1e-7);
    });
  }
});

test('five fingertips uncurl continuously, return exactly, and let go of the fruit', () => {
  const p = A.sample(CAST.juno,'give',1.5);
  const pose = amount => A.orangeContact(CAST.juno,p,amount).chains.map(chain => chain.at(-1));
  const released = pose(0);
  let prev = released;
  for (let i = 1; i <= 100; i++) {
    const tips = pose(i/100);
    tips.forEach(([x,y],j) => assert.ok(Math.hypot(x-prev[j][0],y-prev[j][1]) < 2));
    prev = tips;
  }
  prev.forEach(([x,y],j) => assert.ok(Math.hypot(x-released[j][0],y-released[j][1]) > 3));
  assert.deepEqual(pose(0),released);
  assert.deepEqual(pose(-1),released);
  assert.deepEqual(pose(2),prev);
});

test('automatic silhouettes preserve authored hands and the shared hand library', () => {
  const before = JSON.stringify(H);
  const at = (t,o) => A.sample(CAST.juno,'wave',t,o).armF.hand;
  assert.notDeepEqual(at(1.16).f,at(1.36).f);
  assert.deepEqual(at(1.16,{hand:'open'}),H.open);
  assert.equal(at(1.16,{spread:0}).fan,0);
  assert.equal(JSON.stringify(H),before);
});
