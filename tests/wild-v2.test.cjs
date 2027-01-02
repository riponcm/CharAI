// Animals that react to each other: walking backwards, turning round, looking back, the snake's strike, a hand on a dog's head, and the v2-wild films.
const { repo, filesIn } = require('../tools/paths.cjs');
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(), P = lib.puppets, Q = globalThis.CharQuad;
const film = src => { const F = CharStage.compile(CharScript.parse(`film "x" 12s\nstage width=9000 ground=500 scale=68\n${src}`), lib); assert.deepEqual((F.diagnostics || []).filter(d => d.severity === 'error'), []); return F; };
// the numbers and the environment each named animal is drawn with at time t
function drawn(F, name, t) { const D = P[name], keep = D.render; let out = null; D.render = (p, tt, env) => { out = { p, env }; return ''; }; try { F.frame(t); } finally { D.render = keep; } return out; }
const FOUR = ['dog', 'cat', 'tiger', 'lion', 'bear', 'deer', 'zebra', 'camel', 'lamb'];

for (const n of FOUR.concat('elephant')) test(`${n} walks backwards: same facing, planted feet still, never fewer than two feet down`, () => {
  const F = film(`puppet A = ${n} at 3000\n0.5 A: back(to=2750)`), U = F.puppets[0], down = [], order = []; let prev = null;
  for (let t = 0.5; t < 3; t += 1 / 60) {
    const { p, env } = drawn(F, n, t), x = U.pos(t).x; assert.equal(env.facing, 1, `${n} turned round at ${t}`);
    const w = p.f.map(q => [x + q[0], q[1] > -0.01]); down.push(w.filter(q => q[1]).length);
    if (prev) w.forEach((q, i) => { if (q[1] && prev[i][1]) assert.ok(Math.abs(q[0] - prev[i][0]) < 1.2, `${n} foot ${i} slides ${(q[0] - prev[i][0]).toFixed(2)} px at ${t.toFixed(2)}`); if (q[1] && !prev[i][1]) order.push(i); });
    prev = w;
  }
  assert.ok(U.pos(3).x < 2990, n + ' did not move back'); assert.ok(Math.min(...down) >= 2, `${n}: ${Math.min(...down)} feet down`);
  // footfall: far front, near hind, near front, far hind (a forward walk played the other way)
  const NEXT = { 1: 2, 2: 0, 0: 3, 3: 1 }, mid = order.slice(1, 6); assert.ok(mid.length >= 3, `${n} took ${order.length} steps`);
  for (let i = 1; i < mid.length; i++) assert.equal(mid[i], NEXT[mid[i - 1]], `${n} footfall ${order}`);
});
test('legs keep their length, and planted feet stay on the ground, in every gait of the new look', () => {
  for (const n of FOUR) for (const g of ['walk', 'trot', 'gallop', 'bound', 'flee', 'chase']) {
    const D = P[n], B = D.body; if (!D.states[g]) continue;
    const F = film(`puppet A = ${n} at 1000\n0.5 A: ${g}(to=${g === 'walk' ? 1700 : 3000})`);
    for (let t = 0.5; t < 3.5; t += 1 / 30) {
      const { p } = drawn(F, n, t), q = Q.fitLegs(B, p);
      for (let i = 0; i < 4; i++) {
        const J = Q.legJoints(B, q, i), ls = i < 2 ? B.fl : B.hl, l = Math.hypot(J.mid[0] - J.paw[0], J.mid[1] - J.paw[1]);
        assert.ok(l < ls[2] * 1.03, `${n} ${g} leg ${i} is ${(l / ls[2]).toFixed(2)} of its length at ${t.toFixed(2)}`);
        if (p.f[i][1] > -0.01) assert.ok(q.f[i][1] > -0.15 * B.leg, `${n} ${g} planted foot ${i} is pulled ${(-q.f[i][1]).toFixed(1)} px off the ground at ${t.toFixed(2)}`);
      }
    }
  }
});
test('turning round is never one frame: the new look comes round through a front view, a flat drawing narrows', () => {
  for (const n of Object.keys(P).filter(k => P[k].look === 'v2' && P[k].turnView)) {
    const F = film(`puppet A = ${n} at 1000\n1 A: turn()`), v = [0.6, 0.9, 0.99, 1.01, 1.08, 1.5].map(t => drawn(F, n, t).env);
    assert.ok(!v[0].view && !v[5].view, n + ' is turned while standing'); assert.ok(v[1].view > 0.1 && v[1].view < 0.95, `${n} jumps: ${v[1].view}`);
    assert.ok(v[2].view > 0.85 && v[3].view > 0.85, n + ' changes side while seen from the side'); assert.equal(v[2].facing, 1); assert.equal(v[3].facing, -1);
  }
  for (const n of ['snake', 'classic-dog']) { const F = film(`puppet A = ${n} at 1000\n1 A: turn()`), k = t => { const m = [...F.frame(t).matchAll(/<g transform="scale\((0?\.\d+) 1\)">/g)]; return m.length ? +m[0][1] : 1; }; assert.ok(k(0.99) < 0.4 && k(1.01) < 0.4, n + ' does not narrow'); assert.equal(k(1.6), 1); }
});
test('looking at something behind turns the head round over the shoulder', () => {
  const g = (n, x) => { const F = film(`puppet B = bird at ${x}\npuppet A = ${n} at 1000\n0.3 A: look(at=B)`); return drawn(F, n, 2).p.glance; };
  for (const n of ['deer', 'cat', 'elephant']) assert.ok(g(n, 500) > 45 && g(n, 500) > g(n, 1600) + 30, n + ' does not look back');
});
test('the snake winds up, lunges past, and comes back', () => {
  const W = P.snake.body.strike, F = film(`puppet B = frog at 1120\npuppet A = snake at 1000\n0 A: rear()\n3 A: strike(at=B)`), at = t => drawn(F, 'snake', t + 2).p, nose = t => at(t).pts[0];
  assert.ok(W >= 0.25, 'no wind-up'); assert.ok(!P['classic-snake'].body.strike, 'the classic snake changed');
  const wind = nose(1 + W * 0.95), out = nose(1 + W + 0.12), back = nose(1 + W + 0.75);
  assert.ok(out > wind + 60, `no lunge: ${wind} to ${out}`); assert.ok(back < out - 40, `no recoil: ${out} to ${back}`);
  for (const e of [0.07, 0.15, 0.22]) assert.ok(at(1 + W + e).jaw > 0.6, 'the mouth is shut in the lunge, ' + e); assert.ok(at(1 + W + 0.6).jaw < 0.1, 'the mouth stays open');
});
test('a hand strokes the dog\'s head, back and forth, and stays on it', () => {
  const dir = repo('stories/scenes/actions'); for (const f of fs.readdirSync(dir)) require(path.join(dir, f));
  const D = P.dog, F = CharStage.compile(CharScript.parse(fs.readFileSync(repo('stories/scenes/wild-dog-child.char'), 'utf8')), lib), keep = D.pose;
  let gap = [], along = [], ctx0 = null; D.pose = (s, since, t, ctx) => { ctx0 = ctx; return keep(s, since, t, ctx); };
  try { for (let t = 2.9; t < 5; t += 0.1) { F.frame(t); const hand = ctx0.place('Mia.hand'), c = D.crown('sit', t), sc = ctx0.scale; gap.push(Math.hypot(hand[0] - (ctx0.x + ctx0.facing * sc * c[0]), hand[1] - (ctx0.y + sc * c[1]))); along.push(hand[0]); } } finally { D.pose = keep; }
  assert.ok(Math.max(...gap) < 26, 'hand to crown, px: ' + gap.map(g => g.toFixed(1)));   // brow to nape
  assert.ok(Math.max(...along) - Math.min(...along) > 12, 'the hand does not move'); const turns = along.slice(2).filter((x, i) => (along[i + 1] - along[i]) * (x - along[i + 1]) < 0).length; assert.ok(turns >= 3, turns + ' turns');
});
test('a herd does not blink as one', () => {
  const F = film('puppet A = zebra at 1000\npuppet B = zebra at 1300 scale=0.8\n0 A: gallop(to=3000)\n0 B: gallop(to=3300)'), D = P.zebra, keep = D.pose; let one = 0, both = 0, seen = [];
  D.pose = (...a) => { const p = keep(...a); seen.push(p.blink > 0.3); return p; };
  try { for (let t = 0; t < 8; t += 0.04) { seen = []; F.frame(t); const n = seen.filter(Boolean).length; if (n >= 2) both++; else if (n) one++; } } finally { D.pose = keep; }
  assert.ok(one > 6 && both < 3, one + ' alone, ' + both + ' together');
});
test('chase(lead=0.5): the camera looks between the hunter and its prey', () => {
  const cam = lead => { const F = film(`puppet A = deer at 1300\npuppet B = tiger at 1000\n0 A: flee(from=B, speed=700, for=3)\n0 B: chase(A, speed=650, for=3${lead})\n0 cam: follow(B, over=0.1)`), x = n => F.puppets.find(u => u.name === n).pos(2.5).x, m = /translate\((-?[\d.]+) -?[\d.]+\)">/g, s = F.frame(2.5), all = [...s.matchAll(/scale\([\d.]+\) translate\((-?[\d.]+) /g)].map(q => -q[1]); return { a: x('A'), b: x('B'), all }; };
  const p = cam(''), q = cam(', lead=0.5'), mid = (q.a + q.b) / 2; assert.ok(p.all.some(v => Math.abs(v - p.b) < 2), 'plain follow'); assert.ok(q.all.some(v => Math.abs(v - mid) < 2), `${q.all} is not ${mid}`);
});
test('a bird can land above the ground', () => { const F = film(`puppet A = bird at 1000\n0.5 A: fly(to=1300, up=200, arc=120)`), U = F.puppets[0]; assert.equal(U.pos(4).y, 300); assert.equal(U.pos(4).x, 1300); assert.ok(Math.min(...[0.8, 1, 1.2, 1.4].map(t => U.pos(t).y)) < 290); });
test('the wild films compile without errors and last 5 s or less', () => {
  const dirs = filesIn('scenes').filter(d => /^wild-.*[.]char$/.test(d)); assert.ok(dirs.length >= 8, dirs.join());
  for (const d of dirs) { const F = CharStage.compile(CharScript.parse(fs.readFileSync(repo('scenes', d), 'utf8')), lib); assert.deepEqual((F.diagnostics || []).filter(x => x.severity === 'error'), [], d); assert.ok(F.duration <= 5.001, d); assert.ok(F.puppets.length >= 1); assert.ok(!/NaN|undefined/.test(F.frame(F.duration * 0.6)), d); }
});
