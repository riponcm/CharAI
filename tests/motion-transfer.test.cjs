const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const mod = {exports:{}};
new Function('module','globalThis','Path2D', require('../tools/cartoon-build.cjs').bundle())(mod,{},class{moveTo(){}lineTo(){}closePath(){}});
const C = mod.exports;
const scene=fs.readFileSync(path.join(__dirname,'../src-cartoon/orange.char'),'utf8');
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const sample=(f,i)=>f.transfers(i/30)[0];

test('An orange for Juno has one owner and one shared path through the entire film',()=>{
  const f=C.film(scene);
  assert.deepEqual(f.problems,[]);
  assert.deepEqual(f.notes,[]);
  const frames=Array.from({length:180},(_,i)=>sample(f,i));
  let changes=0,shared=0;
  for (const [i,q] of frames.entries()) {
    assert.equal(q.owner,i<98?'K':'J');
    assert.equal(Number(q.from.draws)+Number(q.to.draws),1);
    const hand=q.owner==='K'?q.from:q.to;
    assert.ok(hand.draws && hand.grip===1 && dist(hand.center,q.center)<1e-6);
    assert.ok(Math.max(q.from.reach,q.to.reach)<=1);
    if(q.from.grip===1 && q.to.grip===1){
      shared++;
      assert.ok(dist(q.from.center,q.to.center)<1e-6);
    }
    if (i) {
      assert.ok(dist(frames[i-1].center,q.center)<6);
      if(q.owner!==frames[i-1].owner) changes++;
    }
  }
  assert.equal(changes,1);
  assert.ok(shared>=3);
  assert.ok(frames[0].center[0]<-80 && frames.at(-1).center[0]>80);
  for(const i of [179,91,0,109,97,98,8]) assert.deepEqual(sample(f,i),frames[i]);
});

test('Motion automatically schedules the other hand, with mirrored actors and unequal sizes',()=>{
  const mirrored=scene.replace(/0 J: motion.*\n/,'').replace('at -270','at 258 facing left size 0.92').replace('at 270 facing left','at -258 facing right');
  const f=C.film(mirrored);
  assert.deepEqual(f.problems,[]);
  assert.equal(sample(f,0).owner,'K');
  assert.equal(sample(f,179).owner,'J');
  assert.ok(sample(f,0).center[0]>0 && sample(f,179).center[0]<0);
  for(let i=0;i<180;i++){
    const q=sample(f,i), hand=q.owner==='K'?q.from:q.to;
    assert.ok(dist(hand.center,q.center)<1e-6);
    assert.ok(Math.max(q.from.reach,q.to.reach)<=1.01);
  }
});

test('Invalid exchanges give useful script problems and solo give remains available',()=>{
  for (const bad of [
    scene.replace('to=J','to=K'),scene.replace('to=J','to=nobody'),
    scene.replace('at 270','at 900'),scene.replace('facing left','facing right'),
    scene.replace('reach,','wave,'),scene.replace('to=J','to=J,lock=far'),
    scene.replace('0.56, for=6','0.56, for=3')
  ]) assert.ok(C.film(bad).problems.length>0);
  const solo=C.film(scene.replace('to=J,',''));
  assert.deepEqual(solo.transfers(3),[]);
  assert.deepEqual(solo.problems,[]);
});

test('Following speech and a later cue do not reverse the transfer',()=>{
  const f=C.film(scene.replace('6s\n','8s\n')+'6 K: motion(heart,for=2)\n');
  assert.equal(f.transfers(5.97)[0].owner,'J');
  assert.equal(f.says.length,2);
  assert.deepEqual(f.problems,[]);
  assert.deepEqual(f.transfers(6.5),[]);
});
