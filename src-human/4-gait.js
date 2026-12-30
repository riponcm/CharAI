// The natural walk and run (concept/stride.js) as a function of step phase, for any leg length. Same answer shape as CharGait.pose.
const Stride = { ANK: 0.08, HEEL: 0.05, BALL: 0.125 };
const G2 = (() => {
  const TAU = 2 * Math.PI, LEG = 0.84, cl = clamp;
  function pc(k, u) {   // smooth curve through keys that never overshoots one
    const n = k.length; if (u <= k[0][0]) return k[0][1]; if (u >= k[n - 1][0]) return k[n - 1][1];
    let i = 0; while (u > k[i + 1][0]) i++;
    const sl = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), m = j => { if (j === 0) return sl(0); if (j === n - 1) return sl(n - 2); const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = k[i + 1][0] - k[i][0], s = (u - k[i][0]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * k[i][1] + (s3 - 2 * s2 + s) * h * m(i) + (3 * s2 - 2 * s3) * k[i + 1][1] + (s3 - s2) * h * m(i + 1);
  }
  const STANCE = [[[0, -21], [0.13, 0], [0.5, 0], [0.67, 7], [0.85, 28], [1, 57]], [[0, -7], [0.12, 0], [0.38, 0], [0.62, 14], [0.82, 34], [1, 60]]];
  const SWING = [[[0, 57], [0.1, 62], [0.28, 36], [0.5, 2], [0.75, -15], [1, -21]], [[0, 60], [0.14, 78], [0.36, 98], [0.58, 62], [0.82, 6], [1, -7]]];
  const two = (A, u, r) => lerp(pc(A[0], u), pc(A[1], u), r);
  // stride in leg lengths and cycles per second measured from the approved clip
  const presets = {
    walk: { stride: 1.60, cadence: 0.926, duty: 0.61, bounce: 0.045, lean: 0.03, armSwing: 0.5, elbowBend: 0.3, run: 0 },
    jog: { stride: 2.25, cadence: 1.24, duty: 0.43, bounce: 0.06, lean: 0.12, armSwing: 0.7, elbowBend: 1.35, run: 0.62 },
    run: { stride: 2.92, cadence: 1.43, duty: 0.32, bounce: 0.045, lean: 0.175, armSwing: 1, elbowBend: 1.05, run: 1 },
    sneak: { stride: 1.25, cadence: 0.55, duty: 0.66, run: 0.0, crouch: 0.07, lean: 0.30 },
  };
  const cache = new Map();
  function build(p, k) {
    const { L, hx, by, bx } = k, S = p.stride * L * Math.sqrt(p.speed), r = p.run || 0, d = p.duty, U = L / LEG, n0 = presets[p.kind] || presets.walk;
    const soft = p.toeOff / k.base.toeOff, up = p.toeUp / k.base.toeUp, bob = p.bounce / k.base.bounce, lift = Math.sqrt(Math.max(0.35, p.clear * (0.5 + 0.5 * p.kneeLift / k.base.kneeLift)));
    const F0 = S * d * lerp(0.375, 0.33, r) + p.stanceShift2 * L;               // where the flat ankle lands ahead of the hips
    const st = u => { let th = two(STANCE, u, r); th *= th > 0 ? cl(soft, 0.3, 1.25) : cl(up, 0, 1.6); const a = Math.abs(th) * D, c = Math.cos(a), n = Math.sin(a), h = -hx, A = by;
      return th <= 0 ? { x: F0 - h + h * c - A * n, y: h * n + A * c, th } : { x: F0 + bx - bx * c + A * n, y: bx * n + A * c, th }; };
    const T = 1 - d, e = 0.02, a = st(1), a1 = st(1 - e), b = st(0), b1 = st(e), H = (q0, v, q1, w, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * q0 + (u3 - 2 * u2 + u) * v * T + (3 * u2 - 2 * u3) * q1 + (u3 - u2) * w * T; };
    const vx = (a.x - a1.x) / (e * d), vy = (a.y - a1.y) / (e * d), wx = (b1.x - b.x) / (e * d), wy = (b1.y - b.y) / (e * d);
    const world = s => { if (s < d) return st(s / d); const u = (s - d) / T; return { x: H(a.x, vx, b.x + S, wx, u) + lerp(0.045, 0, r) * U * Math.sin(Math.PI * Math.pow(u, 1.5)) ** 2, y: Math.max(by * 0.8, H(a.y, vy, b.y, wy, u) + lerp(0.05, 0.21, r) * U * lift * Math.sin(Math.PI * Math.pow(u, lerp(0.62, 0.8, r))) ** 2), th: (q => q < 0 ? q * cl(up, 0, 1.6) : q * (u < 0.5 ? cl(soft, 0.4, 1.2) : 1))(two(SWING, u, r)) }; };
    const leg = s => { const w = world(s); return { x: w.x - s * S, y: w.y, th: w.th }; };   // relative to the hips
    const hipAt = q => { const w = TAU * q; return k.ah + (lerp(0.833 + 0.006 * bob * Math.cos(2 * (w - 0.31 * TAU)), 0.777 - 0.028 * bob * Math.cos(2 * (w - 0.16 * TAU)), r)) * U - p.crouch * L; };
    // where a leg would run out of reach the hips sink a little, smoothly
    const N = 96, need = []; for (let i = 0; i < N; i++) { const q = i / N; let m = 0; for (const o of [0, 0.5]) { const s = (q - o + 1) % 1, f = leg(s), M = L * (r < 0.3 ? 0.9995 : 0.998), dx = f.x; m = Math.max(m, hipAt(q) - f.y - Math.sqrt(Math.max(0, M * M - dx * dx))); } need.push(m); }
    const W = r < 0.3 ? 2 : 6, mx = need.map((_, i) => { let v = 0; for (let j = -W; j <= W; j++) v = Math.max(v, need[(i + j + N) % N]); return v; }), low = mx.map((_, i) => { let v = 0, c = 0; for (let j = -W; j <= W; j++) { const w = 1 + Math.cos(Math.PI * j / (W + 1)); v += w * mx[(i + j + N) % N]; c += w; } return v / c; });
    const sink = q => { const f = (((q % 1) + 1) % 1) * N, i = Math.floor(f); return lerp(low[i % N], low[(i + 1) % N], f - i); };
    return { S, r, leg, root: q => hipAt(q) - sink(q) };
  }
  function pose(params, phase, ch, base) {
    const p = Object.assign({ toeUp: 0.38, toeOff: 0.55, clear: 1, kneeLift: 0.3, crouch: 0, stanceShift2: 0, twist: 1, speed: 1 }, params), pr = ch.proportions, L = pr.thigh + pr.shin;
    const k = { L, ah: pr.ankleHeight, by: pr.ankleHeight, hx: pr.heel[0], bx: pr.toe[0], base: params._base || { toeUp: p.toeUp, toeOff: p.toeOff, bounce: p.bounce || 0.045, kneeLift: p.kneeLift, armSwing: p.armSwing || 0.5, elbowBend: p.elbowBend || 0, lean: p.lean || 0 } };
    const key = [L, k.ah, k.hx, k.bx, p.stride, p.speed, p.run, p.duty, p.toeOff, p.toeUp, p.bounce, p.clear, p.kneeLift, p.crouch].map(v => Math.round((v || 0) * 1e5)).join(); let M = cache.get(key); if (!M) { if (cache.size > 300) cache.clear(); cache.set(key, M = build(p, k)); }
    const ph = phase - Math.floor(phase), w = TAU * ph, r = M.r, rx = ph * M.S, sw = cl(p.armSwing / k.base.armSwing, 0, 1.8), eb = p.elbowBend - k.base.elbowBend, legs = {}, arms = {};
    const lean = p.lean + lerp(0.8, 1.6, r) * D * Math.cos(2 * w);
    for (const [side, o, s] of [['near', 0, 1], ['far', 0.5, -1]]) { const f = M.leg((ph - o + 1) % 1), c = -Math.cos(w - 0.12) * s;
      legs[side] = { foot: [rx + f.x, f.y], footAngle: -f.th * D };
      arms[side] = { shoulder: (lerp(-3, -14, r) + lerp(21, 40, r) * sw * c) * D + lean + (p.armBias2 || 0), elbow: Math.max(0.05, (lerp(17, 94, r) + lerp(9, 12, r) * sw * c) * D + eb), wrist: 0.06 - 0.10 * c * (1 - r) }; }
    return { root: [rx, M.root(ph)], pelvisTilt: 0, spineLean: lean, chestTwist: lerp(6, 11, r) * D * p.twist * -Math.cos(w - 0.15) * 1.0, neck: -0.45 * lean, headTilt: -0.35 * lean + 1.2 * D * Math.cos(2 * w), legs, arms,
      face: { blink: 0, mouth: 'smile', eye: [0.3, 0], brow: 0.2 }, secondary: { hair: 0.1, hair2: 0.1, cloth: 0.05 }, meta: { stride: M.S, phase: ph, rate: p.cadence * Math.sqrt(p.speed), speed: M.S * p.cadence * Math.sqrt(p.speed) } };
  }
  return { presets, pose };
})();
