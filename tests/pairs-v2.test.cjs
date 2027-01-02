// node --test tests/pairs-v2.test.cjs : the paired actions on people with look: 'v2' (docs/other-styles/PAIRS.md, section 7), over
// pairs of very different sizes. Everything is measured on the body as drawn (src/core/body.js): no missing values, hands
// on their target, air between the faces outside a hug, planted feet still, a natural distance at the end.
const { repo, filesIn } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine();
for (const f of filesIn('extras', 'props')) vm.runInThisContext('(function (module, exports, require) {' + fs.readFileSync(repo('extras', 'props', f), 'utf8') + '\n})').call(globalThis);
lib.props = Object.assign({}, globalThis.CharProps, lib.props || {});
const Rig = globalThis.CharRig, Body = globalThis.CharBody;

const ACTS = ['hug', 'handshake', 'highfive', 'pat', 'shove', 'give', 'throwto', 'punchblock', 'punchfall'];
const PROP = { give: 'loaf', throwto: 'ball' };
const SIZES = [['vera', 'zuri'], ['bram', 'mia'], ['baker', 'toddler'], ['tot', 'tallwoman'], ['gramps', 'gran'], ['titan', 'kai'], ['finn', 'bigman'], ['duchess', 'captain']];

function play(act, a, b) {
  const pr = PROP[act], P = CharScript.parse([`film "t" 20s`, 'stage width=5000 ground=600 scale=60', pr ? `prop ${pr}` : '', `actor A = skin ${a} at 700`, `actor B = skin ${b} at 1060 facing left`,
    pr ? `0 A: hold(prop=${pr}, how=side, quick=1)` : '', `0.4 A: ${act}(with=B${pr ? ', prop=' + pr : ''})`].join('\n') + '\n');
  const F = CharStage.compile(P, lib), [A, B] = F.actors;
  return { F, A, B, t0: A.events.find(e => e.action === act + '.a').t, end: Math.max(...P.statements.filter(s => s.kind === 'actor').map(s => s.end)) };
}
// the head as drawn: its middle and radius (skull and cheeks, without hat and hair), and the palms' wrists
const drawn = (X, s) => Body.draw(Rig.skinCharacter(X.skin), Object.assign({}, s, { _marks: m => ({ c: m.P(m.headC), r: m.S.R * m.px, wr: m.arms.map(a => m.P(a.wr)), hand: 0.2 * m.S.hand * m.px }) }));
const HIT = ['shove', 'punchfall'];   // the partner flies off, so only the moment of the hit counts

for (const [a, b] of SIZES) for (const act of ACTS) {
  test(`${act}: ${a} with ${b}: hands arrive, faces stay clear, feet stay planted`, () => {
    const { F, A, B, t0, end } = play(act, a, b), name = `${act} ${a}+${b}`;
    assert.deepStrictEqual(F.diagnostics.filter(d => d.severity === 'error').map(d => d.message), []);
    const err = {}, feet = new Map(); let air = Infinity, last = 0, worst = 0, at = 0, n = 0;
    for (let t = 0; t <= end + 0.5; t += 1 / 30, n++) {
      const sa = A.sample(t), sb = B.sample(t);
      for (const [X, s] of [[A, sa], [B, sb]]) {
        const j = X.joints(t);
        assert.ok(!/null/.test(JSON.stringify(j)), `${name}: a joint of ${X.name} has no value at ${t.toFixed(2)}`);   // NaN prints as null
        for (const c of s.contactErr || []) if (c.w > 0.99) (err[X.name + ' ' + c.side + ' ' + c.at] = err[X.name + ' ' + c.side + ' ' + c.at] || []).push(c.err);
        const p = feet.get(X);   // a planted foot (heel or toe on the ground in both frames) does not travel; turning round swaps them
        if (p && p.f === s.facing) for (const side of ['near', 'far']) for (const k of ['heel', 'toe']) { const u = p.j.feet[side][k], v = j.feet[side][k]; if (Math.abs(u[1] - F.ground(u[0])) < 0.5 && Math.abs(v[1] - F.ground(v[0])) < 0.5 && Math.abs(v[0] - u[0]) > worst) { worst = Math.abs(v[0] - u[0]); at = t; } }
        feet.set(X, { j, f: s.facing });
      }
      if (t > t0) {   // clear air between the two heads, in their mean head width
        const p = drawn(A, sa), q = drawn(B, sb);
        last = (Math.hypot(p.c[0] - q.c[0], p.c[1] - q.c[1]) - p.r - q.r) / (p.r + q.r); air = Math.min(air, last);
      }
      if (n % 10 === 0) assert.ok(!/NaN|undefined|Infinity/.test(F.frame(t)), `${name}: the picture has a missing value at ${t.toFixed(2)}`);
    }
    if (act !== 'throwto') assert.ok(Object.keys(err).length, `${name}: no hand ever reached the partner`);
    if (HIT.includes(act)) assert.ok(Math.min(...Object.values(err).flat()) < 0.15, `${name}: the hit stops ${Math.min(...Object.values(err).flat()).toFixed(2)} heads short`);
    else for (const k of Object.keys(err)) assert.ok(Math.max(...err[k]) < 0.3, `${name}: ${k} is ${Math.max(...err[k]).toFixed(2)} heads off`);
    if (act === 'hug') assert.ok(air > -0.35, `${name}: one head covers the other (${air.toFixed(2)})`);
    else assert.ok(air > (act === 'pat' ? 0.03 : 0.08), `${name}: the faces come within ${air.toFixed(2)}`);
    assert.ok(last > 0.4, `${name}: they end ${last.toFixed(2)} apart`);
    assert.ok(worst < 2.5, `${name}: a planted foot slides ${worst.toFixed(1)} px at ${at.toFixed(2)}`);
  });
}

test('a handshake clasps two right hands, a high five meets two palms; both ways round', () => {
  for (const act of ['handshake', 'highfive']) for (const flip of [0, 1]) {
    const P = CharScript.parse(['film "t" 20s', 'stage width=5000 ground=600 scale=60', `actor A = skin otto at ${flip ? 1060 : 700}${flip ? ' facing left' : ''}`, `actor B = skin rosa at ${flip ? 700 : 1060}${flip ? '' : ' facing left'}`, `0.4 A: ${act}(with=B)`].join('\n') + '\n');
    const [A, B] = CharStage.compile(P, lib).actors; let met = 0;
    for (let t = 0.4; t < 6; t += 0.05) {
      const s = [A, B].map(X => X.sample(t)), g = s.map(q => Object.entries(q.pose.grab || {}).filter(e => e[1].w > 0.99));
      if (!g[0].length || !g[1].length) continue;
      met++;
      s.forEach((q, i) => assert.strictEqual(g[i][0][0], (q.facing || 1) > 0 ? 'near' : 'far', `${act}: ${i ? 'B' : 'A'} uses the left hand`));   // facing right, the right hand is the near one
      const d = [A, B].map((X, i) => drawn(X, s[i])), w = d.map((m, i) => m.wr[g[i][0][0] === 'near' ? 0 : 1]);
      assert.ok(Math.hypot(w[0][0] - w[1][0], w[0][1] - w[1][1]) < 1.1 * (d[0].hand + d[1].hand), `${act}: the hands do not meet at ${t.toFixed(2)}`);
    }
    assert.ok(met > 2, act + ': the hands never met');
  }
});

test('a v2 person and a classic one still play every pair', () => {
  for (const act of ACTS) for (const [a, b] of [['mia', 'classic-baker'], ['classic-captain', 'kai']]) {
    const { F, A, B, end } = play(act, a, b);
    assert.deepStrictEqual(F.diagnostics.filter(d => d.severity === 'error').map(d => d.message), [], act);
    for (let t = 0; t <= end; t += 0.2) for (const X of [A, B]) assert.ok(!/null/.test(JSON.stringify(X.joints(t))), `${act} ${a}+${b} at ${t.toFixed(1)}`);
  }
});

test('v2 frames are the same in any seek order', () => {
  const ts = [0.8, 1.6, 2.2, 3.1, 4], one = play('hug', 'bram', 'mia').F, two = play('hug', 'bram', 'mia').F;
  const fwd = ts.map(t => one.frame(t)), rev = ts.slice().reverse().map(t => two.frame(t)).reverse();
  assert.deepStrictEqual(rev, fwd);
});
