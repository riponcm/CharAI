// node --test tests/hopper.test.cjs : the leaper (src/hopper.js) and the frog puppet.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(path.join(ROOT, 'films', 'demo'));
const H = globalThis.CharHopper;
const frog = () => lib.puppets.frog;

// one jump from x=0 to x=D starting at t=0, the stage's way (x through ease), sampled every 1/240 s
function run(kind, D, args = {}) {
  const def = frog(), sd = def.states[kind], n = Math.max(1, Math.round(D / sd.stepLength));
  const m = { t0: 0, t1: n * sd.step, from: [0, 560], to: [D, 560], n, step: sd.step };
  const out = [];
  for (let i = 0; i <= Math.round(m.t1 * 240); i++) {
    const t = i / 240, x = D * def.ease(t / m.t1, m, [m]);
    const p = def.pose(kind, t, t, { x, y: 560, facing: 1, scale: 1, moves: [m], args });
    const w = q => [q[0] + x, q[1]];   // to world (h up)
    out.push({ t, x, hip: w(p.H), psi: p.psi, sq: p.sq, toe: w(p.hind[2]), ankle: w(p.hind[1]), knee: w(p.hind[0]), wrist: w(p.front[1]) });
  }
  return { def, m, out, K: H.KIND[kind] };
}

test('leap: anticipation crouch, toes planted in the push, full extension, a ballistic arc', () => {
  const { def, out, K } = run('leap', 300), B = def.body, sit = out[0];
  const phase = t => t < K.ta ? 'a' : t < K.ta + K.tp ? 'p' : t < K.ta + K.tp + K.tf ? 'f' : 'l';
  const A = out.filter(s => phase(s.t) === 'a'), P = out.filter(s => phase(s.t) === 'p'), F = out.filter(s => phase(s.t) === 'f');
  // anticipation: the hip goes down and x does not move
  assert.ok(A[A.length - 1].hip[1] < sit.hip[1] - 0.05 * B.length, 'no crouch before the leap');
  for (const s of A) assert.ok(Math.abs(s.x) < 1e-6, 'the body slid during the crouch');
  // push: the toes stay where they were; the heel lifts only after the hip has moved
  for (const s of P) assert.ok(Math.abs(s.toe[0] - sit.toe[0]) < 0.15 && s.toe[1] < 0.05 * B.length, 'a toe slid in the push');
  assert.ok(P[0].ankle[1] < 0.06 * B.length && P[P.length - 1].ankle[1] > 0.2 * B.length, 'the heel should start flat and end lifted');
  // the legs open fully in the air
  const L = B.th + B.sh + B.ft, mid = F[Math.round(F.length * 0.45)];
  assert.ok(Math.hypot(mid.toe[0] - mid.hip[0], mid.toe[1] - mid.hip[1]) > 0.97 * L, 'hind legs not straight in the flight');
  // ballistic: steady x speed, height a parabola (constant second difference), apex in the middle
  const vx = F.slice(1).map((s, i) => (s.x - F[i].x) * 240);
  assert.ok(Math.max(...vx) - Math.min(...vx) < 0.02 * Math.max(...vx), 'x speed changes in the air');
  const top = F.reduce((a, s) => s.hip[1] > a.hip[1] ? s : a);
  assert.ok(top.hip[1] > sit.hip[1] + B.length, 'the arc is too low');
  assert.ok(Math.abs((top.t - F[0].t) / K.tf - 0.5) < 0.2, 'the apex is not near the middle of the flight');
  const J = H.plan(B, 'leap', 300, Math.min(2.6 * B.length, Math.max(0.6 * B.length, 0.28 * 300)));
  const hs = []; for (let i = 0; i <= 40; i++) hs.push(H.hipAt(B, J, K.ta + K.tp + K.tf * i / 40.0001).H[1]);
  const acc = hs.slice(2).map((h, i) => h - 2 * hs[i + 1] + hs[i]);
  assert.ok(Math.max(...acc) - Math.min(...acc) < 1e-6 && acc[0] < 0, 'the height is not a parabola');
  // the push leaves at about the flight speed (no braking at take-off)
  const vp = (P[P.length - 1].x - P[P.length - 2].x) * 240;
  assert.ok(vp > 0.6 * vx[0] && vp < 1.5 * vx[0], `push exit ${vp.toFixed(0)} px/s vs flight ${vx[0].toFixed(0)} px/s`);
});

test('leap landing: front feet first and planted, a squash, then sitting at the target', () => {
  const { def, out, K } = run('leap', 300), B = def.body;
  const tl = K.ta + K.tp + K.tf, Lnd = out.filter(s => s.t >= tl);
  const firstHand = out.find(s => s.t > K.ta + K.tp + 0.1 && s.wrist[1] < 0.05 * B.length);
  const firstToe = out.find(s => s.t > K.ta + K.tp + 0.1 && s.toe[1] < 0.03 * B.length);
  assert.ok(firstHand && firstToe && firstHand.t < firstToe.t - 0.03, 'the front feet must land before the hind feet');
  const w0 = Lnd[0].wrist[0];
  for (const s of Lnd) assert.ok(Math.abs(s.wrist[0] - w0) < 0.15, 'a planted hand slid');   // poses are rounded to 0.1 px
  assert.ok(Math.max(...Lnd.map(s => s.sq)) > 0.15, 'no squash on landing');
  const end = out[out.length - 1], sit = out[0];
  assert.ok(Math.abs(end.hip[0] - (sit.hip[0] + 300)) < 0.15 && Math.abs(end.hip[1] - sit.hip[1]) < 0.15 && Math.abs(end.psi - sit.psi) < 0.05, 'ends sitting at the target');
  assert.ok(Math.abs(end.toe[0] - (sit.toe[0] + 300)) < 0.15, 'the hind feet fold back to the sitting place');
});

test('hops: several small jumps, each lands and the legs open less than in a leap', () => {
  const { def, out, m } = run('hop', 130), B = def.body;
  assert.strictEqual(m.n, 2);
  const reach = s => Math.hypot(s.toe[0] - s.hip[0], s.toe[1] - s.hip[1]) / (B.th + B.sh + B.ft);
  const maxReach = Math.max(...out.map(reach));
  assert.ok(maxReach < 0.97, 'a small hop should not straighten the legs fully');
  const mid = out.reduce((a, s) => Math.abs(s.t - m.step) < Math.abs(a.t - m.step) ? s : a);
  assert.ok(Math.abs(mid.x - 65) < 0.5, 'the first hop lands half way');
  for (const s of out) assert.ok(s.toe[1] > -0.5 && s.knee[1] > -0.5, 'a foot or knee went under the ground');
});

test('croak inflates the throat; tongue reaches a target and comes back', () => {
  const def = frog(), ctx = { x: 400, y: 560, facing: 1, scale: 1, args: { times: 2 } };
  const sit = def.pose('sit', 1, 1, ctx), cr = def.pose('croak', 0.32, 1.32, ctx);
  assert.ok(cr.sac > 0.8 && sit.sac < 0.2);
  const tctx = Object.assign({}, ctx, { args: { at: 480 }, place: () => [480, 540] });
  const out = def.pose('tongue', 0.16, 1, tctx), back = def.pose('tongue', 0.55, 1, tctx);
  assert.ok(Math.hypot(out.tg[0] - 80, out.tg[1] - 20) < 3, 'the tongue tip should reach the target');
  assert.ok(back.tg[2] < 0.05);
});

test('frog: same frame for any seek order; every state checks', () => {
  const src = 'film "t" 5s\nstage width=1600 ground=560\npuppet Fern = frog at 300\n' +
    '0 Fern: croak(times=2)\n+0 Fern: hop(to=430, height=20)\n+0 Fern: leap(to=700)\n+0 Fern: crawl(to=740)\n+0 Fern: tongue(at=900)\n+0 Fern: look(at=200)\n';
  const P = CharScript.parse(src);
  assert.deepStrictEqual(CharScript.validate(P, lib).filter(d => d.severity === 'error'), []);
  const a = CharStage.compile(P, lib), b = CharStage.compile(CharScript.parse(src), lib);
  const times = [0.5, 1.6, 2.2, 3.0, 3.5, 4.2, 4.8];
  const fwd = times.map(t => a.frame(t));
  for (const i of [6, 2, 0, 4, 1, 5, 3]) assert.strictEqual(b.frame(times[i]), fwd[i], `seek order at ${times[i]}`);
});
