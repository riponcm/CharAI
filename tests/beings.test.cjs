// The sixteen newer creatures: planted feet stay put, legs reach the ground, wings open when they should, and every state draws.
const test = require('node:test'), assert = require('node:assert'), { loadEngine } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(), P = lib.puppets;
const film = src => { const F = CharStage.compile(CharScript.parse(`film "x" 12s\nstage width=9000 ground=500 scale=68\n${src}`), lib); assert.deepEqual((F.diagnostics || []).filter(d => d.severity === 'error'), []); return F; };
function drawn(F, name, t) { const D = P[name], keep = D.render; let out = null; D.render = (p, tt, env) => { out = { p, env }; return ''; }; try { F.frame(t); } finally { D.render = keep; } return out; }
const FOUR = ['panda', 'fox', 'wolf', 'capybara', 'shiba', 'orangecat', 'unicorn', 'bison', 'axolotl', 'dragon', 'babydragon'], TWO = ['trex', 'penguin', 'duck', 'turkey'], ALL = [...FOUR, ...TWO, 'phoenix'];

test('all sixteen are there, in the new look, with a front view', () => { for (const n of ALL) { assert.ok(P[n], n); assert.equal(P[n].look, 'v2'); assert.ok(P[n].turnView, n); } });

for (const n of [...FOUR, ...TWO]) for (const dir of [1, -1]) test(`${n}: planted feet do not slide, facing ${dir > 0 ? 'right' : 'left'}`, () => {
  for (const g of ['walk', 'trot', 'run', 'gallop', 'bound', 'stalk']) {
    if (!P[n].states[g] || P[n].states[g].travel !== 'ground') continue; const sp = P[n].states[g].speed, F = film(`puppet A = ${n} at 4000 facing ${dir > 0 ? 'right' : 'left'}\n0.5 A: ${g}(to=${4000 + dir * Math.round(sp * 2.2)})`), U = F.puppets[0]; let prev = null, worst = 0, when = 0, none = 0;
    for (let t = 0.5; t < 5; t += 1 / 60) {
      const { p, env } = drawn(F, n, t), x = U.pos(t).x, w = p.f.map(q => [x + env.facing * q[0], q[1] > -0.01]);
      if (prev) w.forEach((q, i) => { if (q[1] && prev[i][1]) { const d = Math.abs(q[0] - prev[i][0]); if (d > worst) { worst = d; when = t; } } }); if (!w.some(q => q[1])) none++; prev = w;
    }
    assert.ok(worst < Math.max(1.2, sp / 60 * 0.12), `${n} ${g}: a planted foot slides ${worst.toFixed(2)} px at ${when.toFixed(2)}`); if (g === 'walk') assert.equal(none, 0, n + ' leaves the ground while walking');
  }
});
test('two legs: the feet come back under the body, and the legs always reach them', () => {
  for (const n of TWO) for (const g of ['walk', 'run']) {
    const D = P[n], B = D.body, F = film(`puppet A = ${n} at 1000\n0.5 A: ${g}(to=${1000 + Math.round(D.states[g].speed * 2.5)})`);
    for (let t = 0.5; t < 5.5; t += 1 / 30) { const { p } = drawn(F, n, t); if (B.feet === 'claw') p.f.forEach((f, i) => { const am = (108 - f[2]) * Math.PI / 180, h = [f[0] + Math.cos(am) * B.leg[2], f[1] - Math.sin(am) * B.leg[2]], d = Math.hypot(h[0] - p.hx, h[1] - p.hy); assert.ok(d < (B.leg[0] + B.leg[1]) * 1.02, `${n} ${g}: leg ${i} is ${(d / (B.leg[0] + B.leg[1])).toFixed(2)} of its length at ${t.toFixed(2)}`); }); }
    const { p } = drawn(F, n, 6); p.f.forEach((f, i) => assert.ok(Math.abs(f[0] - B.stance[i] * B.hip) < 0.09 * B.hip && f[1] > -0.01, `${n} stops with foot ${i} at ${f[0].toFixed(1)}`));
  }
});
test('dragons fold their wings to walk and open them to roar and fly', () => {
  for (const n of ['dragon', 'babydragon']) { const at = (a, t) => drawn(film(`puppet A = ${n} at 1000\n0.5 A: ${a}`), n, t).p.wing; assert.ok(at('walk(to=1500)', 1.4) < 0.15, n); assert.ok(at(`${P[n].states.roar ? 'roar' : 'chirp'}()`, P[n].states.roar ? 1.3 : 0.8) > 0.5, n); assert.ok(at('fly(to=2500)', 2) > 0.8, n); }
});
test('every state of every new creature draws, both ways round', () => {
  for (const n of ALL) for (const s of Object.keys(P[n].states)) for (const f of ['right', 'left']) {
    const tr = P[n].states[s].travel, F = film(`puppet A = ${n} at 3000 facing ${f}\n0.4 A: ${s}(${tr ? 'to=' + (f === 'right' ? 3600 : 2400) : ''})`);
    for (const t of [0.5, 0.9, 1.6]) { const svg = F.frame(t); assert.ok(svg.length > 20000, `${n} ${s} draws ${svg.length} characters`); assert.ok(!/NaN|Infinity|undefined/.test(svg), `${n} ${s} ${f} at ${t} has a bad number`); }
  }
});
