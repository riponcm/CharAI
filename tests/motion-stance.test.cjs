const test = require('node:test');
const assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports:{} };
new Function('module','globalThis','Path2D',bundle())(mod,{},class{moveTo(){} lineTo(){} closePath(){}});
const { motion, kit } = mod.exports;
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-7, a+' != '+b);
const toe = q => q.foot.dir * q.foot.w;

test('Both standing feet turn with view and stay planted under a shift of weight',()=>{
  for (const character of Object.keys(kit.CAST)) {
    for (const view of [0,.5,1]) {
      const clip=motion.create({ character,action:'reach',view,duration:2 });
      const start=clip.sample(0).p, accent=clip.sample(.9).p;
      assert.ok(accent.hip[0]>start.hip[0]+7*clip.B.wide, character);
      assert.ok(accent.rig.support>0);
      assert.equal(toe(start.legN)<0,view===0);
      assert.ok(toe(start.legF)>0);
      if (view===1) near(toe(start.legN),toe(start.legF));
      for (const leg of ['legN','legF']) {
        assert.deepEqual(start[leg].a,accent[leg].a);
        assert.equal(toe(start[leg]),toe(accent[leg]));
        for (const action of ['walk','run']) {
          const move=motion.create({ character, action, view, duration:2 });
          for (const t of [0,2]) {
            const q=move.sample(t).p[leg];
            near(toe(q),toe(start[leg]));
            near(q.a[0],start[leg].a[0]);
            near(q.a[1],start[leg].a[1]);
          }
        }
      }
    }
  }
});

test('Standing leg locks preserve the fitted ankle, toe and pelvis',()=>{
  for (const view of [0,.5,1]) {
    const clip=motion.create({action:'reach',character:'juno',locks:['legs'],view});
    const source=kit.fit(clip.C,kit.POSES.stand);
    const p=clip.sample(1.2).p;
    for (const name of ['hip','legN','legF']) assert.deepEqual(p[name],source[name]);
  }
});

test('A turn between walking and talking pivots smoothly without moving an ankle',()=>{
  const s=motion.sequence([{action:'walk',duration:3,view:1},{action:'explain',duration:2,view:0}]);
  let previous;
  for(let i=0;i<=100;i++) {
    const t=2.9+i/120, p=s.sample(t).p, raw=s.sample(t,true).p;
    for(const leg of ['legN','legF']) {
      assert.deepEqual(p[leg].a,raw[leg].a);
      if(previous) assert.ok(Math.abs(toe(p[leg])-toe(previous[leg]))<.08);
    }
    previous=p;
  }
});

test('Weight transfers onto the far leg before the first step, then alternates',()=>{
  for(const view of [0,.5,1]) for(const action of ['walk','run']) {
    const clip=motion.create({action,view});
    const load=clip.sample(.19);
    assert.ok(load.p.rig.support>.6);
    assert.deepEqual(load.contacts,{near:'flat',far:'flat'});
    const values=Array.from({length:121},(_,i)=>clip.sample(i*clip.duration/120).p.rig.support);
    assert.ok(Math.min(...values)<-.3);
    near(values[0],0); near(values.at(-1),0);
  }
});
