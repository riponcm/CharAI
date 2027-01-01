const test = require('node:test'), assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const Review = require('../motion-lab/inspect.js');
const mod = {exports:{}};
const ctx = new Proxy({}, { get:(o,k)=>o[k] || (()=>{}) });
new Function('module','globalThis','Path2D',bundle())(mod,{},class {moveTo(){} lineTo(){} closePath(){}});
const C = mod.exports, M = C.motion;
const film = cue => C.film('film "clip" 10s\nactor A = cartoon juno at 250 facing left size 0.8\n0 A: '+cue);

test('Motion cues support speed, local distance, facing, size and subsequent actions',()=>{
  const f=film('motion(run, distance=900, for=4, speed=2)\n2 A: motion(point, tx=350, ty=-520)\n2.2 A: say("Over here")');
  assert.deepEqual(f.problems,[]);
  assert.deepEqual(f.notes,[]);
  assert.equal(f.at('A',0),250);
  const mid=M.create({action:'run',distance:900,duration:4}).sample(2).x;
  assert.ok(mid > 400 && mid < 500);
  assert.equal(f.at('A',1),250-.8*mid);
  assert.equal(f.at('A',2),-470);
  assert.equal(f.at('A',6),-470);
  assert.equal(f.says.length,1);
  for(const bad of ['bad','run, distance=-1','wave, emotion=oops','point, tx=400','wave, fps=25','wave, speed=0','drink, shape=no','wave, lock=neck','wave, curl=1/1']) {
    assert.ok(film('motion('+bad+')').problems.length,bad);
  }
});

test('Frame exposure is seekable with independent finger and face rates',()=>{
  const a=M.create({action:'wave',fps:12}), b=M.create({action:'wave',fps:12,handFPS:60,faceFPS:60});
  const first=a.sample(.51);
  assert.deepEqual(first,a.sample(.57));
  assert.deepEqual(first.p.hip,b.sample(.57).p.hip);
  assert.notDeepEqual(b.sample(.51).p.armF.hand,b.sample(.57).p.armF.hand);
  assert.notDeepEqual(b.sample(.51).p.head,b.sample(.57).p.head);
  const faster=M.create({action:'wave',fps:12,speed:2});
  assert.equal(faster.duration,a.duration/2);
  assert.deepEqual(faster.sample(.25).p,a.sample(.5).p);
  assert.deepEqual(a.sample(500).p,a.sample(a.duration).p);
  assert.deepEqual(a.sample(.51),first);
});

test('Review solved joints, toe pivots, hand reach and discontinuities',()=>{
  for(const action of M.actions){
    const a=M.create({action,character:'juno',fps:30});
    const scan=Review.scan(a,ctx,30);
    assert.deepEqual(scan.flags,[],action);
    if(a.travel){ assert.ok(scan.supports>0); assert.ok(scan.drift<.01); }
  }
  const a=M.create({action:'run',fps:30}), draw=a.draw;
  a.draw=(ctx,t,opts)=>{
    const q=draw(ctx,t,opts);
    if(q.anchors.near) q.anchors.near[0]+=t*500;
    return q;
  };
  assert.ok(Review.scan(a,ctx,30).flags.some(f=>f.kind==='Foot drift'));
});
