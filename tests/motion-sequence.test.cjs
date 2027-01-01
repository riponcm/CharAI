const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = {exports:{}};
const ctx = new Proxy({}, {get:(o,k)=>o[k] || (()=>{})});
new Function('module','globalThis','Path2D',bundle())(mod,{},class{moveTo(){} lineTo(){} closePath(){}});
const C = mod.exports, M = C.motion;
const distance = (p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);

test('A relaxed silhouette narrows with yaw, a stride and a point can clear the hip',()=>{
  for (const character of Object.keys(C.people())) {
    const clip=(action,view)=>M.create({character,action,view,fps:30});
    const at=(c,f)=>c.draw(ctx,c.duration*f,{measureOnly:true}).joints;
    let previous=Infinity;
    for(const view of [0,.25,.5,.75,1]) {
      const c=clip('walk',view), j=at(c,0);
      const span=Math.abs(j.farWrist[0]-j.nearWrist[0]);
      assert.ok(span<previous,character+' at '+view);
      if(view===1) assert.ok(span<32*c.B.wide,character);
      previous=span;
    }
    const c=clip('walk',1);
    const swing=Array.from({length:31},(_,i)=>{
      const j=at(c,i/30);
      return (j.farWrist[0]-j.farShoulder[0])/c.B.arm;
    });
    // Step length varies with the actor. The wrist must pass both ways.
    assert.ok(Math.min(...swing)<-30 && Math.max(...swing)>30,character);
    const point=at(clip('point',1),.45);
    assert.ok(point.farWrist[0]>point.farShoulder[0]+100*c.B.arm,character);
  }
});

test('A walk into conversation keeps a continuous arm path and addresses the listener',()=>{
  for (const character of Object.keys(C.people())) {
    const base={character,fps:30,view:1};
    const c=M.sequence([{...base,action:'walk',duration:3,distance:740},
      {...base,action:'explain',duration:2}]);
    const frame=i=>c.draw(ctx,i/30,{measureOnly:true});
    const talk=frame(117);
    const {armN,armF}=talk.p.out.A;
    assert.ok(armN.w[0]>armN.e[0]+50*c.B.arm,character);
    assert.ok(Math.abs(armF.w[0]-armF.s[0])<48*c.B.arm,character);
    assert.equal(armF.top,0);
    let last=frame(83);
    for(let i=84;i<=110;i++){
      const now=frame(i);
      for(const id of ['nearWrist','farWrist','nearElbow','farElbow']){
        assert.ok(distance(now.joints[id],last.joints[id])<43*c.B.arm,character+' '+id+' '+i);
      }
      last=now;
    }
    assert.deepEqual(frame(117).joints,talk.joints);
  }
});

test('A wave carries into a point across the cast without a reset or a stretched blink',()=>{
  for (const character of Object.keys(C.people())) {
    const o = { character, fps:30 };
    const clip = M.sequence([{...o,action:'wave',duration:2.6,emotion:'happy',view:.46},
      {...o,action:'point',duration:1.6,emotion:'confident',view:.84}]);
    const frame = t=>clip.draw(ctx,t,{measureOnly:true});
    const rest = clip.draw(ctx,2.6,{before:true,measureOnly:true});
    const cut = frame(2.6);
    assert.equal(cut.phase,'Transition');
    assert.ok(cut.joints.farWrist[1] < rest.joints.farWrist[1]-100*clip.B.arm,character);
    let last = frame(2.1);
    for (let i=64;i<=89;i++) {
      const f=frame(i/30);
      const base=clip.sample(i/30,true);
      assert.equal(f.p.head.eye.lid,base.p.head.eye.lid);
      assert.equal(f.p.head.eye.shut,base.p.head.eye.shut);
      for (const k of ['farWrist','farElbow','nearElbow','head']) {
        assert.ok(distance(f.joints[k],last.joints[k]) < 47*clip.B.arm,character+' '+k+' '+i);
      }
      last=f;
    }
    assert.deepEqual(frame(2.6).joints,cut.joints);
  }
});

test('A sequence preserves stride destinations, phase contacts and ankle positions',()=>{
  const clips = ['wave','run','think','walk','cheer'].map(action=>({ action, fps:30, duration:2, distance:750 }));
  const s=M.sequence(clips);
  assert.equal(s.duration,10);
  for(let i=0; i<=300; i++) {
    const a=s.sample(i/30), b=s.sample(i/30,true);
    assert.equal(a.x,b.x);
    assert.deepEqual(a.contacts,b.contacts);
    for (const leg of ['legN','legF']) assert.deepEqual(a.p[leg].a,b.p[leg].a);
  }
  assert.equal(s.sample(10).x,1500);
});

test('The seated lift keeps a tucked elbow, then settles on a blink',()=>{
  for (const character of Object.keys(C.people())) {
    const a=M.create({character,action:'sitexplain',duration:1.7,view:.65,intensity:.9,fps:30});
    const at = i=>a.draw(ctx,i/30,{measureOnly:true});
    const rest=at(0), peak=at(10), settle=at(13);
    assert.ok(peak.joints.nearElbow[0] < 45*a.B.arm,character);
    assert.ok(peak.joints.nearWrist[1]+12*a.B.arm < settle.joints.nearWrist[1],character);
    assert.equal(peak.reach.near,0);
    assert.equal(settle.p.head.eye.shut,1);
    assert.ok(distance(settle.joints.farWrist,rest.joints.farWrist)<1e-6,character);
  }
});

test('Cuts and props keep the correct object and grip. The snack scene compiles',()=>{
  assert.throws(()=>M.sequence([]));
  assert.throws(()=>M.sequence([{character:'shiva'},{character:'juno'}]));
  const s=M.sequence(['wave','point','drink','drink','give'].map(action=>({action,duration:2,blend:action==='point'?0:undefined})));
  assert.deepEqual(s.sample(2),s.sample(2,true));
  for (const t of [4,5,5.95,6,6.05,7.9,8,9]) {
    const f=s.draw(ctx,t,{measureOnly:true});
    assert.equal(f.contact.item,t<8?'cup':'orange');
    assert.ok(f.contact.gap<.01 && f.contact.clearance>=0);
  }
  const film=C.film(fs.readFileSync(path.join(__dirname,'../src-cartoon/snack.char'),'utf8'));
  assert.deepEqual(film.problems,[]);
  assert.deepEqual(film.notes,[]);
  assert.equal(film.at('K',9),330);
});
