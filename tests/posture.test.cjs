// People stand and walk like people: ear, shoulder, hip, knee and ankle near one upright line, legs almost straight.
// Measured on the joints as drawn (the _marks hook), not on the pose numbers.
const { filesIn } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine();
const Rig = globalThis.CharRig, Body = globalThis.CharBody;

const people = filesIn('skins').filter(f => f.endsWith('.js') && !/^classic/.test(f)).map(f => f.slice(0, -3));
const ALWAYS = ['kai', 'vera', 'gran', 'oldman', 'otto', 'bigman', 'tot', 'wizard', 'stickman', 'krishna'];
const picked = people.filter((n, i) => ALWAYS.includes(n) || i % 6 === 0);
const len = v => Math.hypot(...v), sub = (a, b) => a.map((v, i) => v - b[i]);
const bend = l => { const a = sub(l.knee, l.hip), b = sub(l.ank, l.knee); return Math.acos(Math.min(1, a.reduce((t, v, i) => t + v * b[i], 0) / len(a) / len(b))) * 180 / Math.PI; };
const film = lines => CharStage.compile(CharScript.parse(['film "t" 16s', 'stage width=6000 ground=600 scale=100', ...lines].join('\n') + '\n'), lib);

test('standing and walking: nobody is hunched, no knee stays bent', () => {
  for (const name of picked) {
    const F = film([`actor A = skin ${name} at 800`, '2.0 A: walk(to=1700)']), X = F.actors[0], ch = Rig.skinCharacter(X.skin);
    const at = t => { const s = X.perf.sample(t); return Body.draw(ch, Object.assign({}, s, { _marks: m => ({ legs: m.legs, head: m.headC, S: m.S }) })); };
    for (const t of [0.3, 0.9, 1.5]) {
      const q = at(t), mid = (q.legs[0].ank[0] + q.legs[1].ank[0]) / 2;
      for (const l of q.legs) assert.ok(bend(l) < 14, `${name} stands with a knee bent ${bend(l).toFixed(0)} degrees`);
      assert.ok(Math.abs(q.legs[0].ank[0] - q.legs[1].ank[0]) < 0.06 * q.S.h, `${name} stands with one foot far in front`);
      assert.ok((q.head[0] - mid) / q.S.h < 0.12, `${name}'s head hangs ${((q.head[0] - mid) * 100).toFixed(0)} cm in front of the feet`);
    }
    const mids = [];
    for (let t = 3; t < 5; t += 1 / 60) { const q = at(t); for (const l of q.legs) if (l.ank[1] < q.S.ank * 1.06 && Math.abs(l.ank[0] - l.hip[0]) < 0.05 * q.S.leg) mids.push(bend(l)); }
    if (mids.length) assert.ok(mids.reduce((a, b) => a + b, 0) / mids.length < 19, `${name} walks on bent knees`);
  }
});

test('talking: no nod is cut off and no listener jumps when the next person speaks', () => {
  const F = film(['actor A = skin kai at 300', 'actor B = skin vera at 700', 'actor C = skin gran at 1100',
    '0.5 A: say("Good morning everybody, what a wonderful bright day this is, don\'t you think so?")',
    '5.0 B: say("Yes it is! I really love it when the sun comes out after all of that rain.")',
    '9.5 C: say("Now stop talking and come inside, both of you, the tea is getting cold.")']);
  for (const X of F.actors) {
    let p = null;
    for (let i = 1; i < 15 * 60; i++) {
      const s = X.perf.sample(i / 60), q = s.pose, v = [(q.headTilt + q.neck) * 180 / Math.PI, s.x + q.root[0] * 100 + Math.sin(q.spineLean || 0) * 130];
      if (p) {
        assert.ok(Math.abs(v[0] - p[0]) < 2.4, `${X.name}'s head snaps ${Math.abs(v[0] - p[0]).toFixed(1)} degrees at ${(i / 60).toFixed(2)}`);
        assert.ok(Math.abs(v[1] - p[1]) < 1.5, `${X.name}'s body jumps ${Math.abs(v[1] - p[1]).toFixed(1)} cm at ${(i / 60).toFixed(2)}`);
      }
      p = v;
    }
  }
});
