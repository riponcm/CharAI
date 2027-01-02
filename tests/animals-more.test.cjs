// node --test tests/animals-more.test.cjs : elephant (src/core/trunk.js), monkey (src/core/primate.js), flying bird (src/core/wing.js).
const { repo } = require('../tools/paths.cjs');
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(repo('stories/films', 'demo'));
const T = globalThis.CharTrunk, P = globalThis.CharPrimate, W = globalThis.CharWing, Q = globalThis.CharQuad;
const el = () => lib.puppets.elephant, mk = () => lib.puppets.monkey, eg = () => lib.puppets.eagle;
const steady = v => ({ x: 0, y: 0, facing: 1, path: t => ({ x: v * t, y: 0 }), moves: [{ t0: 0, t1: 1e3, from: [0, 0], to: [1e6, 0] }] });
const film = (body, len) => CharStage.compile(CharScript.parse(`film "t" ${len || 6}s\nstage width=2400 ground=600 scale=68\n${body}\n`), lib);

test('trunk: FABRIK reach puts the tip on a reachable target', () => {
  const lens = Array(10).fill(18), root = [0, -150];
  for (const tg of [[90, -40], [140, -120], [40, -20], [-30, -60]]) {
    const a = T.reach(root, lens, tg, Array(10).fill(-90));
    const pts = T.chain(root, a, lens), tip = pts[pts.length - 1];
    assert.ok(Math.hypot(tip[0] - tg[0], tip[1] - tg[1]) < 1, `tip ${tip} for ${tg}`);
  }
});

test('elephant reach(at=x): after the move the trunk tip is on the target', () => {
  const E = el(), sc = 1;
  const at = 1150, ctx = { x: 900, y: 600, facing: 1, scale: sc, args: { at }, place: v => [v, 600 - 60] };
  const p = E.pose('reach', 2.0, 2.0, ctx), F = E.frame(p), pts = T.chain(F.root, p.trunk, E.lens), tip = pts[pts.length - 1];
  const want = [(at - 900) / sc, -60];
  assert.ok(Math.hypot(tip[0] - want[0], tip[1] - want[1]) < 6, `tip ${tip.map(Math.round)} want ${want}`);
});

test('elephant: walk only (never all four feet off the ground), planted feet hold, the body barely bobs', () => {
  const B = el().body;
  assert.ok(Q.gaitAt(B, 3).w[0] > 0.99, 'even a charge is a walk');
  for (const v of [105, 240]) {
    const ctx = steady(v), seen = {};
    let ymin = 1e9, ymax = -1e9;
    for (let k = 120; k < 360; k++) {
      const t = k / 60, p = el().pose(v > 200 ? 'charge' : 'walk', t, t, ctx);
      assert.ok(p.f.some(f => f[1] === 0), `a foot is down at ${t}`);
      p.f.forEach((f, i) => {
        if (f[1] === 0) { const wx = f[0] + v * t; if (seen[i] !== undefined) assert.ok(Math.abs(wx - seen[i]) < 0.5, `foot ${i} slides at ${t}`); seen[i] = wx; }
        else seen[i] = undefined;
      });
      ymin = Math.min(ymin, p.sy); ymax = Math.max(ymax, p.sy);
    }
    if (v < 200) assert.ok(ymax - ymin < 0.03 * B.leg + 4, `shoulder bob ${ymax - ymin}`);
  }
});

test('wing beat: extended going down with the body rising, folded at the wrist coming up', () => {
  const d0 = W.beat(0.05), d1 = W.beat(0.45), mid = W.beat(0.26), up = W.beat(0.76);
  assert.ok(d0.e > mid.e && mid.e > d1.e, 'the wing sweeps down through the downstroke');
  assert.ok(d1.lift > d0.lift, 'the body rises during the downstroke');
  assert.ok(W.beat(0.95).lift < W.beat(0.6).lift, 'and sinks during the upstroke');
  assert.strictEqual(mid.down, 1); assert.strictEqual(up.down, 0);
  assert.ok(up.pm - up.pf > mid.pm - mid.pf + 80, 'the hand folds back at the wrist on the upstroke');
  assert.ok(up.spread < 0.5 && mid.spread === 1);
});

test('bird: takeoff lifts it off the ground and fly reaches height=', () => {
  const F = film('puppet A = classic-eagle at 200\n0.2 A: takeoff()\n+0 A: fly(to=700, height=200)\n+0 A: glide(to=1000)\n+0 A: land(to=1200)', 9);
  const def = eg(), sv = F.frame(4);
  assert.ok(!/NaN|undefined/.test(sv));
  // altitude from the same timeline the stage keeps
  const ch = [{ t: -1e9, state: 'perch' }, { t: 0.2, state: 'takeoff', args: {} }, { t: 1.3, state: 'fly', args: { height: 200 } }];
  const mv = [{ t0: 1.3, t1: 4.0, from: [200, 600], to: [700, 600] }];
  const ctx = { changes: ch, moves: mv, path: t => ({ x: t < 1.3 ? 200 : t > 4 ? 700 : 200 + 500 * (t - 1.3) / 2.7, y: 600 }) };
  assert.strictEqual(def.altAt(ctx, 0.1), 0);
  assert.ok(def.altAt(ctx, 1.2) > 30, 'off the ground after takeoff');
  assert.ok(Math.abs(def.altAt(ctx, 4.0) - 200) < 1, 'at height= when the move ends');
});

test('monkey: diagonal-sequence walk, planted hands and feet hold, a bounding lope when fast', () => {
  const M = mk(), B = M.rig, NAMES = ['RH', 'LH', 'RF', 'LF'];   // near = right; H hand, F foot
  const ctx = steady(95), ev = [], seen = {};
  let prev = null;
  for (let k = 60; k < 300; k++) {
    const t = k / 60, lo = P.locomote(B, ctx, t);
    lo.stance.forEach((s, i) => {
      if (prev && s && !prev[i]) ev.push(i);
      if (s) { const wx = lo.feet[i][0] + 95 * t; if (seen[i] !== undefined) assert.ok(Math.abs(wx - seen[i]) < 0.5, `limb ${i} slides`); seen[i] = wx; } else seen[i] = undefined;
    });
    prev = lo.stance.slice();
  }
  const seq = ev.map(i => NAMES[i]), i0 = seq.indexOf('LF');
  assert.deepStrictEqual(seq.slice(i0, i0 + 4), ['LF', 'RH', 'RF', 'LH'], seq.join(' '));   // LH foot, RF hand, RH foot, LF hand
  assert.ok(P.gaitAt(B, 8).w > 0.99, 'fast is a lope');
});

test('every new state draws without NaN; same frame for any seek order (new cases)', () => {
  for (const name of ['case-animal-elephant-walk', 'case-animal-monkey-play', 'case-animal-bird-flight', 'case-animal-lion-elephant']) {
    const src = fs.readFileSync(repo('stories/films', name, 'film.char'), 'utf8');
    const a = CharStage.compile(CharScript.parse(src), lib), b = CharStage.compile(CharScript.parse(src), lib);
    const times = [0, 0.6, 1.33, 2.1, 2.95, 3.7, 4.4, 4.97];
    const fwd = times.map(t => a.frame(t));
    for (const i of [7, 3, 0, 5, 1, 6, 2, 4]) assert.strictEqual(b.frame(times[i]), fwd[i], `${name} at ${times[i]}`);
    assert.ok(!/NaN|undefined/.test(fwd.join('')), name + ' draws NaN');
  }
  const states = { elephant: ['stand', 'look', 'reach', 'curl', 'lift', 'trumpet', 'flap', 'swing', 'threat'], monkey: ['rest', 'sit', 'stand', 'scratch', 'pickup', 'hoot'], eagle: ['perch', 'takeoff', 'flap'] };
  for (const [n, list] of Object.entries(states)) for (const s of list) for (const t of [0, 0.4, 1.1, 2.3]) {
    const svg = lib.puppets[n].render(lib.puppets[n].pose(s, t, t, { args: {} }));
    assert.ok(svg.length > 200 && !/NaN|undefined/.test(svg), `${n} ${s} at ${t}`);
  }
  const lf = film('puppet M = classic-monkey at 300\n0.2 M: leap(to=500)\n+0 M: swing(to=800)\n+0 M: walk(to=900, legs=2)\n+0 M: hoot()', 8);
  for (const t of [0.4, 0.8, 1.6, 2.4, 3.2, 4.5, 6]) assert.ok(!/NaN|undefined/.test(lf.frame(t)), 'monkey leap/swing/upright at ' + t);
});
