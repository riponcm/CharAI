const test = require('node:test'), assert = require('node:assert/strict');
const { bundle } = require('../tools/cartoon-build.cjs');
const mod = { exports:{} };
new Function('module','globalThis','Path2D',bundle())(mod,{},class {
  moveTo() {} lineTo() {} closePath() {}
});
const { motion, kit:{ CAST, MotionAct:A, POSES, fit } } = mod.exports;

test('the shoulders alternate and the gaze leads the answering hand across the cast', () => {
  for (const [character,C] of Object.entries(CAST)) {
    const clip = motion.create({ character, action:'explain', duration:4, fps:120 });
    const gather = clip.sample(.24).p;
    const first = clip.sample(.7).p, second = clip.sample(2.02).p;
    const glance = clip.sample(1.8).p.head.eye;
    const returned = clip.sample(2.76).p.head.eye;
    assert.ok(gather.neck[0] < fit(C,POSES.stand).neck[0],character);
    assert.ok(first.armF.lift > first.armN.lift,character);
    assert.ok(second.armN.lift > second.armF.lift,character);
    assert.ok(glance.py > returned.py,character);
    assert.ok(second.head.jaw > clip.sample(2.76).p.head.jaw,character);
    assert.deepEqual(clip.sample(2.02).p,second);
  }
});

test('short lines omit the second accent and sustained lines allow a nod', () => {
  for (const action of ['explain','sitexplain','listen','whisper','shrug']) {
    const short = A.phrase(CAST.juno, action, .56, { duration:.4 });
    const held = A.phrase(CAST.juno, action, .56, { duration:4 });
    assert.equal(short.syllable,0,action);
    assert.ok(held.syllable > 0,action);
  }
});

test('conversation respects all locks, knees and wrist contacts', () => {
  const C = CAST.juno, standing = fit(C,POSES.stand), seated = fit(C,POSES.sit);
  const locks = ['legs','torso','near','far','head'];
  for (const action of ['explain','listen','whisper','shrug','point']) {
    const p = A.sample(C,action,1.5,{locks});
    for (const k of ['armN','armF','legN','legF','hip','neck','head','bend'])
      assert.deepEqual(p[k],standing[k],action + ' ' + k);
  }
  for (const t of [.2,.8,1.5,2.5]) {
    const p = A.sample(C,'sitexplain',t);
    for (const k of ['armF','legN','legF','hip']) assert.deepEqual(p[k],seated[k]);
  }
  for (const action of ['drink','give','namaste','wave'])
    assert.equal(A.phrase(C,action,.4),null);
  assert.equal(A.phrase(C,'point',.4,{ target:[220,-600] }),null);
});
