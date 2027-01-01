const test = require('node:test'), assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports: {} };
new Function('module', 'globalThis', 'Path2D', bundle())(mod, {}, class {
  moveTo() {} lineTo() {} closePath() {}
});
const { motion } = mod.exports;
const ctx = { save() {}, restore() {}, rotate() {}, scale() {}, translate() {} };
const angle = a => Math.acos(Math.cos(Math.atan2(a.w[1]-a.e[1], a.w[0]-a.e[0]) - a.abs*Math.PI/180))*180/Math.PI;
const arms = (clip, t) => clip.draw(ctx,t,{measureOnly:true}).p.out.A;

test('Folded elbows stay on a stable arc through oblique views',()=>{
  const review=require('../motion-lab/inspect.js');
  const check=(character,action,view)=>{
    const clip=motion.create({character,action,view,fps:30});
    const jumps=review.scan(clip,ctx,30).flags.filter(f=>f.kind.startsWith('Elbow'));
    assert.deepEqual(jumps,[],[character,action,view].join(' '));
  };
  for(const view of [.65,.67,.68,.70,.75]) {
    for(const action of ['clap','namaste','bow']) check('juno',action,view);
  }
  for(const character of ['asuraking','asura2']) check(character,'think',0);
});

test('paired wrists leave room for the elbows without moving the center of the palms sideways', () => {
  for (const character of Object.keys(mod.exports.people())) for (const action of ['namaste','bow','clap']) {
    const o = { character, action, view:49/90, fps:30, duration:3 };
    const c = motion.create(o), raw = motion.create({ ...o, correctives:false });
    const a = arms(c,1.5), b = arms(raw,1.5);
    for (const key of ['armN','armF']) {
      assert.ok(angle(a[key]) < 57, [character,action,key,angle(a[key])].join(' '));
      assert.ok(Math.abs(a[key].w[0]-b[key].w[0]) < 1e-6);
    }
    assert.ok(Math.abs(a.armN.w[1]-a.armF.w[1]) < 1e-5);
  }
});

test('the seated hand, chin, cup and orange keep their fitted contact positions', () => {
  for (const action of ['think','sitexplain','drink','give']) for (const view of [0,.55,1]) {
    const clip = motion.create({ action, view, character:'juno', fps:30 });
    for (let i=0; i<=90; i++) {
      const t = i*clip.duration/90;
      const p = clip.sample(t).p, a = arms(clip,t).armF;
      if (!a.contact && !a.tied) continue;
      if (a.contact) {
        assert.deepEqual(a.contact.pads,p.armF.contact.pads);
        assert.ok(a.contact.gap < 1e-7);
      }
      if (a.tied === 1 || a.contact) assert.ok(Math.hypot(a.w[0]-p.armF.w[0],a.w[1]-p.armF.w[1]) < 1e-6);
    }
  }
});
