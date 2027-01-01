const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {bundle}=require('../tools/cartoon-build.cjs');
const mod={exports:{}};
new Function('module','globalThis','Path2D',bundle())(mod,{},class{moveTo(){} lineTo(){} closePath(){}});
const {motion,people,film}=mod.exports;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test('A pickup grasps before lifting, returns the cup to its mark and releases',()=>{
  assert.throws(()=>motion.create({action:'wave',pickup:true}),/pickup/);
  assert.throws(()=>motion.create({action:'drink',pickup:true,locks:['far']}),/free far arm/);
  for(const character of Object.keys(people())) for(const view of [0,.5,1]){
    const clip=motion.create({action:'drink',character,view,pickup:true,fps:30,duration:4});
    const start=clip.sample(0).p;
    const dock=[start.dock.x,start.dock.y];
    let prev,drank=false;
    for(let i=0;i<=120;i++){
      const p=clip.sample(i/30).p, a=p.armF, c=a.contact;
      assert.equal(p.dock.held,!c.hideItem);
      if(i<=21 || i>=99) assert.ok(dist(c.center,dock)<1e-6,character);
      if(!p.dock.held) assert.ok(c.amount<1);
      if(c.engaged) {
        assert.ok(dist(c.lip,c.rim)<1e-6 && p.dock.held);
        drank=true;
      }
      if(prev) assert.ok(dist(prev,a.w)<48*clip.B.arm,character+' '+i);
      prev=a.w;
    }
    assert.ok(drank);
    assert.deepEqual(clip.sample(0).p,start);
  }
});

test('The river film includes one ownership change and a walk away',()=>{
  const f=film(fs.readFileSync(path.join(__dirname,'../src-cartoon/river.char'),'utf8'));
  assert.deepEqual(f.problems,[]);
  assert.equal(f.duration,15);
  const owners=[];
  for(let i=0;i<450;i++){
    const x=f.transfers(i/30)[0];
    if(x && owners.at(-1)!==x.owner) owners.push(x.owner);
  }
  assert.deepEqual(owners,['K','J']);
  assert.ok(f.at('K',15)<f.at('K',12)-500);
});
