// node --test tests/serpent.test.cjs : the legless body (src/serpent.js) and the snake puppet.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { loadEngine, ROOT } = require('../tools/check.cjs');
const { CharScript, CharStage, lib } = loadEngine(path.join(ROOT, 'films', 'demo'));
const S = globalThis.CharSerpent;
const snake = () => lib.puppets.snake;

// a move as the stage builds it, and the ctx the stage hands to pose (flat ground at y=560)
function ctxFor(def, moves, changes, t) {
  const pos = tt => {
    let m = null;
    for (const mm of moves) if (mm.t0 <= tt) m = mm;
    if (!m) return { x: moves.length ? moves[0].from[0] : 0, y: 560 };
    if (tt >= m.t1) return { x: m.to[0], y: 560 };
    return { x: m.from[0] + (m.to[0] - m.from[0]) * def.ease((tt - m.t0) / (m.t1 - m.t0), m, moves), y: 560 };
  };
  const p = pos(t);
  return { x: p.x, y: 560, facing: 1, scale: 1, moves, changes, path: pos, args: {} };
}
const slitherMove = (def, from, to, t0) => ({ t0, t1: t0 + Math.abs(to - from) / def.states.slither.speed + 0.4, from: [from, 560], to: [to, 560] });

test('the body follows the path the head took (each point passes where the head passed)', () => {
  const def = snake(), m = slitherMove(def, 0, 700, 0.5), moves = [m];
  const changes = [{ t: -1e9, state: 'rest' }, { t: 0.5, state: 'slither', args: { to: 700 } }];
  const head = tt => S.bodyPoints(def, ctxFor(def, moves, changes, tt), tt)[0];
  for (const t of [1.5, 2.6, 3.4, m.t1 + 0.5]) {
    const pts = S.bodyPoints(def, ctxFor(def, moves, changes, t), t);
    for (const p of pts) {
      if (p[0] < head(0.5)[0]) continue;   // still on the stretch it lay on before the move
      // the time the head was at this x (head x only grows during the move)
      let lo = 0.5, hi = t;
      for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2; if (head(mid)[0] < p[0]) lo = mid; else hi = mid; }
      const q = head((lo + hi) / 2);
      assert.ok(Math.abs(q[0] - p[0]) < 0.05 && Math.abs(q[2] - p[2]) < 0.05 && Math.abs(q[1] - p[1]) < 0.05,
        `t=${t}: point at x=${p[0].toFixed(1)} z=${p[2].toFixed(2)} is not where the head was (z ${q[2].toFixed(2)})`);
    }
  }
});

test('belly on the ground and no sideways slide: at any x the ground track keeps its depth', () => {
  const def = snake(), m = slitherMove(def, 0, 700, 0), moves = [m];
  const changes = [{ t: -1e9, state: 'rest' }, { t: 0, state: 'slither', args: { to: 700 } }];
  const at = t => S.bodyPoints(def, ctxFor(def, moves, changes, t), t);
  const A = at(1.6), B = at(2.3);
  for (const p of A.concat(B)) assert.ok(Math.abs(p[1]) < 1e-9, 'a belly point left the ground while slithering');
  // depth at the same x from the two frames (linear between neighbours)
  const zAt = (pts, x) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) return a[2] + (b[2] - a[2]) * (x - a[0]) / (b[0] - a[0]); } return null; };
  let n = 0;
  for (let x = -100; x < 500; x += 5) { const a = zAt(A, x), b = zAt(B, x); if (a === null || b === null) continue; assert.ok(Math.abs(a - b) < 0.6, `depth at x=${x} moved ${Math.abs(a - b).toFixed(2)}px`); n++; }
  assert.ok(n > 10, 'the two frames should overlap on the ground');
  // the waves are real: the far bends sit up to 2 sway amplitudes back
  const zs = A.map(p => p[2]);
  assert.ok(Math.max(...zs) - Math.min(...zs) > 1.5 * def.body.sway * def.body.length);
});

test('coil: the body gathers into loops and the head ends up on top', () => {
  const def = snake(), m = slitherMove(def, 0, 400, 0), moves = [m];
  const changes = [{ t: -1e9, state: 'rest' }, { t: 0, state: 'slither', args: { to: 400 } }, { t: m.t1, state: 'coil', args: {} }];
  const t = m.t1 + def.states.coil.dur + 0.2, pts = S.bodyPoints(def, ctxFor(def, moves, changes, t), t);
  const xs = pts.map(p => p[0]), coiled = pts.slice(0, Math.round(0.6 * pts.length));
  assert.ok(Math.max(...coiled.map(p => p[0])) - Math.min(...coiled.map(p => p[0])) < 0.35 * def.body.length, 'the front 60% should lie in a coil');
  assert.ok(pts[0][1] > 0.5 * def.body.thick, 'the head rests on the coil');
  assert.ok(Math.max(...xs) - Math.min(...xs) < def.body.length);
});

test('rear raises the head in an S; strike straightens toward the target and comes back', () => {
  const def = snake();
  const base = [{ t: -1e9, state: 'rest' }];
  const pose = (changes, t) => def.pose('rest', 0, t, Object.assign(ctxFor(def, [], changes, t), { place: () => [130, 530] }));
  const lying = pose(base, 1), rear = pose(base.concat([{ t: 0, state: 'rear' }]), 1.5);
  const headY = p => p.pts[1];
  assert.ok(Math.abs(headY(lying)) < def.body.thick, 'lying: the head is near the ground');
  assert.ok(-headY(rear) > 0.15 * def.body.length, 'reared: the head is well up');
  const ch = base.concat([{ t: 0, state: 'rear' }, { t: 2, state: 'strike', args: { at: 'Fern' } }]);
  const hit = pose(ch, 2.15), back = pose(ch, 2.9);
  assert.ok(hit.pts[0] > rear.pts[0] + 0.1 * def.body.length, 'the strike reaches forward');
  assert.ok(hit.jaw > 0.3, 'the mouth opens on the strike');
  assert.ok(Math.abs(back.pts[0] - rear.pts[0]) < 2 && Math.abs(back.pts[1] - rear.pts[1]) < 2, 'it recoils into the S');
});

test('snake: same frame for any seek order, and the cases check clean', () => {
  const src = 'film "t" 5s\nstage width=1600 ground=560\npuppet Fern = frog at 780\npuppet Sable = snake at 250\n' +
    '0 Sable: slither(to=600, rise=0.8)\n+0 Sable: coil()\n+0 Sable: rear()\n+0 Sable: strike(at=Fern)\n0.5 Fern: leap(to=1000)\n';
  const P = CharScript.parse(src);
  assert.deepStrictEqual(CharScript.validate(P, lib).filter(d => d.severity === 'error'), []);
  const a = CharStage.compile(P, lib), b = CharStage.compile(CharScript.parse(src), lib);
  const times = [0.3, 1.1, 2.2, 2.9, 3.4, 3.9, 4.6];
  const fwd = times.map(t => a.frame(t));
  for (const i of [6, 2, 0, 4, 1, 5, 3]) assert.strictEqual(b.frame(times[i]), fwd[i], `seek order at ${times[i]}`);
  assert.ok(fwd[0] !== fwd[3]);
});
