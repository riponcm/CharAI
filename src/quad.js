// src/quad.js - CharQuad: a side-view four-legged rig with real gaits, for animal puppets (dog, cat, tiger, deer, ...).
// An animal file calls CharQuad.make({ name, body, palette, head, marks, ... }) and registers the result in
// CharPuppets (see extras/puppets/dog.js and docs/ANIMALS.md). The result follows the puppet contract of
// extras/puppets/bird.js: states, pose(state, since, t, ctx) -> numbers, render(numbers) -> SVG.
//
// Rig (side view, facing +x, origin on the ground under the middle of the body, px, y down):
//   spine   hip joint H and shoulder joint S (free points) plus flex (arch); the trunk is drawn around them
//   neck    from the withers, angle relative to the spine (optionally bent in two); head angle is absolute
//   front   shoulder joint, upper arm, forearm, pastern (paw) or cannon (hoof); the elbow bends backward
//   hind    hip joint, thigh, shin, hock/metatarsus (paw) or cannon (hoof); the stifle bends forward
//   feet    each foot is a target [x, y, a]: paw point and the angle of the pastern or cannon
//           (degrees, 90 = straight up from the foot, 180 = lying flat behind it); legs are solved by IK
//   tail    five segments, angles relative to the one before (the first relative to the spine), plus a yaw
//           per segment (degrees out of the picture: + toward the viewer) so a wag swings side to side
// Legs are [near front, far front, near hind, far hind]; far legs are drawn behind, one shade darker.
//
// Gaits: every travelling state runs the same footfall simulation from the start of the move chain, so the
// gait follows the real speed (walk, trot or pace, canter, gallop rotary or transverse) unless the state
// forces one (stalk, bound, stot). Planted feet keep their world x until the leg's phase lifts them, so they
// never slide; when all four feet are off the ground the body flies on a ballistic arc.
// The stage supplies ctx = { x, y, facing, path(t), moves, args, place(name), change, changes } (src/stage.js).
(function (g) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const frac = x => x - Math.floor(x);
  const wrap = x => x - Math.round(x);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const r1 = v => Math.round(v * 10) / 10;
  const bell = u => (u <= 0 || u >= 1) ? 0 : Math.sin(Math.PI * u);
  // a window that rises over [a, b] and falls over [c, d]
  const win = (x, a, b, c, d) => smooth((x - a) / (b - a)) * (1 - smooth((x - c) / (d - c)));

  // ---------- body from numbers ----------
  const BODY = { length: 112, chest: 46, leg: null, height: null, head: 40, neck: 40, tail: 58, ear: 'fold',
    tuck: 0.5, thick: 1, paw: 1, tailWidth: [0.3, 0.1], tailCarry: 15, neckAngle: 48, headAngle: -12,
    trotAt: 4.6, gallopAt: 11, canterAt: null, gallop: false, trot: 'trot', foot: 'paw', mass: null,
    neckThick: 1, neckBend: 0, flee: null, hunter: false, bound: false, graze: null,
    mane: null, antlers: null, horns: null, hump: null, pattern: null };
  function bodyOf(spec) {
    const b = Object.assign({}, BODY, spec.body || {});
    if (b.leg == null) b.leg = b.height != null ? b.height - b.chest : 64;
    b.height = b.leg + b.chest;
    const c = b.chest, L = b.leg;
    b.SJ = L + 0.45 * c; b.HJ = L + 0.5 * c;                         // shoulder and hip joint heights
    b.neutral = [b.length / 2 + 0.06 * L, b.length / 2 - 0.02 * L, -b.length / 2 + 0.05 * L, -b.length / 2 + 0.13 * L];
    b.hoof = b.foot === 'hoof';
    if (b.hoof) {   // long cannon bones under a short upper leg; the leg is sized so it reaches with room to spare
      const cf = 0.36 * L, ch = 0.46 * L;
      const Df = Math.hypot(b.neutral[0] + cf * Math.cos(100 * D2R) - b.length / 2, b.SJ - cf * Math.sin(100 * D2R));
      const Dh = Math.hypot(b.neutral[2] + ch * Math.cos(105 * D2R) + b.length / 2, b.HJ - ch * Math.sin(105 * D2R));
      b.fl = [0.42 * 1.12 * Df, 0.58 * 1.12 * Df, cf];
      b.hl = [0.5 * 1.1 * Dh, 0.5 * 1.1 * Dh, ch];
    } else {
      b.fl = [0.5 * c + 0.15 * L, 0.72 * L, 0.24 * L];                 // upper arm, forearm, pastern
      b.hl = [0.42 * c + 0.32 * L, 0.5 * L + 0.12 * c, 0.36 * L];      // thigh, shin, metatarsus
    }
    // size and weight: mass (kg) sets the real shoulder height, so timing and jump heights scale like the animal
    b.shoulder = b.mass ? 0.18 * Math.cbrt(b.mass) : 0.55 * L / 64;     // m
    b.fk = Math.sqrt(0.55 / b.shoulder);                               // smaller animals step faster
    b.pxm = b.height / b.shoulder;                                     // px per metre
    b.gpx = 9.8 * b.pxm;                                               // gravity in px/s2
    b.spring = b.mass ? clamp(Math.pow(20 / b.mass, 0.15), 0.6, 1.4) : 1;   // bounce and flop: heavy animals less
    b.ramp = b.ramp || 0.5 * (b.mass ? clamp(Math.pow(b.mass / 20, 0.12), 0.7, 1.6) : 1);   // s to reach speed
    b.total = b.height + 0.55 * b.neck + 0.5 * b.head;
    if (b.gallop === true) b.gallop = 'rotary';
    if (b.graze == null) b.graze = b.hoof;
    return b;
  }

  // ---------- gaits ----------
  // off: phase at which each leg [NF, FF, NH, FH] touches down (the near side is the animal's right).
  // walk LH LF RH RF; trot LH+RF, RH+LF; pace LH+LF, RH+RF; canter LH, RH+LF, RF; rotary gallop LH RH RF LF;
  // transverse gallop LH RH LF RF; bound both hinds then both fores; stot all four together; stalk a slow walk.
  const GAITS = {
    walk: { off: [0.75, 0.25, 0.5, 0], duty: 0.64, f: vr => 0.9 + 0.18 * vr, liftF: 0.2, liftH: 0.15, vault: 0.035, bounce: 0, flex: 0, head: 1, tail: 5 },
    stalk: { off: [0.75, 0.25, 0.5, 0], duty: 0.8, f: vr => 0.55 + 0.5 * vr, liftF: 0.16, liftH: 0.1, vault: 0.008, bounce: 0, flex: 0, head: 0.1, tail: 2 },
    trot: { off: [0, 0.5, 0.5, 0], duty: 0.4, f: vr => 1.5 + 0.11 * vr, liftF: 0.3, liftH: 0.22, vault: 0, bounce: 0.045, flex: 0.04, head: 0.45, tail: 8 },
    pace: { off: [0.5, 0, 0.5, 0], duty: 0.44, f: vr => 1.25 + 0.1 * vr, liftF: 0.24, liftH: 0.18, vault: 0, bounce: 0.03, flex: 0.02, head: 0.6, tail: 6 },
    canter: { off: [0.55, 0.3, 0.3, 0], duty: 0.4, f: vr => 1.7 + 0.04 * vr, liftF: 0.36, liftH: 0.26, vault: 0, bounce: 0.05, flex: 0.2, head: 1.1, tail: 10 },
    gallop: { off: [0.48, 0.6, 0.1, 0], duty: 0.27, f: vr => 2.3 + 0.025 * vr, liftF: 0.42, liftH: 0.32, vault: 0, bounce: 0.06, flex: 0.38, head: 0.8, tail: 14 },
    transverse: { off: [0.6, 0.48, 0.1, 0], duty: 0.27, f: vr => 2.2 + 0.025 * vr, liftF: 0.42, liftH: 0.32, vault: 0, bounce: 0.06, flex: 0.3, head: 1, tail: 12 },
    bound: { off: [0.6, 0.57, 0.03, 0], duty: 0.22, f: vr => 1.45 + 0.03 * vr, liftF: 0.45, liftH: 0.4, vault: 0, bounce: 0.04, flex: 0.5, head: 0.6, tail: 6 },
    // backing up: the walk run backwards. A forefoot leads and the hind foot of the other side follows close behind it
    // (RF, LH, LF, RH: nearly diagonal pairs, as a horse reins back); each foot reaches back, lands toe first, rolls to the heel
    back: { off: [0, 0.5, 0.62, 0.12], duty: 0.68, f: vr => 0.85 + 0.3 * vr, liftF: 0.15, liftH: 0.13, vault: 0.02, bounce: 0, flex: 0, head: 0.4, tail: 3 },
    stot: { off: [0.01, 0, 0.02, 0.01], duty: 0.3, f: () => 1.15, liftF: 0.07, liftH: 0.07, vault: 0, bounce: 0.03, flex: 0, head: 0.3, tail: 3 },
  };
  const NUM = ['duty', 'liftF', 'liftH', 'vault', 'bounce', 'flex', 'head', 'tail'];
  function mixG(a, b, w, vr) {
    const F = x => typeof x.f === 'function' ? x.f(vr) : x.f;
    const o = { off: a.off.map((x, i) => frac(x + wrap(b.off[i] - x) * w)), f: lerp(F(a), F(b), w) };
    for (const k of NUM) o[k] = lerp(a[k], b[k], w);
    return o;
  }
  // a forced gait (from the state) takes over above this speed in leg lengths per second
  const FORCE = { stalk: () => 1, back: () => 1, bound: vr => smooth((vr - 1.5) / 2.5), stot: vr => smooth((vr - 0.6) / 1.2) };
  function gaitAt(B, vr, force) {
    const wt = smooth((vr - B.trotAt + 0.6) / 1.2);
    const wc = B.canterAt ? smooth((vr - B.canterAt + 0.8) / 1.6) : 0;
    const wg = B.gallop ? smooth((vr - B.gallopAt + 1) / 2) : 0;
    let m = mixG(GAITS.walk, GAITS[B.trot === 'pace' ? 'pace' : 'trot'], wt, vr);
    if (B.canterAt) m = mixG(m, GAITS.canter, wc, vr);
    if (B.gallop) m = mixG(m, GAITS[B.gallop === 'transverse' ? 'transverse' : 'gallop'], wg, vr);
    const wf = force && GAITS[force] ? FORCE[force](vr) : 0;
    if (wf > 0) m = mixG(m, GAITS[force], wf, vr);
    const fast = wg + (1 - wg) * wc * 0.5;
    m.w = [(1 - wt) * (1 - wc) * (1 - wg), wt * (1 - wc) * (1 - wg) + 0.5 * wc * (1 - wg), fast].map(x => x * (1 - wf));
    m.w[force === 'stalk' || force === 'back' ? 0 : 2] += wf;
    m.low = force === 'stalk' ? wf : 0; m.stot = force === 'stot' ? wf : 0; m.bound = force === 'bound' ? wf : 0; m.back = force === 'back' ? wf : 0;
    return m;
  }

  // the move chain (moves that follow each other with no gap) that holds time t, or null; a pounce stands alone
  const alone = m => m.state === 'pounce';
  // which way the animal faces during a move: where it goes, or the other way when it backs up
  const faceOf = m => Math.sign(m.to[0] - m.from[0]) * (m.state === 'back' ? -1 : 1);
  function chainAt(moves, t) {
    let m = null;
    for (const mm of moves || []) if (mm.t0 <= t && mm.t1 > mm.t0) m = mm;
    if (!m) return null;
    let c0 = m;
    for (let k = 0; k < 50 && !alone(c0); k++) {
      const pr = moves.find(o => o !== c0 && o.t1 > o.t0 && Math.abs(o.t1 - c0.t0) < 2e-3 && !alone(o) && faceOf(o) * faceOf(c0) >= 0);   // a turn starts a new chain
      if (!pr) break;
      c0 = pr;
    }
    return { first: c0, last: m };
  }

  // time in the air around phase x of a gait: [time since lift-off, time to touch-down] in cycles, or null
  function flightAt(G, x) {
    const air = ph => G.off.every(o => frac(ph - o) >= G.duty);
    if (!air(x)) return null;
    let a = 0, b = 0;
    while (a < 1 && air(x - a - 0.005)) a += 0.005;
    while (b < 1 && air(x + b + 0.005)) b += 0.005;
    return [a + 0.0025, b + 0.0025];
  }

  // Footfall simulation from the start of the chain to t (fixed 1/60 s steps, so any seek order gives the same
  // frame). Returns feet in local px, stance flags, stance progress, phase, speed, gait weights and air height.
  function locomote(B, ctx, t) {
    const L = B.leg, N = B.neutral;
    const out = { feet: N.map((x, i) => [x, 0, i < 2 ? 100 : 105]), stance: [1, 1, 1, 1], q: [0.5, 0.5, 0.5, 0.5], phase: 0, v: 0, vr: 0, w: [1, 0, 0], fr: 0, hr: 0, air: 0, g: gaitAt(B, 0), moving: false };
    const ch = ctx && ctx.path ? chainAt(ctx.moves, t) : null;
    if (!ch) return out;
    const ts = ch.first.t0, F = faceOf(ch.first) || 1;
    const x0 = ctx.path(ts).x;
    const D = tt => (ctx.path(tt).x - x0) * F;
    const chain = (ctx.moves || []).filter(m => m.t0 >= ts - 1e-6 && m.t0 <= ch.last.t0 + 1e-6 && m.t1 > m.t0).sort((a, b) => a.t0 - b.t0);
    const forceAt = tt => { let s = null; for (const m of chain) if (m.t0 <= tt + 1e-9) s = m.state; return (B.force || {})[s] || null; };
    const legs = N.map(nx => ({ st: 1, D: nx, lift: nx, cur: nx, y: 0, s: 0, p: null }));
    let Phi = 0, dPrev = 0, tt = ts, v = 0, G = gaitAt(B, 0), f = 0;
    const dt = 1 / 60;
    while (tt < t - 1e-9) {
      const h = Math.min(dt, t - tt); tt += h;
      const d = D(tt); v = (d - dPrev) / h; dPrev = d;
      const vr = Math.abs(v) / L;
      G = gaitAt(B, vr, forceAt(tt));
      f = G.f * B.fk * clamp(vr / (G.low ? 0.5 : 1.2), 0, 1);
      if (vr < 1.2 && (!G.low || (B.settle && vr < 0.02))) {   // settle: near a stop, keep stepping until every paw is back under the body
        let far = 0;
        for (let i = 0; i < 4; i++) far = Math.max(far, Math.abs((legs[i].st ? legs[i].D : legs[i].cur) - d - N[i]));
        if (far > (B.settle && vr < 0.02 ? 0.015 : 0.1) * L || legs.some(l => !l.st)) f = Math.max(f, 1.4 * B.fk);
      }
      if (G.low && vr < 0.4) {   // a stalk that slows down still places the paw it has lifted
        if (legs.some(l => !l.st)) f = Math.max(f, 0.35 * B.fk);
      }
      Phi += f * h;
      for (let i = 0; i < 4; i++) {
        const lg = legs[i], p = frac(Phi - G.off[i]), pp = lg.p === null ? p : lg.p;
        if (lg.p === null) lg.armed = p < G.duty;   // a leg that starts late in its cycle waits for its next touchdown
        const wrapped = pp - p > 0.5;
        if (wrapped) { if (!lg.st) { lg.st = 1; lg.D = lg.cur; lg.y = 0; } lg.armed = true; }
        else if (!lg.st && p < G.duty && pp >= G.duty) { lg.st = 1; lg.D = lg.cur; lg.y = 0; lg.armed = true; }   // duty grew
        if (lg.st && lg.armed && p >= G.duty && !wrapped) { lg.st = 0; lg.armed = false; lg.lift = lg.D; lg.s0 = G.duty; }
        // a foot left far behind by a hard burst of speed lifts early rather than stretch the leg
        const back = (lg.D - d - N[i]) * Math.sign(v || 1);
        if (lg.st && !wrapped && ((p > 0.5 * G.duty && back < -0.75 * L) || (back < -0.95 * L && p > 0.05))) { lg.st = 0; lg.armed = false; lg.lift = lg.D; lg.s0 = Math.min(p, G.duty); }
        if (!lg.st) {
          const s0 = lg.s0 === undefined ? G.duty : Math.min(lg.s0, G.duty), fe = Math.max(f, 0.3), s1 = clamp((p - s0) / (1 - s0), 0, 1);
          // a gait change can hold the phase back: a lifted foot still comes forward, never hangs behind
          const s = lg.up ? Math.max(s1, Math.min(0.8, lg.s + 0.6 * h * fe / (1 - s0))) : s1; lg.up = true;
          const reach = clamp(0.5 * v * G.duty / fe, -0.85 * L, 0.85 * L);
          const tgt = d + v * (1 - s) * (1 - G.duty) / fe + N[i] + reach;
          lg.cur = lerp(lg.lift, tgt, 0.5 - 0.5 * Math.cos(Math.PI * s));
          const lift = (i < 2 ? G.liftF : G.liftH) * L * (0.45 + 0.55 * clamp(vr / 3, 0, 1));
          lg.y = -lift * Math.pow(bell(s), 0.8); lg.s = s;
        }
        else lg.up = false;
        lg.p = p;
      }
    }
    const d = dPrev, vr = Math.abs(v) / L;
    out.phase = Phi; out.v = v; out.vr = vr; out.w = G.w; out.g = G; out.moving = vr > 0.05;
    // ballistic flight: when no foot is down the body rises and falls like a thrown stone
    const fl = vr > 1 && f > 0 ? flightAt(G, frac(Phi)) : null;
    if (fl) { const T = (fl[0] + fl[1]) / f, u = fl[0] / (fl[0] + fl[1]); out.air = Math.min(0.9 * L, B.gpx * T * T / 8 * 4 * u * (1 - u)); }
    let fr = 0, hr = 0, fs = 0, hs = 0;
    for (let i = 0; i < 4; i++) {
      const lg = legs[i], front = i < 2;
      let q = lg.st ? clamp((lg.p === null ? 0.5 : lg.p) / G.duty, 0, 1) : 0;
      out.stance[i] = lg.st; out.q[i] = q;
      if (G.back && lg.p !== null) q = 1 - q;   // backwards the heel is up at the start of the stance, not at its end
      let a;
      if (lg.st) a = front ? 100 - 30 * smooth((q - 0.7) / 0.3) : 105 - 22 * smooth((q - 0.65) / 0.35);
      else if (B.hoof) a = front ? 100 - 75 * Math.pow(bell(Math.min(1, lg.s * 1.2)), 0.7) : 105 + 35 * bell(lg.s);
      else a = front ? 100 - 68 * Math.pow(bell(Math.min(1, lg.s * 1.25)), 0.7) : 105 + 28 * bell(lg.s);
      if (G.stot) a = lerp(a, front ? 96 : 100, G.stot);   // stiff legs in a stot
      if (G.back && !lg.st) a = front ? lerp(100, 70, lg.s) - 22 * bell(lg.s) : lerp(105, 83, lg.s) + 10 * bell(lg.s);   // the paw is barely lifted and reaches back
      out.feet[i] = [(lg.st ? lg.D : lg.cur) - d, lg.st ? 0 : lg.y - out.air, a];
      if (lg.st) { const k = (G.vault * (B.hoof ? 0.6 : 1) - G.bounce * B.spring) * bell(q); if (front) { fr += k; fs++; } else { hr += k; hs++; } }
    }
    if (!fs) fr += G.bounce * B.spring * 0.6;
    if (!hs) hr += G.bounce * B.spring * 0.6;
    const amp = clamp(vr / 2, 0, 1);
    out.fr = fr * L * amp; out.hr = hr * L * amp;
    return out;
  }

  // ---------- IK ----------
  function twoBone(A, C, l1, l2, bend) {   // bend +1: middle joint behind the line A->C (elbow), -1: in front (stifle)
    const dx = C[0] - A[0], dy = C[1] - A[1];
    let dd = Math.hypot(dx, dy) || 1e-6;
    const d = clamp(dd, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
    const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), al = Math.acos(ca) * bend;
    const ux = dx / dd, uy = dy / dd;
    const mx = ux * Math.cos(al) - uy * Math.sin(al), my = ux * Math.sin(al) + uy * Math.cos(al);
    const M = [A[0] + mx * l1, A[1] + my * l1];
    const ex = C[0] - M[0], ey = C[1] - M[1], el = Math.hypot(ex, ey) || 1;
    return [M, [M[0] + ex / el * l2, M[1] + ey / el * l2]];
  }
  const dirv = deg => [Math.cos(deg * D2R), -Math.sin(deg * D2R)];   // visual degrees: 0 forward, 90 up
  // joint points of one leg (used by render and by the tests)
  function legJoints(B, p, i) {
    const front = i < 2, [fx, fy, fa] = p.f[i];
    const root = front ? [p.sx + (i === 1 ? 0.04 * B.chest : 0), p.sy] : [p.hx + (i === 3 ? 0.06 * B.chest : 0), p.hy];
    if (p.glide) root[0] += p.glide[i];   // the shoulder blade or the hip carries the leg a little further (fitLegs)
    const ls = front ? B.fl : B.hl, u = dirv(fa);
    const paw = [fx, fy], mid = [fx + u[0] * ls[2], fy + u[1] * ls[2]];   // wrist / hock
    const [knee, end] = twoBone(root, mid, ls[0], ls[1], front ? 1 : -1);
    return { root, knee, mid: end, paw };
  }
  // legs keep their length: when a foot is further from its joint than the leg is long (a hard spring, a blend between
  // two poses) the heel comes up first, then the shoulder blade or the hip swings toward the
  // foot (up to a quarter of the leg), and only then the whole foot leaves the ground and trails
  function fitLegs(B, p) {
    let f = null, glide = null;
    for (let i = 0; i < 4; i++) {
      const front = i < 2, ls = front ? B.fl : B.hl, max = 0.985 * (ls[0] + ls[1]), root = front ? [p.sx + (i === 1 ? 0.04 * B.chest : 0), p.sy] : [p.hx + (i === 3 ? 0.06 * B.chest : 0), p.hy];
      let [x, y, a] = p.f[i];
      const far = aa => { const u = dirv(aa); return Math.hypot(x + u[0] * ls[2] - root[0], y + u[1] * ls[2] - root[1]); };
      if (far(a) <= max) continue;
      const to = Math.atan2(-(root[1] - y), root[0] - x) / D2R, a0 = a;
      for (let k = 1; k <= 14 && far(a) > max; k++) a = a0 + clamp(to - a0, -52, 52) * k / 14;
      if (far(a) > max) {
        const u = dirv(a), mx = x + u[0] * ls[2], my = y + u[1] * ls[2] - root[1], dx = mx - root[0], w = Math.sqrt(Math.max(0, max * max - my * my));
        const g = Math.sign(dx) * clamp(Math.abs(dx) - w, 0, 0.24 * B.leg);
        glide = glide || [0, 0, 0, 0]; glide[i] = g; root[0] += g;
      }
      const over = far(a) - max;
      if (over > 0) { const u = dirv(a), m = [x + u[0] * ls[2], y + u[1] * ls[2]], d = Math.hypot(m[0] - root[0], m[1] - root[1]) || 1; x += (root[0] - m[0]) / d * over; y += (root[1] - m[1]) / d * over; }
      f = f || p.f.slice(); f[i] = [x, y, a];
    }
    return f ? Object.assign({}, p, glide ? { f, glide } : { f }) : p;
  }
  // a foot target hanging from a joint: direction (visual degrees) and reach 0..1 of the leg; for poses in the air
  function hang(B, p, i, deg, reach, fa) {
    const front = i < 2, ls = front ? B.fl : B.hl, root = front ? [p.sx, p.sy] : [p.hx, p.hy];
    const d = dirv(deg), r = reach * (ls[0] + ls[1] + ls[2]) * 0.92;
    return [root[0] + d[0] * r, root[1] + d[1] * r, fa];
  }

  // ---------- drawing helpers ----------
  const P2 = p => r1(p[0]) + ' ' + r1(p[1]);
  function blobD(pts) {   // closed Catmull-Rom curve through the points
    const n = pts.length; let d = 'M' + P2(pts[0]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + P2([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + P2([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + P2(p2);
    }
    return d + 'Z';
  }
  const blob = (pts, fill) => `<path d="${blobD(pts)}" fill="${fill}"/>`;
  function limb(a, b, wa, wb, fill) {   // a tapered bone with round ends
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, nx = -dy / l, ny = dx / l;
    const ra = wa / 2, rb = wb / 2;
    return `<path d="M${P2([a[0] + nx * ra, a[1] + ny * ra])}L${P2([b[0] + nx * rb, b[1] + ny * rb])}A${r1(rb)} ${r1(rb)} 0 0 0 ${P2([b[0] - nx * rb, b[1] - ny * rb])}L${P2([a[0] - nx * ra, a[1] - ny * ra])}A${r1(ra)} ${r1(ra)} 0 0 0 ${P2([a[0] + nx * ra, a[1] + ny * ra])}Z" fill="${fill}"/>`;
  }
  // a band across a bone from a to b, at fraction u, of width w (along the bone), across thickness th
  function band(a, b, u, w, th, fill, slant) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    const c = [a[0] + dx * u, a[1] + dy * u], s = slant || 0, h = th / 2;
    const P = (k, m) => [c[0] + ux * (k + s * m) + nx * m * h, c[1] + uy * (k + s * m) + ny * m * h];
    return `<path d="M${P2(P(-w / 2, -1))}L${P2(P(w / 2, -1))}L${P2(P(w * 0.15, 1))}L${P2(P(-w * 0.15, 1))}Z" fill="${fill}"/>`;
  }
  const ell = (c, rx, ry, rot, fill) => `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="${r1(rx)}" ry="${r1(ry)}" transform="rotate(${r1(rot)} ${r1(c[0])} ${r1(c[1])})" fill="${fill}"/>`;
  // generic ears in head space (origin at the back of the skull, muzzle +x): base point, size, angle offset
  function ear(type, at, size, ang, fill, inner) {
    const T = `translate(${P2(at)}) rotate(${r1(ang)})`;
    if (type === 'prick') return `<g transform="${T}"><path d="M${r1(-0.35 * size)} 0L${r1(-0.12 * size)} ${r1(-size)}L${r1(0.35 * size)} 0Z" fill="${fill}"/>${inner ? `<path d="M${r1(-0.18 * size)} ${r1(-0.08 * size)}L${r1(-0.1 * size)} ${r1(-0.72 * size)}L${r1(0.16 * size)} ${r1(-0.08 * size)}Z" fill="${inner}"/>` : ''}</g>`;
    if (type === 'round') return `<g transform="${T}"><path d="M${r1(-0.45 * size)} 0C${r1(-0.55 * size)} ${r1(-0.8 * size)} ${r1(0.45 * size)} ${r1(-0.8 * size)} ${r1(0.4 * size)} 0Z" fill="${fill}"/>${inner ? `<path d="M${r1(-0.25 * size)} ${r1(-0.05 * size)}C${r1(-0.3 * size)} ${r1(-0.5 * size)} ${r1(0.25 * size)} ${r1(-0.5 * size)} ${r1(0.2 * size)} ${r1(-0.05 * size)}Z" fill="${inner}"/>` : ''}</g>`;
    if (type === 'leaf') return `<g transform="${T}"><path d="M${r1(-0.25 * size)} 0C${r1(-0.45 * size)} ${r1(-0.5 * size)} ${r1(-0.2 * size)} ${r1(-0.95 * size)} ${r1(0.05 * size)} ${r1(-size)}C${r1(0.3 * size)} ${r1(-0.8 * size)} ${r1(0.35 * size)} ${r1(-0.3 * size)} ${r1(0.25 * size)} 0Z" fill="${fill}"/>${inner ? `<path d="M${r1(-0.1 * size)} ${r1(-0.1 * size)}C${r1(-0.22 * size)} ${r1(-0.5 * size)} ${r1(-0.08 * size)} ${r1(-0.8 * size)} ${r1(0.04 * size)} ${r1(-0.82 * size)}C${r1(0.16 * size)} ${r1(-0.6 * size)} ${r1(0.18 * size)} ${r1(-0.3 * size)} ${r1(0.12 * size)} ${r1(-0.1 * size)}Z" fill="${inner}"/>` : ''}</g>`;
    if (type === 'fold') return `<g transform="${T}"><path d="M${r1(-0.4 * size)} 0C${r1(-0.4 * size)} ${r1(-0.6 * size)} ${r1(0.3 * size)} ${r1(-0.75 * size)} ${r1(0.6 * size)} ${r1(-0.35 * size)}C${r1(0.75 * size)} ${r1(-0.15 * size)} ${r1(0.55 * size)} ${r1(0.05 * size)} ${r1(0.35 * size)} ${r1(0.05 * size)}Z" fill="${fill}"/></g>`;
    if (type === 'drop') return `<g transform="${T}"><path d="M${r1(-0.3 * size)} 0C${r1(-0.45 * size)} ${r1(0.5 * size)} ${r1(-0.3 * size)} ${r1(size)} ${r1(0.05 * size)} ${r1(1.05 * size)}C${r1(0.35 * size)} ${r1(0.95 * size)} ${r1(0.35 * size)} ${r1(0.4 * size)} ${r1(0.3 * size)} 0Z" fill="${fill}"/></g>`;
    return '';
  }
  // antlers in head space: a main beam that sweeps back and up, then forward, with tines rising from it
  function antlers(A, s, fill, sway) {
    const n = A.points || 4, z = (A.size || 1) * s, w = (A.width || 0.07) * s;
    let ang = 115 + (sway || 0), q = [(A.at || [0.24, -0.34])[0] * s, (A.at || [0.24, -0.34])[1] * s], o = '';
    const beam = [q];
    for (let k = 0; k < 6; k++) { const d = dirv(ang); q = [q[0] + d[0] * 0.2 * z, q[1] + d[1] * 0.2 * z]; beam.push(q); ang -= 17; }
    for (let k = 0; k < 6; k++) o += limb(beam[k], beam[k + 1], w * (1 - k * 0.11), w * (1 - (k + 1) * 0.11), fill);
    o += limb(beam[0], [beam[0][0] + 0.2 * z, beam[0][1] - 0.12 * z], w * 0.8, w * 0.4, fill);   // brow tine forward
    for (let k = 0; k < n - 1; k++) {
      const b = beam[2 + Math.round(k * 3 / Math.max(1, n - 2))] || beam[5], d = dirv(82 - 8 * k), l = (0.34 - 0.03 * k) * z;
      o += limb(b, [b[0] + d[0] * l, b[1] + d[1] * l], w * 0.75, w * 0.35, fill);
    }
    return o;
  }
  // horns in head space: curve (sweeps back), hook (out then up and in), straight (long, back)
  function horns(Hn, s, fill) {
    const z = (Hn.size || 1) * s, w = (Hn.width || 0.12) * s, shape = Hn.shape || 'curve';
    let q = [(Hn.at || [0.3, -0.34])[0] * s, (Hn.at || [0.3, -0.34])[1] * s], ang = shape === 'hook' ? 160 : shape === 'straight' ? 125 : 100, o = '';
    const turn = shape === 'hook' ? -38 : shape === 'straight' ? 0 : 14, steps = 5;
    for (let k = 0; k < steps; k++) {
      const d = dirv(ang), nq = [q[0] + d[0] * z / steps, q[1] + d[1] * z / steps];
      o += limb(q, nq, w * (1 - k / steps), w * (1 - (k + 1) / steps) + 0.01 * s, fill);
      q = nq; ang += turn;
    }
    return o;
  }

  // ---------- the puppet ----------
  function make(spec) {
    const B = bodyOf(spec), L = B.leg, c = B.chest, len = B.length;
    const C = Object.assign({ coat: '#b98a5a', coatDark: '#8f663e', belly: null, paw: null, pawDark: null, eye: '#1d1512',
      hoof: '#3a2e28', hoofDark: '#2a211c', mane: null, maneDark: null, antler: '#d8c7a4', antlerDark: '#b4a07c', horn: '#cfc2a8', hornDark: '#a79878', stripe: '#2a201b', stripeDark: null }, spec.palette || {});
    const blink = t => { const k = Math.floor(t / 2.9), bt = k * 2.9 + 0.5 + hash(k + (spec.seed || 1)) * 1.7; return clamp(1 - Math.abs(t - bt) / 0.08, 0, 1); };
    const seed = spec.seed || 1;

    // the standing pose every state starts from
    function base(t) {
      const br = Math.sin(t * 1.8);
      const carry = B.tailCarry, cv = B.tailCurve || 0;
      return { hx: -len / 2, hy: -B.HJ, sx: len / 2, sy: -B.SJ - 0.012 * c * br, flex: 0.01 * br, neck: B.neckAngle, head: B.headAngle,
        jaw: 0, mouth: 0, ear: 0, earFar: 0, tail: [carry, -8 + cv, -6 + cv, -4 + cv, -2 + cv], yaw: [0, 0, 0, 0, 0], blink: blink(t), eye: 0, lay: 0, glance: 0, shake: 0, tongue: 0, squint: 0, tailFront: 0,
        flag: 0, mane: 0, blade: 0, f: B.neutral.map((x, i) => [x, 0, i < 2 ? 100 : 105]) };
    }
    // an ear flick now and then, a slow head drift and a tail sway while standing
    function idle(p, t, amt) {
      const k = Math.floor(t / 1.7), ft = k * 1.7 + hash(k * 3 + 7) * 1.2, e = t - ft;
      if (e > 0 && e < 0.35 && hash(k + 11) > 0.35) { const a = 28 * Math.sin(Math.PI * e / 0.35) * Math.exp(-e * 4); p.ear -= a * amt; p.earFar -= 0.6 * a * amt; }
      p.head += amt * 4 * Math.sin(t * 0.55) * Math.sin(t * 0.21 + 1);
      p.neck += amt * 3 * Math.sin(t * 0.4 + 2);
      p.glance += amt * (5 * Math.sin(t * 0.7 + seed) + 30 * win((t + seed * 1.3) % 6.5, 2.2, 2.6, 3.9, 4.4));   // now and then it looks at us
      for (let i = 0; i < 5; i++) p.tail[i] += amt * 3 * Math.sin(t * 1.1 - i * 0.6);
    }
    // a wag swings the tail side to side (yaw), with a little lift; the rump follows
    function wag(p, t, a, hz) {
      for (let i = 0; i < 5; i++) {
        p.yaw[i] += a * 2.4 * (0.55 + 0.12 * i) * Math.sin(TAU * hz * t - i * 0.55);
        p.tail[i] += a * 0.12 * Math.sin(TAU * 2 * hz * t - i * 0.7);
      }
      p.hx += a * 0.01 * c * Math.sin(TAU * hz * t);
    }
    // the neck angle (relative to a level spine) that brings the muzzle to the ground, and how far the chest must drop
    function toGround() {
      const h0 = B.SJ + 0.22 * c, need = h0 - 1.05 * B.head;
      const sink = clamp(need - 0.88 * B.neck, 0.2 * c, 0.45 * L);   // the neck stays at most ~62 degrees down; the chest drops for the rest
      return { neck: -Math.asin(clamp((need - sink) / B.neck, 0.2, 0.88)) / D2R, sink };
    }
    const GROUND = toGround();
    // sitting: the back curves, so the chord from hip to shoulder is shorter and the spine steeper
    const SIT = (() => {
      const p = base(0);
      const chord = (B.sitChord || 0.8) * len;
      p.sx = B.neutral[0] - 0.06 * L; p.sy = -B.SJ * 1.02;
      const th = Math.asin(clamp((B.SJ * 1.02 - 0.36 * c) / chord, 0.3, 0.92));   // spine pitch that puts the haunch on the ground
      p.hx = p.sx - chord * Math.cos(th); p.hy = p.sy + chord * Math.sin(th);
      p.flex = 0.12;
      p.f[2] = [p.hx + B.hl[2] + 0.25 * L, 0, 178]; p.f[3] = [p.hx + B.hl[2] + 0.25 * L + 0.1 * c, 0, 178];
      p.f[0] = [B.neutral[0], 0, 95]; p.f[1] = [B.neutral[1] - 0.02 * L, 0, 95];
      p.neck = B.neckAngle - th / D2R * 0.6; p.head = B.headAngle + 4;
      const pd = th / D2R;
      p.tail = B.tailSit ? [B.tailSit[0] + pd, ...B.tailSit.slice(1)] : [pd - 8, 2, -4, 6, 10];   // lying back along the ground (tailSit: a curled tail stays curled)
      p.th = pd;
      return p;
    })();
    const LIE = (() => {
      const p = base(0);
      p.sy = -0.62 * c; p.hy = -0.42 * c; p.sx = len / 2 - 0.05 * L; p.hx = -len / 2 + 0.05 * L;
      if (B.hoof) { p.f[0] = [p.sx - 0.1 * L, 0, 6]; p.f[1] = [p.sx - 0.02 * L, 0, 6]; p.sy = -0.75 * c; p.hy = -0.55 * c; }
      else { p.f[0] = [p.sx + 0.95 * L, 0, 172]; p.f[1] = [p.sx + 0.85 * L, 0, 172]; }
      p.f[2] = [p.hx + 0.55 * L, 0, 178]; p.f[3] = [p.hx + 0.65 * L, 0, 178];
      p.neck = B.neckAngle - 8; p.head = B.headAngle + 2;
      p.tail = B.tailLie || [4, 2, -2, 4, 6];   // along the ground
      return p;
    })();
    const BOW = (() => {   // play bow / cat stretch: front down, rear up
      const p = base(0);
      p.sy = -0.6 * c; p.sx = len / 2 - 0.1 * L; p.hy = -B.HJ - 0.12 * L; p.hx = -len / 2 + 0.02 * L;
      p.f[0] = [p.sx + 0.95 * L, 0, 170]; p.f[1] = [p.sx + 0.85 * L, 0, 170];
      p.f[2] = [B.neutral[2] - 0.05 * L, 0, 98]; p.f[3] = [B.neutral[3] - 0.05 * L, 0, 98];
      p.neck = 50; p.head = 2; p.tail = [35, 12, 8, 6, 6];
      return p;
    })();
    // a hunter's crouch: chest almost on the ground, elbows high, hind feet gathered, head low and level
    const CROUCH = (() => {
      const p = base(0);
      p.sy = -(B.SJ - 0.45 * L); p.hy = -(B.HJ - 0.38 * L); p.sx = len / 2 - 0.02 * L; p.hx = -len / 2 + 0.04 * L;
      p.f[0] = [B.neutral[0] + 0.12 * L, 0, 118]; p.f[1] = [B.neutral[1] + 0.1 * L, 0, 118];
      p.f[2] = [B.neutral[2] + 0.12 * L, 0, 150]; p.f[3] = [B.neutral[3] + 0.1 * L, 0, 150];
      p.neck = 4; p.head = -4; p.blade = 1;
      p.tail = [-35, 12, 14, 10, -30];
      return p;
    })();
    const mixP = (A, Bp, u) => {
      const o = {};
      for (const k of Object.keys(Bp)) {
        const a = A[k], b = Bp[k];
        if (typeof b === 'number') o[k] = lerp(a === undefined ? b : a, b, u);
        else if (k === 'f') o[k] = b.map((ft, i) => ft.map((v, j) => lerp(a[i][j], v, u)));
        else if (Array.isArray(b)) o[k] = b.map((v, i) => lerp(a[i], v, u));
      }
      return o;
    };
    // front and hind halves on their own clocks (lying down, getting up); paws that move are lifted
    function halves(A, Bp, uf, uh) {
      const o = mixP(A, Bp, uf), h = mixP(A, Bp, uh);
      o.hx = h.hx; o.hy = h.hy; o.f[2] = h.f[2]; o.f[3] = h.f[3];
      for (let i = 0; i < 4; i++) {
        const u = i < 2 ? uf : uh, dx = Math.abs(Bp.f[i][0] - A.f[i][0]);
        if (dx > 0.08 * L) o.f[i][1] -= Math.min(0.25 * L, 0.5 * dx) * bell(u);
      }
      return o;
    }
    // lift the whole animal (body and every foot) by h px
    const raise = (p, h) => { p.sy -= h; p.hy -= h; for (const f of p.f) f[1] -= h; return p; };
    // aim the head at a place: ctx.place(name|x) -> world [x, y]; up/down/front are directions
    function aim(p, at, ctx, amt) {
      let ang = null;
      if (at === 'up') ang = 35; else if (at === 'down') ang = -55; else if (at === 'front' || at === undefined) ang = 0;
      else if (ctx && ctx.place) {
        const w = ctx.place(at);
        if (w) {
          const pitch = Math.atan2(-(p.sy - p.hy), p.sx - p.hx) / D2R;
          const nk = dirv(pitch + p.neck), hx = p.sx + 0.2 * c + nk[0] * B.neck, hy = p.sy - 0.3 * c + nk[1] * B.neck;
          const lx = (w[0] - ctx.x) * (ctx.facing || 1), ly = w[1] - ctx.y;
          ang = Math.atan2(-(ly - hy), Math.max(lx - hx, 0.25 * Math.abs(ly - hy))) / D2R;
          if (spec.v2 && lx < hx - 0.6 * c) {   // behind: the head comes round over the shoulder (the drawing turns it)
            ang = clamp(Math.atan2(-(ly - hy), Math.abs(lx - hx)) / D2R, -14, 24);
            p.glance += 104 * (amt === undefined ? 1 : amt); p.neck += 14 * (amt === undefined ? 1 : amt);
          } else if (lx < hx) ang = Math.max(ang, 20);
        }
      }
      if (ang === null) ang = 0;
      ang = clamp(ang, -60, 50);
      const k = amt === undefined ? 1 : amt;
      p.neck += 0.45 * (ang - p.head) * k; p.head = lerp(p.head, ang, k); p.eye = clamp(ang / 40, -1, 1) * 0.5;
      return p;
    }

    // ---- states ----
    const voice = spec.voice || 'bark';
    const per = voice === 'meow' ? 0.8 : voice === 'roar' ? 1.9 : 0.42;
    const fastSpeed = r1((B.gallop ? 15 : B.canterAt ? 10 : 7) * L * B.fk);
    // chase and flee: the stage asks the state where the move goes (sd.aim), from a target that may be moving
    const chaseAim = (a, me, t0, track) => {
      const tg = track(a.to);
      if (!tg) return null;
      const T = +a.for || 3, p0 = tg(t0), p1 = tg(t0 + T);
      const dir = Math.sign(p0.x - me.x) || 1;
      const tv = (p1.x - p0.x) * dir / T;                                // the target's speed away from the chaser
      const v = +a.speed || (a.close !== undefined ? Math.max(0.5 * L, tv + +a.close) : fastSpeed);
      let dist = v * Math.max(0.2, T - B.ramp);
      const gap = a.gap !== undefined ? +a.gap : 0.7 * len, room = (p1.x - me.x) * dir - gap;
      if (dist > room) dist = Math.max(0, room);                          // never run into or past the target
      return { to: r1(me.x + dir * dist), for: T, speed: r1(v), prey: a.to };
    };
    const fleeAim = (a, me, t0, track) => {
      const th = a.from !== undefined ? track(a.from) : null;
      const tx = th ? th(t0).x : me.x - 1;
      const dir = Math.sign(me.x - tx) || 1;
      const v = +a.speed || fastSpeed;
      if (a.to !== undefined) { const q = track(a.to); return q ? { to: q(t0).x } : null; }
      const T = +a.for || 2.5;
      return { to: r1(me.x + dir * v * Math.max(0.2, T - B.ramp)), for: T, speed: v };
    };
    const pounceAim = (a, me, t0, track) => {
      const q = track(a.to);
      if (!q) return null;
      const w = q(t0 + 0.9), dir = Math.sign(w.x - me.x) || 1;
      const named = typeof a.to === 'string' && !/^-?\d/.test(a.to);
      const gap = a.gap !== undefined ? +a.gap : (named ? 0.8 * len : 0);
      const dist = Math.max(0, Math.min(Math.abs(w.x - me.x) - gap, 3.2 * len));
      return { to: r1(me.x + dir * dist), for: r1(+a.for || pounceT(dist)) };
    };
    const pounceT = dist => 0.34 + clamp(0.3 + 0.07 * dist / L, 0.35, 0.85) + 0.42;
    const states = {
      stand: { loop: true, doc: 'stand: breathing, ear flicks, a slow look around' },
      walk: { travel: 'ground', speed: r1(3 * L * B.fk), ramp: B.ramp, then: 'stand', doc: 'walk to= (four-beat lateral walk); speed= in px/s picks the gait' },
      trot: { travel: 'ground', speed: r1(7 * L * B.fk), ramp: B.ramp, then: 'stand', doc: B.trot === 'pace' ? 'trot to= (a pace: both legs of one side together)' : 'trot to= (diagonal pairs, a moment of suspension)' },
    };
    if (B.gallop) states.gallop = { travel: 'ground', speed: r1(15 * L * B.fk), ramp: B.ramp, then: 'stand', doc: `gallop to= (${B.gallop} gallop: spine gathers and extends)` };
    B.force = { stalk: 'stalk', back: 'back', bound: 'bound', stot: 'stot', flee: B.flee || null };
    if (B.bound) {
      states.bound = { travel: 'ground', speed: r1(12 * L * B.fk), ramp: B.ramp, then: 'stand', doc: 'bound to= (both hinds, then both fores, long flights)' };
      states.stot = { travel: 'ground', speed: r1(2.2 * L * B.fk), ramp: B.ramp, then: 'stand', doc: 'stot to= (stiff-legged leaps with all four feet together)' };
    }
    states.back = { travel: 'ground', back: true, speed: r1(1.7 * L * B.fk), ramp: B.ramp, then: 'stand', args: { at: 'front' },
      doc: 'back to= walk backwards, still facing the same way (at= a name to keep its eyes on)' };
    states.chase = { travel: 'ground', speed: fastSpeed, ramp: B.ramp, then: 'stand', aim: chaseAim, args: { close: 0, gap: 0, lead: 0 },
      doc: 'chase(Name) runs after a moving animal for= s at speed= px/s, or close= px/s faster (+) or slower (-) than it; stops gap= px short; lead= 0..1: cam: follow(hunter) looks that share of the way to the prey (0.5 = the middle)' };
    states.flee = { travel: 'ground', speed: fastSpeed, ramp: B.ramp, then: 'stand', aim: fleeAim, args: { from: '' }, pos: 'from',
      doc: 'flee(from=Name) runs away from it for= s (or to=) at speed=' };
    if (B.hunter) Object.assign(states, {
      stalk: { travel: 'ground', speed: r1(1.1 * L * B.fk), ramp: B.ramp * 1.4, then: 'crouch', doc: 'stalk to= (low body, slow placed paws, still head)' },
      crouch: { loop: true, blend: 0.4, args: { at: 'front' }, doc: 'crouch low and freeze, eyes fixed; the rear wiggles in the last second of for=' },
      pounce: { travel: 'ground', speed: r1(6 * L * B.fk), ramp: 0, then: 'stand', blend: 0.1, aim: pounceAim, args: { gap: 0 }, doc: 'pounce to= (gather, leap, land front feet first)' },
    });
    Object.assign(states, {
      sit: B.hoof ? undefined : { loop: true, blend: 0.3, args: { wag: 0 }, doc: spec.curl ? 'sit, then curl the tail round the paws' : 'sit; wag=1 wags the tail' },
      lie: { loop: true, blend: 0.12, doc: 'lie down: hind end first, then the front legs' },
      getup: { dur: 1.0, then: 'stand', blend: 0.12, doc: 'get up from lying: front first, then the hind end' },
      sniff: { dur: 2.2, then: 'stand', blend: 0.45, doc: 'nose to the ground, sniffing (for= seconds)' },
      look: { loop: true, blend: 0.4, args: { at: 'front' }, doc: 'look at= a name, a place, up, down or front, in the current posture' },
      nuzzle: { loop: true, blend: 0.5, args: { at: 'front' }, doc: 'nuzzle at=Name: push the top of the head up under that person\'s near hand (or toward an animal), in the current posture' },
      [voice]: { dur: a => r1(per * (+a.times || (voice === 'roar' ? 1 : 2)) + (voice === 'roar' ? 0.3 : 0.25)), then: 'stand', blend: 0.15, args: { times: voice === 'roar' ? 1 : 2, at: 'front' }, doc: `${voice} times= times, in the current posture` },
      shake: { dur: 1.3, then: 'stand', blend: 0.15, doc: 'shake the whole body, ears and tail flying' },
      startle: { dur: 0.9, then: 'stand', blend: 0.06, doc: 'startle: head and ears up, a jump on the spot, tail up' },
    });
    if (!states.sit) delete states.sit;
    if (B.graze) states.graze = { loop: true, blend: 0.5, doc: 'graze: muzzle to the grass, tugs and chews, now and then the head comes up' };
    if (spec.wag !== false) states.wag = { loop: true, blend: 0.3, doc: 'stand and wag the tail' };
    if (spec.stretch !== false && !B.hoof) states.stretch = { dur: 2.6, then: 'stand', blend: 0.12, doc: 'stretch: front down, rear up, a yawn' };

    if (spec.howl) states.howl = { dur: 2.8, then: 'stand', blend: 0.3, doc: 'howl: the nose goes up to the sky and stays there (for= seconds), in the current posture' };

    // look and the voice play in the current posture (sitting, lying, crouching): find it in the state history
    const OVER = { look: 1, nuzzle: 1, [voice]: 1, howl: 1 }, POST = { sit: 1, lie: 1, crouch: 1 };
    function postureOf(ctx) {
      const ch = ctx.changes, cur = ctx.change;
      if (!ch || !cur) return null;
      for (let k = ch.indexOf(cur) - 1; k >= 0; k--) {
        const s = ch[k].state;
        if (OVER[s] || (s === 'stand' && ch[k].auto)) continue;
        return POST[s] ? ch[k] : null;
      }
      return null;
    }
    const curMove = (ctx, t) => { let m = null; for (const mm of ctx.moves || []) if (mm.t0 <= t + 1e-9) m = mm; return m; };

    function pose(state, since, t, ctx) {
      const p = pose0(state, since, t, ctx || {});
      if (B.settle && ctx && ctx.path && !(states[state] || {}).travel) settleFeet(p, ctx, t, state);
      p.blink = blink(spec.v2 && ctx && ctx.path ? t + 2.9 * hash(ctx.path(0).x * 0.137) : t);   // each animal of a herd blinks in its own time (seeded by where it starts)
      if (state === 'nuzzle' && spec.v2) p.blink = Math.max(p.blink, smooth(since / 0.5) * (0.5 + 0.12 * Math.sin(TAU * t / 1.7)));   // half closed with pleasure
      const tw = ctx && ctx.turning;   // turning round: one diagonal pair of feet steps, then the other
      if (typeof tw === 'number') {
        const h = 0.13 * L * bell(1 - Math.abs(tw));
        for (const i of [0, 3]) p.f[i][1] = Math.min(p.f[i][1], -h);
        p.sy += 0.04 * L * (1 - Math.abs(tw)); p.neck += 5 * (1 - Math.abs(tw));
      }
      return p;
    }
    // body.settle: after a stop the paws that are not yet under the body step there, one by one, while it already stands (they never glide)
    function settleFeet(p, ctx, t, state) {
      let m = null; for (const q of ctx.moves || []) if (q.t1 > q.t0 && q.t0 <= t) m = q;
      const T = 1.3 / B.fk, e = m ? t - m.t1 : -1; if (e < 0 || e > T + 0.8 || faceOf(m) !== (ctx.facing || 1)) return;
      const lo = locomote(B, ctx, t), k = smooth((e - T) / 0.2);
      p.f = p.f.map((f, i) => { if (state === 'crouch' && f[1] > -0.01) { const q = lo.feet[i], u = clamp((e - T - (i % 3 ? 0.28 : 0)) / 0.3, 0, 1); return [lerp(q[0], f[0], smooth(u)), u > 0 && u < 1 ? -0.07 * L * bell(u) - 0.02 : Math.min(q[1], 0) * (1 - u), lerp(q[2], f[2], smooth(e / 0.3))]; } if (Math.abs(f[0] - B.neutral[i]) > 0.02 * L || f[1] < -0.01) return f; const q = lo.feet[i]; return [lerp(q[0], f[0], k), Math.min(f[1], q[1]), lerp(q[2], f[2], lo.stance[i] ? Math.max(k, smooth(e / 0.25)) : k)].concat(f.slice(3)); });
    }
    function pose0(state, since, t, ctx) {
      const args = ctx.args || {};
      let p = base(t);
      const sd = states[state] || {};
      // in a posture: look and the voice start from it, and the automatic return to standing keeps it
      if (OVER[state] || (state === 'stand' && ctx.change && ctx.change.auto)) {
        const pc = postureOf(ctx);
        if (pc) {
          p = pose0(pc.state, t - pc.t, t, Object.assign({}, ctx, { args: pc.args || {}, change: pc }));
          if (state === 'stand') return p;
          p.posture = 1;
        }
      }
      if (state === 'pounce') return pounce(p, since, t, ctx);
      if (sd.travel) {
        const lo = locomote(B, ctx, t);
        p.f = lo.feet.map(f => f.slice());
        p.sy -= lo.fr + lo.air; p.hy -= lo.hr + lo.air;
        const w = lo.w, ph = lo.phase, g = lo.g, low = g.low;
        const fc = Math.cos(TAU * (ph - 0.08));   // + gathered (back arched), - extended (back long and level, never sagging)
        p.flex += g.flex * Math.max(fc, 0) * clamp(lo.vr / 3, 0, 1) + 0.03 * w[2];
        p.hx += 0.09 * len * w[2] * fc * (B.hoof ? 0.6 : 1);
        const bob = clamp(lo.fr / (0.035 * L), -1.5, 1.5) * (1 - low);
        p.neck -= g.head * 14 * bob * (B.hoof ? 1.6 : 1) + 10 * w[1] + (B.hoof ? 14 : 26) * w[2];
        p.head -= 6 * w[1] + (B.hoof ? 4 : 12) * w[2] - g.head * 5 * bob;
        if (B.hoof) p.neck += 8 * w[2] * Math.sin(TAU * (ph - 0.2));   // the neck pumps with the stride
        const a = g.tail * clamp(lo.vr / 2, 0, 1);
        for (let i = 0; i < 5; i++) p.tail[i] += a * Math.sin(TAU * 2 * ph - 0.9 * (i + 1)) * (0.5 + 0.2 * i);
        p.tail[0] += (spec.tailRun || -6) * w[1] + (spec.tailRun || -6) * 2 * w[2];
        p.ear += -clamp(2.5 * lo.vr, 0, 35) + 7 * Math.sin(TAU * 2 * ph - 1.6) * clamp(lo.vr / 3, 0, 1);
        p.earFar = p.ear * 0.8;
        p.lay = clamp(2.5 * lo.vr, 0, 35) + (state === 'flee' ? 12 : 0);   // how far speed lays the ears back (the new look)
        p.mane = clamp(lo.vr / 8, 0, 1) * Math.sin(TAU * ph - 1);
        p.tongue = spec.pant ? clamp((lo.vr - 5) / 4, 0, 1) : 0;
        p.jaw = 0.25 * p.tongue;
        if (low > 0) {   // stalk: low, shoulder blades up, neck level, head held still, tail low with a twitching tip
          p.sy += 0.64 * L * low; p.hy += 0.46 * L * low; p.blade = low;
          p.neck = lerp(p.neck, -6, low); p.head = lerp(p.head, -4, low);
          p.sy += lo.fr * low;   // no bob: the head stays still
          const tl = [-32, 10, 14, 10, -26];
          for (let i = 0; i < 5; i++) p.tail[i] = lerp(p.tail[i], tl[i], low);
          p.tail[4] += low * 14 * Math.sin(t * 3.1) * Math.sin(t * 0.7);
          p.ear = lerp(p.ear, -6, low); p.earFar = p.ear;
        }
        if (g.stot) { p.flag = Math.max(p.flag, g.stot); p.neck += 10 * g.stot; p.head += 8 * g.stot; }
        if ((state === 'flee' || state === 'bound' || state === 'stot') && spec.flag) p.flag = Math.max(p.flag, smooth(lo.vr / 3));
        if (state === 'flee') { p.ear -= 12; p.earFar -= 12; }
        if (state === 'chase' && ctx.args && ctx.args.to !== undefined) p.eye = 0.2;
        if (p.flag > 0) { p.tail[0] = lerp(p.tail[0], 95, p.flag); p.tail[1] = lerp(p.tail[1], -10, p.flag); }
        // out of a crouch or a stalk it gathers and springs: down and back on the haunches, then the hind legs throw the chest up and forward
        if (state === 'back') {   // wary: weight on the haunches, head low, ears flat, eyes on what is in front
          const k = smooth(since / 0.35);
          p.sx -= 0.05 * c * k; p.hx -= 0.03 * c * k; p.sy += 0.09 * L * k; p.hy += 0.12 * L * k;
          aim(p, args.at || 'front', ctx, 0.7 * k);
          p.neck -= (B.hoof ? 6 : 14) * k; p.ear = lerp(p.ear, 34, k); p.earFar = lerp(p.earFar, 34, k); p.tail[0] -= 16 * k; p.tail[4] += 14 * k * Math.sin(t * 6);
          return p;
        }
        const ch = ctx.changes, was = ch && ctx.change ? ch[ch.indexOf(ctx.change) - 1] : null;
        if (was && /^(crouch|stalk)$/.test(was.state) && /^(chase|gallop|trot)$/.test(state) && since < 0.8) {
          const dn = win(since, -0.05, 0.12, 0.18, 0.30), up = win(since, 0.18, 0.32, 0.42, 0.75);
          p.sx -= 0.10 * c * dn - 0.10 * c * up; p.hx -= 0.13 * c * dn; p.sy += 0.26 * L * dn - 0.24 * L * up; p.hy += 0.20 * L * dn + 0.10 * L * up;
          p.neck += 6 * up - 10 * dn; p.head += 4 * dn - 5 * up; p.flex += 0.10 * dn - 0.04 * up; p.ear -= 14 * dn; p.earFar -= 14 * dn; p.tail[0] -= 14 * dn - 22 * up; p.eye = Math.max(p.eye, 0.4 * dn);
        }
        return p;
      }
      const posed = !!p.posture;
      if (state === 'stand') { idle(p, t, 1); return p; }
      if (state === 'wag') { idle(p, t, 0.5); wag(p, t, 22, 3.2); p.ear -= 8; p.tongue = spec.pant ? 0.6 : 0; p.jaw = 0.18 * p.tongue; return p; }
      if (state === 'look') { if (!posed) idle(p, t, 0.3); return aim(p, args.at, ctx); }
      if (state === 'nuzzle') { if (!posed) idle(p, t, 0.3); return nuzzle(p, since, t, args, ctx); }
      if (state === 'sit') return sit(p, since, t, args);
      if (state === 'crouch') {
        const k = smooth(since / 0.45);
        p = mixP(p, CROUCH, k);
        p.sy -= 0.008 * c * Math.sin(t * 1.4);   // slow, held breathing
        aim(p, args.at || 'front', ctx, 0.5 * k);
        p.head = lerp(p.head, -4, 0.5 * k);
        p.tail[4] += k * 16 * Math.sin(t * 3.3) * Math.sin(t * 0.8 + 1); p.tail[3] += k * 6 * Math.sin(t * 3.3 - 0.8);
        const T = +args.for || 0;
        if (T > 1.2) {   // the rear wiggles and the hind feet tread before the spring
          const wv = win(since, T - 1.1, T - 0.8, T - 0.15, T);
          p.hx += wv * 0.05 * c * Math.sin(TAU * 3.2 * since); p.hy -= wv * 0.06 * c;
          for (const i of [2, 3]) p.f[i][1] -= wv * 0.06 * L * Math.max(0, Math.sin(TAU * 3.2 * since + (i === 3 ? Math.PI : 0)));
        }
        p.ear -= 6 * k; p.earFar -= 6 * k;
        return p;
      }
      if (state === 'lie') {
        const st = base(t);
        p = halves(st, LIE, smooth((since - 0.35) / 0.65), smooth(since / 0.6));
        p.sy -= 0.012 * c * Math.sin(t * 1.5);
        idle(p, t, 0.5);
        return p;
      }
      if (state === 'getup') {
        p = halves(Object.assign({}, LIE, { blink: p.blink }), base(t), smooth(since / 0.55), smooth((since - 0.35) / 0.6));
        return p;
      }
      if (state === 'sniff' || state === 'graze') {
        const u = smooth(since / 0.5);
        const dur = state === 'sniff' ? (+args.for || 2.2) : 1e9, out = 1 - smooth((since - dur + 0.5) / 0.5);
        let k = u * out;
        if (state === 'graze') {   // every few seconds the head comes half up to chew and look about
          const cyc = 4.2, e = since - 1.6 - Math.floor((since - 1.6) / cyc) * cyc;
          if (since > 1.6) k *= 1 - 0.7 * win(e, 0, 0.45, 1.4, 1.9);
        }
        p.neck = lerp(p.neck, GROUND.neck - 4, k); p.head = lerp(p.head, state === 'graze' ? -82 : -72, k);
        p.sy += GROUND.sink * k; p.sx -= 0.05 * c * k; p.hy += 0.03 * c * k;
        if (state === 'sniff') {
          const burst = Math.sin(since * 2.4) > -0.2 ? 1 : 0;
          p.head += k * burst * 3.5 * Math.sin(since * TAU * 6.5);
          p.neck += k * 4 * Math.sin(since * 1.3);
          p.ear += 6 * k; p.earFar += 6 * k;
        } else {   // tug at the grass, then chew
          const tug = Math.pow(Math.max(0, Math.sin(since * TAU * 0.8)), 6);
          p.neck += k * 5 * tug; p.head += k * 8 * tug;
          p.jaw = 0.25 * Math.max(0, Math.sin(since * TAU * 2.1)) * (k > 0.5 ? 1 - tug : 1);
          idle(p, t, 0.6);
          p.ear += 4 * Math.sin(t * 0.9);
        }
        p.tail[0] += 8 * k; for (let i = 0; i < 5; i++) p.tail[i] += k * 6 * Math.sin(t * 2.2 - i * 0.7);
        return p;
      }
      if (state === 'startle') return startle(p, since, t);
      if (state === 'howl') {
        const T = +args.for || 2.8, k = win(since, 0.05, 0.6, T - 0.6, T - 0.05), j = win(since, 0.4, 0.75, T - 0.75, T - 0.4);
        p.glance *= 1 - k; p.neck = lerp(p.neck, 74 - (posed ? 24 : 0), k); p.head = lerp(p.head, 52 + 2 * Math.sin(t * 5), k); p.jaw = 0.55 * j * (0.9 + 0.1 * Math.sin(t * 9)); p.mouth = j; p.squint = 1.4 * k; p.lay = 22 * k;
        p.sy -= 0.05 * c * k; p.tail[0] -= 8 * k; return p;
      }
      if (state === voice) {
        if (!posed) idle(p, t, 0.2);
        const n = Math.max(1, Math.round(+args.times || (voice === 'roar' ? 1 : 2)));
        aim(p, args.at || 'front', ctx, posed ? 0.6 : 1);
        if (voice === 'roar') return roar(p, since, t, n);
        p.head += 6;
        let j = 0, jolt = 0;
        for (let k = 0; k < n; k++) {
          const e = since - 0.12 - k * per;
          if (voice === 'meow') j = Math.max(j, win(e, 0, 0.12, 0.45, 0.7));
          else j = Math.max(j, win(e, 0, 0.05, 0.12, 0.3));
          jolt = Math.max(jolt, (e > -0.06 && e < 0.4) ? Math.sin(Math.PI * clamp((e + 0.06) / 0.46, 0, 1)) * Math.exp(-Math.max(0, e) * 5) : 0);
        }
        p.jaw = j; p.mouth = voice === 'meow' ? j : 0;
        p.sy -= 0.07 * c * jolt; p.sx -= 0.05 * c * jolt; p.hy -= (posed ? 0 : 0.02) * c * jolt;
        p.neck += 10 * jolt; p.head += 10 * j;
        p.ear -= 10 * jolt; p.earFar -= 8 * jolt;
        p.tail[0] += 15 * jolt; p.tail[1] += 6 * jolt;
        return p;
      }
      if (state === 'stretch') {
        const T = +args.for || 2.6;
        const k = win(since, 0.05, 0.75, T - 0.75, T - 0.05);
        const st = base(t);
        p = mixP(st, BOW, k);
        const into = since < T / 2;
        for (const i of [0, 1]) p.f[i][1] -= 0.16 * L * bell(into ? (since - 0.05) / 0.7 : (since - T + 0.75) / 0.7);
        p.jaw = win(since, 0.8, 1.05, 1.6, 1.9); p.squint = p.jaw;
        p.head += 18 * p.jaw; p.ear -= 15 * p.jaw;
        p.tail[0] += 10 * k * Math.sin(t * 2);
        return p;
      }
      if (state === 'shake') {
        const T = 1.3, env = Math.pow(bell(since / T), 0.6), w = TAU * 6.5 * since;
        p.sy += 0.05 * c * env * Math.sin(w); p.hy -= 0.05 * c * env * Math.sin(w);
        p.sx -= 0.02 * c * env;
        p.flex += 0.08 * env * Math.sin(w + 1);
        p.head += 12 * env * Math.sin(w - 0.5); p.neck += 6 * env * Math.sin(w - 0.3);
        p.ear += 45 * env * Math.sin(w - 1.4); p.earFar += 45 * env * Math.sin(w - 1.1);
        for (let i = 0; i < 5; i++) p.tail[i] += 22 * env * Math.sin(w - 0.8 * (i + 1));
        p.mane = env * Math.sin(w);
        p.shake = env * Math.sin(w * 0.5); p.squint = env;
        for (const i of [0, 1, 2, 3]) p.f[i][0] += (i % 2 ? 1 : -1) * 0.04 * L * smooth(since / 0.2);
        return p;
      }
      idle(p, t, 1);
      return p;
    }

    // nuzzle: the neck turns and the chest shifts until the crown of the head is under the hand; it rubs a little, eyes half shut
    const CROWN = (() => {   // from the end of the neck to the top of the skull, px (y down), as src-human/8-beast.js seats the head
      const V = spec.v2, R = V ? (V.R || 0.25) * B.height : 0, h = V && V.head || {}, st = h.seat || [0.30, 0.22];
      return V ? [R * (st[0] * Math.sin((h.yaw === undefined ? 44 : h.yaw) * D2R) - 0.05), -R * (st[1] + 0.95)] : [0.3 * B.head, -0.42 * B.head];
    })();
    // where the crown is while the animal just stands, sits, lies or crouches: a person reaches for it there (px from its feet)
    function crownAt(posture, t) {
      const p = pose0(posture, 9, t, {}), dx = p.sx - p.hx, dy = p.sy - p.hy, l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], d = dirv(Math.atan2(-dy, dx) / D2R + p.neck);
      return [p.sx + 0.05 * c * u[0] + 0.22 * c * u[1] + d[0] * B.neck + CROWN[0], p.sy + 0.05 * c * u[1] - 0.22 * c * u[0] + d[1] * B.neck + CROWN[1]];
    }
    function nuzzle(p, since, t, args, ctx) {
      const k = smooth(since / 0.55), at = args.at, near = tt => ctx.place(at + '.hand', tt) || ctx.place(at, tt); let w = ctx.place && at !== undefined && at !== 'front' ? near(t) : null;
      if (w && spec.v2) { let x = 0, y = 0; const n = 6; for (let i = 0; i < n; i++) { const q = near(Math.max(0, t + 0.86 * ((i + 0.5) / n - 0.5))); x += q[0] / n; y += q[1] / n; } w = [lerp(x, w[0], 0.3), lerp(y, w[1], 0.3)]; }   // a stroking hand moves over the head: the head stays under the middle of the strokes and only leans along
      p.head = lerp(p.head, 7, k);
      if (w) {
        const sc = ctx.scale || 1, T = [(w[0] - ctx.x) * (ctx.facing || 1) / sc - CROWN[0], (w[1] - ctx.y) / sc - CROWN[1]];   // where the neck has to end
        const dx = p.sx - p.hx, dy = p.sy - p.hy, l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], N0 = [p.sx + 0.05 * c * u[0] + 0.22 * c * u[1], p.sy + 0.05 * c * u[1] - 0.22 * c * u[0]];
        const a = clamp(Math.atan2(-(T[1] - N0[1]), T[0] - N0[0]) / D2R, -15, 105), d = dirv(a);
        p.neck = lerp(p.neck, a - Math.atan2(-dy, dx) / D2R, k);
        p.sx += k * clamp(T[0] - N0[0] - d[0] * B.neck, -0.3 * L, 0.3 * L); p.sy += k * clamp(T[1] - N0[1] - d[1] * B.neck, -0.1 * L, 0.35 * L);
      }
      p.head += k * 3 * Math.sin(t * 4.6); p.squint = (spec.v2 ? 0.78 : 0.62) * k; if (spec.v2 && spec.wag !== false) wag(p, t, 14 * k, 2.4); p.ear += 12 * k; p.earFar += 12 * k;
      return p;
    }
    // sit: the hind end goes down first, the front paws shuffle once, the chest settles with a small bounce
    function sit(p, since, t, args) {
      const uh = smooth(since / 0.55), uf = smooth((since - 0.12) / 0.6);
      p = halves(p, SIT, uf, uh);
      const settle = Math.sin(clamp((since - 0.5) / 0.5, 0, 1) * Math.PI) * Math.exp(-Math.max(0, since - 0.5) * 3);
      p.hy += 0.05 * c * settle; p.sy += 0.03 * c * settle;
      // one front paw re-placed after the sit, as a dog does to square up
      const step = win(since, 0.75, 0.9, 0.95, 1.1);
      p.f[0][1] -= 0.12 * L * step; p.f[0][0] += 0.04 * L * smooth((since - 0.8) / 0.25);
      p.sy -= 0.016 * c * Math.sin(t * 1.6);   // breathing
      idle(p, t, 0.8);
      p.head += 5 * win(Math.sin(t * 0.37 + seed), 0.6, 0.8, 2, 2) * (since > 1.5 ? 1 : 0);   // a head tilt now and then
      if (+args.wag) {
        const a = 10 * +args.wag * smooth((since - 0.5) / 0.5);
        wag(p, t, a, 2.6); p.tail[0] += 4 * smooth(since / 0.6);
        p.tongue = spec.pant ? 0.7 : 0; p.jaw = 0.2 * p.tongue;
      }
      if (spec.curl) {   // the tail drops to the ground behind, sweeps forward round the near hind paw, tip turned up
        const dirs = [255, 345, 2, 8, 55];   // absolute directions of the five segments (0 forward, 90 up)
        const pitch = Math.atan2(-(p.sy - p.hy), p.sx - p.hx) / D2R;
        const curl = dirs.map((a, i) => wrap((i ? dirs[i - 1] - a : 180 + pitch - a) / 360) * 360);
        const k = smooth((since - 0.35) / 0.9);
        p.tailFront = k > 0.3 ? 1 : 0;
        for (let i = 0; i < 5; i++) p.tail[i] = lerp(p.tail[i], curl[i], smooth((since - 0.3 - 0.1 * i) / 0.7));
        p.tail[4] += 18 * k * Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1);
        p.tail[3] += 5 * k * Math.sin(t * 2.3 - 0.7);
      }
      return p;
    }

    // startle: a freeze, head and ears snap up, a stiff jump on the spot, the tail flags up; then alert
    function startle(p, since, t) {
      const up = smooth(since / 0.1);
      p.neck += 18 * up; p.head += 22 * up; p.ear -= 22 * up; p.earFar -= 22 * up; p.eye = 0.4 * up;
      p.tail[0] += 25 * up; p.flag = spec.flag ? up : 0;
      if (p.flag) { p.tail[0] = lerp(p.tail[0], 95, p.flag); p.tail[1] = lerp(p.tail[1], -10, p.flag); }
      const dip = win(since, 0.04, 0.12, 0.12, 0.18) + win(since, 0.5, 0.56, 0.6, 0.78) * 0.8;
      p.sy += 0.08 * L * dip; p.hy += 0.1 * L * dip;
      const T = 0.36, e = (since - 0.16) / T;
      if (e > 0 && e < 1) {
        const h = B.gpx * T * T / 8 * 4 * e * (1 - e);
        raise(p, Math.min(h, 0.6 * L));
        for (const i of [0, 1, 2, 3]) p.f[i][1] -= 0.08 * L * bell(e);   // feet tuck a little
        p.hx -= 0.06 * L * bell(e); p.sx -= 0.06 * L * bell(e);
      }
      p.flex += 0.05 * bell(clamp(e, 0, 1));
      return p;
    }

    // roar: draw back and fill the chest, then throw the head forward and down with the jaw wide, ears flat
    function roar(p, since, t, n) {
      let j = 0, pull = 0, push = 0;
      for (let k = 0; k < n; k++) {
        const e = since - k * per;
        pull = Math.max(pull, win(e, 0, 0.3, 0.32, 0.5));
        push = Math.max(push, win(e, 0.3, 0.45, 1.35, 1.75));
        j = Math.max(j, win(e, 0.32, 0.45, 1.3, 1.65));
      }
      const quiver = j * Math.sin(since * TAU * 11) * 0.5;
      p.neck += 14 * pull - 16 * push; p.head += 14 * pull - 4 * push + quiver * 2;
      p.sy -= 0.08 * c * pull; p.sx -= 0.06 * c * pull; p.hx -= 0.03 * c * pull;
      p.sx += 0.08 * c * push; p.sy += 0.05 * c * push;
      p.jaw = j; p.mouth = j; p.squint = 0.6 * j;
      p.ear += 30 * push; p.earFar += 30 * push;
      p.mane = 0.4 * push * Math.sin(since * TAU * 3);
      p.tail[0] += 12 * push; for (let i = 0; i < 5; i++) p.tail[i] += 10 * push * Math.sin(t * 4 - i);
      return p;
    }

    // pounce: gather, spring with the hind legs, fly level with the fore legs reaching, land front feet first
    function pounce(p, since, t, ctx) {
      const m = curMove(ctx, t), T = m ? m.t1 - m.t0 : 1.3, tg = 0.34, tl = 0.42, tf = Math.max(0.25, T - tg - tl);
      const dist = m ? Math.abs(m.to[0] - m.from[0]) : 0;
      const ox = tt => dist * pounceX(tt, T);                      // how far the origin has come (local px)
      const prev = ctx.changes && ctx.change ? ctx.changes[ctx.changes.indexOf(ctx.change) - 1] : null;
      const cr = mixP(p, CROUCH, prev && prev.state === 'crouch' ? 1 : smooth(since / tg));
      if (since < tg) {   // gather: down into the crouch, hind feet tread
        const g = since / tg;
        cr.hy -= 0.05 * c * win(g, 0.5, 0.8, 0.9, 1); cr.tail[4] += 20 * Math.sin(since * 20);
        cr.f[2][1] -= 0.05 * L * win(g, 0.3, 0.5, 0.5, 0.7); cr.f[3][1] -= 0.05 * L * win(g, 0.55, 0.7, 0.7, 0.9);
        return cr;
      }
      const e = (since - tg) / tf;
      const H = Math.min(0.8 * L, B.gpx * tf * tf / 8);
      if (e < 1) {   // in the air: the body follows a ballistic arc; pitch nose-up, level, nose-down
        const q = base(t);
        const h = H * 4 * e * (1 - e);
        const lowStart = (1 - smooth(e / 0.3)) * 0.3 * L;
        q.sy = -B.SJ + lowStart - h - 0.12 * L * (1 - e) + 0.12 * L * e; q.hy = -B.HJ + lowStart - h + 0.1 * L * (1 - e) - 0.06 * L * e;
        q.sx = len / 2 + 0.05 * L * bell(e); q.hx = -len / 2 - 0.06 * L * bell(e);
        q.f[0] = hang(B, q, 0, lerp(-12, -58, smooth(e)), 0.96, lerp(160, 110, e));
        q.f[1] = hang(B, q, 1, lerp(-20, -64, smooth(e)), 0.93, lerp(160, 110, e));
        q.f[2] = hang(B, q, 2, lerp(-130, -75, smooth(e)), lerp(0.98, 0.7, e), lerp(170, 140, e));
        q.f[3] = hang(B, q, 3, lerp(-135, -80, smooth(e)), lerp(0.98, 0.7, e), lerp(170, 140, e));
        q.neck = lerp(18, 0, e); q.head = lerp(4, -14, e); q.ear = -18; q.earFar = -18; q.blade = 0.3;
        q.flex = -0.02 + 0.04 * e; q.jaw = 0.3 * win(e, 0.4, 0.7, 1, 1.2);
        q.tail = [lerp(-10, 20, e), -8, -10, -8, -6];
        for (const f of q.f) f[1] = Math.min(f[1], 0);
        return q;
      }
      // landing: fore feet planted where they touched down, the hind end comes down and the body absorbs
      const l = clamp((since - tg - tf) / tl, 0, 1);
      const q = base(t), land = ox(tg + tf), now = ox(since);
      const fl = [len / 2 + 0.55 * L, len / 2 + 0.45 * L].map(x => x + land - now);
      q.f[0] = [fl[0], 0, lerp(110, 100, l)]; q.f[1] = [fl[1], 0, lerp(110, 100, l)];
      const hl = smooth((l - 0.15) / 0.55);
      q.f[2] = [lerp(B.neutral[2] - 0.6 * L, B.neutral[2] + 0.1 * L, hl), -0.25 * L * bell(clamp(l / 0.75, 0, 1)), lerp(150, 115, hl)];
      q.f[3] = [lerp(B.neutral[3] - 0.65 * L, B.neutral[3] + 0.05 * L, hl), -0.25 * L * bell(clamp((l - 0.05) / 0.75, 0, 1)), lerp(150, 115, hl)];
      const ab = bell(clamp(l / 0.8, 0, 1));
      q.sy += 0.22 * L * ab; q.hy -= 0.1 * L * (1 - hl) - 0.12 * L * ab * hl;
      q.sx = lerp(len / 2 + 0.05 * L, len / 2, l);
      q.neck = lerp(0, -6, ab); q.head = lerp(-14, -6, l); q.ear = -14 * (1 - l); q.earFar = q.ear;
      q.tail = [lerp(20, B.tailCarry, l), -8, -6, -4, -2];
      return q;
    }
    // the pounce's travel: still while gathering, steady in the air, a short slide to a stop after landing
    function pounceX(tt, T) {
      const tg = 0.34, tl = 0.42, tf = Math.max(0.25, T - tg - tl);
      if (tt <= tg) return 0;
      if (tt < tg + tf) return 0.92 * (tt - tg) / tf;
      const e = clamp((tt - tg - tf) / tl, 0, 1);
      return 0.92 + 0.08 * (1 - (1 - e) * (1 - e));
    }

    // ---- render ----
    const pat = B.pattern ? Object.assign({ type: 'stripes', n: 10, width: 0.11, legs: true, neck: true, tail: true, full: false, size: 0.07 }, B.pattern) : null;
    const patC = i => (i % 2 ? (C.stripeDark || C.stripe) : C.stripe);
    const marksOf = (() => {   // fixed per animal: stripe and spot places along the body (s), and how far down they run
      if (!pat) return [];
      const o = [], rnd = k => hash(seed * 31 + k * 7.3);
      if (pat.type === 'stripes') for (let k = 0; k < pat.n; k++) o.push({ s: (pat.full ? 0.03 : 0.04) + (pat.full ? 0.99 : 0.9) * (k + 0.5 + 0.35 * (rnd(k) - 0.5)) / pat.n, d: pat.full ? 1 : 0.45 + 0.45 * rnd(k + 50), w: pat.width * (0.7 + 0.6 * rnd(k + 90)), lean: 0.06 * (rnd(k + 20) - 0.5) - 0.03 });
      else for (let k = 0; k < pat.n; k++) o.push({ s: 0.06 + 0.86 * rnd(k), h: rnd(k + 40), r: pat.size * (0.7 + 0.6 * rnd(k + 80)) });
      return o;
    })();
    const bodyLib = () => typeof module === 'object' && module.exports ? require('./body.js') : g.CharBody;
    function render(p, t, env) {
      if (spec.v2) p = fitLegs(B, p);
      const H = [p.hx, p.hy], S = [p.sx, p.sy];
      const dx = S[0] - H[0], dy = S[1] - H[1], Ls = Math.hypot(dx, dy) || 1;
      const u = [dx / Ls, dy / Ls], n = [u[1], -u[0]];
      const pitch = Math.atan2(-dy, dx) / D2R;
      const sh = p.shake || 0;
      const at = (s, sa, h) => {
        const hh = (h + p.flex * 0.9 * bell(clamp(s, 0, 1)) + sh * 0.05 * Math.sin(s * 9 + h * 7)) * c;
        const ss = s * Ls + sa * c;
        return [H[0] + u[0] * ss + n[0] * hh, H[1] + u[1] * ss + n[1] * hh];
      };
      const tk = B.tuck, bl = (p.blade || 0) * 0.12;
      const str = clamp((Ls / len - 1) * 5, 0, 1) * 0.1;   // a stretched back stays level instead of dipping in the middle
      const torso = [[0, -0.42, 0.05], [0, -0.3, 0.32], [0.05, 0, 0.48], [0.45, 0, 0.42 + str], [0.82, 0, 0.55 + bl], [0.95, 0.05, 0.5 + 0.5 * bl], [1, 0.22, 0.46],
        [1, 0.45, 0.08], [1, 0.36, -0.3], [1, 0.08, -0.5], [0.72, 0, -0.52], [0.48, 0, -0.5 + 0.3 * tk], [0.22, 0, -0.38 + 0.15 * tk], [0, -0.05, -0.42], [0, -0.3, -0.28]].map(q => at(q[0], q[1], q[2]));
      const legs = [0, 1, 2, 3].map(i => legJoints(B, p, i));
      const th = B.thick;
      const coat = C.coat, dark = C.coatDark;
      const pawC = i => (i % 2 ? (C.pawDark || dark) : (C.paw || coat));
      const legC = i => (i % 2 ? dark : coat);
      const drawLeg = i => {
        const J = legs[i], col = legC(i), front = i < 2;
        let o = '';
        const wl = L * th;
        const st = pat && pat.legs && pat.type === 'stripes', full = st && pat.full;
        if (B.hoof) {   // hoofed: muscled forearm and gaskin over a thin cannon, with knobs at knee, hock and fetlock
          const W = Object.assign({ forearm: [0.17, 0.1], cannon: 0.07, joint: 0.095 }, B.legW || {}), wl = Math.min(L, 1.1 * c) * th, cw = W.cannon * wl;   // widths follow the barrel, not the leg length
          if (front) {
            o += limb(J.root, J.knee, 0.36 * c * th, W.forearm[0] * wl * 1.1, col);
            if (st) for (let k = 0; k < 3; k++) o += band(J.root, J.knee, 0.3 + 0.22 * k, 0.08 * c, 0.3 * c * th, patC(i), 0.3);
            o += limb(J.knee, J.mid, W.forearm[0] * wl, W.forearm[1] * wl, col);
          } else {
            o += limb(J.root, J.knee, 0.5 * c * th, 0.24 * wl, col);
            const hc = [lerp(J.root[0], J.knee[0], 0.42), lerp(J.root[1], J.knee[1], 0.42)];
            const ha = Math.atan2(J.knee[1] - J.root[1], J.knee[0] - J.root[0]) / D2R, hl = 0.5 * Math.hypot(J.knee[0] - J.root[0], J.knee[1] - J.root[1]) + 0.08 * c;
            o += ell(hc, hl, 0.3 * c * th, ha, col);
            if (st) for (let k = 0; k < 3; k++) o += band(J.root, J.knee, 0.2 + 0.2 * k, 0.09 * c, 0.5 * c * th, patC(i), 0.4);
            o += limb(J.knee, J.mid, W.forearm[0] * wl * 1.05, W.forearm[1] * wl * 0.95, col);
          }
          o += limb(J.mid, J.paw, cw, cw * 0.95, col);
          const fet = [lerp(J.paw[0], J.mid[0], 0.14), lerp(J.paw[1], J.mid[1], 0.14)];
          o += `<circle cx="${r1(J.mid[0])}" cy="${r1(J.mid[1])}" r="${r1(W.joint * wl / 2)}" fill="${col}"/><circle cx="${r1(fet[0])}" cy="${r1(fet[1])}" r="${r1(0.85 * W.joint * wl / 2)}" fill="${col}"/>`;
          if (st) {
            o += band(J.knee, J.mid, 0.3, 0.07 * c, W.forearm[0] * wl * 1.05, patC(i), 0.3) + band(J.knee, J.mid, 0.65, 0.06 * c, W.forearm[1] * wl * 1.1, patC(i), 0.3);
            if (full) for (const uu of [0.3, 0.55, 0.78]) o += band(J.mid, J.paw, uu, 0.045 * c, cw * 1.1, patC(i), 0);
          }
        } else {
          if (front) {
            o += limb(J.root, J.knee, 0.34 * c * th, 0.2 * wl, col);
            o += limb(J.knee, J.mid, 0.19 * wl, 0.13 * wl, col);
            o += limb(J.mid, J.paw, 0.13 * wl, 0.12 * wl, col);
          } else {
            o += limb(J.root, J.knee, 0.5 * c * th, 0.24 * wl, col);
            const hc = [lerp(J.root[0], J.knee[0], 0.42), lerp(J.root[1], J.knee[1], 0.42)];   // the haunch
            const ha = Math.atan2(J.knee[1] - J.root[1], J.knee[0] - J.root[0]) / D2R, hl = 0.5 * Math.hypot(J.knee[0] - J.root[0], J.knee[1] - J.root[1]) + 0.08 * c;
            o += ell(hc, hl, 0.3 * c * th, ha, col);
            if (st) for (let k = 0; k < 3; k++) o += band(J.root, J.knee, 0.2 + 0.2 * k, 0.09 * c, 0.5 * c * th, patC(i), 0.4);
            o += limb(J.knee, J.mid, 0.19 * wl, 0.11 * wl, col);
            o += limb(J.mid, J.paw, 0.11 * wl, 0.12 * wl, col);
          }
          if (st) {
            o += band(J.knee, J.mid, 0.3, 0.07 * c, 0.15 * wl, patC(i), 0.3) + band(J.knee, J.mid, 0.65, 0.06 * c, 0.13 * wl, patC(i), 0.3);
            if (front) o += band(J.root, J.knee, 0.65, 0.08 * c, 0.25 * wl, patC(i), 0.3);
          }
        }
        const pa = p.f[i][1] < -0.5 ? (p.f[i][2] - (front ? 100 : 105)) * 0.6 : 0;
        if (B.hoof) {   // a small hoof: flat sole, sloping front wall
          const z = 0.11 * L * B.paw, a = -pa * D2R, ca = Math.cos(a), sa = Math.sin(a);
          const P = q => [J.paw[0] + q[0] * ca - q[1] * sa, J.paw[1] + q[0] * sa + q[1] * ca];
          o += `<path d="M${P2(P([-0.45 * z, 0]))}L${P2(P([0.6 * z, 0]))}L${P2(P([0.25 * z, -0.75 * z]))}L${P2(P([-0.4 * z, -0.8 * z]))}Z" fill="${i % 2 ? C.hoofDark : C.hoof}"/>`;
        } else o += ell([J.paw[0] + 0.05 * L, J.paw[1] - 0.05 * L * B.paw], 0.13 * L * B.paw, 0.065 * L * B.paw, -pa, pawC(i));
        return o;
      };
      // tail chain; a segment swung out of the picture (yaw) looks shorter
      const tailPts = [at(0, -0.3, 0.3)];
      let ta = 180 + pitch - p.tail[0];
      const segL = B.tail / 5, yaw = p.yaw || [0, 0, 0, 0, 0];
      for (let i = 0; i < 5; i++) {
        if (i) ta -= p.tail[i];
        const d = dirv(ta), q = tailPts[i], sl = segL * Math.cos(clamp(yaw[i], -80, 80) * D2R);
        tailPts.push([q[0] + d[0] * sl, Math.min(q[1] + d[1] * sl, -0.12 * c)]);   // a tail lies on the ground, never under it
      }
      let tail = '';
      const tw = B.tailWidth, flag = p.flag > 0.5 && C.flag;
      if (p.tailFront > 0.5) for (let i = 0; i < 5; i++) tail += limb(tailPts[i], tailPts[i + 1], lerp(tw[0], tw[1], i / 5) * c + 0.1 * c, lerp(tw[0], tw[1], (i + 1) / 5) * c + 0.1 * c, C.coatDark);   // a shadow edge where it lies over the haunch
      for (let i = 0; i < 5; i++) tail += limb(tailPts[i], tailPts[i + 1], lerp(tw[0], tw[1], i / 5) * c, lerp(tw[0], tw[1], (i + 1) / 5) * c, flag ? C.flag : i === 4 && C.tailTip ? C.tailTip : coat);
      if (pat && pat.tail && pat.type === 'stripes') for (let i = 1; i < 4; i++) tail += band(tailPts[i], tailPts[i + 1], 0.5, 0.35 * segL, lerp(tw[0], tw[1], (i + 0.5) / 5) * c * 1.05, C.stripe);
      const ym = (yaw[1] + yaw[2] + yaw[3]) / 3;
      // neck and head
      const N0 = at(1, 0.05, 0.22);
      const na = pitch + p.neck, bend = B.neckBend || 0;
      let N1, Nm = null;
      if (bend) { const d1 = dirv(na - bend); Nm = [N0[0] + d1[0] * B.neck / 2, N0[1] + d1[1] * B.neck / 2]; const d2 = dirv(na + bend); N1 = [Nm[0] + d2[0] * B.neck / 2, Nm[1] + d2[1] * B.neck / 2]; }
      else { const nd = dirv(na); N1 = [N0[0] + nd[0] * B.neck, N0[1] + nd[1] * B.neck]; }
      if (spec.v2 && bodyLib()) return bodyLib().quad(spec, B, p, { at, legs, tail: tailPts, yaw, N0, N1, Nm, pitch }, Object.assign({ t: t || 0 }, env));   // the new look: src-human/8-beast.js
      const nw0 = 0.62 * c * th * B.neckThick, nw1 = 0.5 * B.head * Math.min(1, B.neckThick);
      let neck = Nm ? limb(N0, Nm, nw0, lerp(nw0, nw1, 0.5), coat) + limb(Nm, N1, lerp(nw0, nw1, 0.5), nw1, coat) : limb(N0, N1, nw0, nw1, coat);
      if (pat && pat.neck && pat.type === 'stripes') {
        const segs = Nm ? [[N0, Nm], [Nm, N1]] : [[N0, N1]];
        const nn = Math.max(1, Math.round((pat.neckN || 3) / segs.length)), nwid = (pat.neckWidth || 0.08) * c;
        for (const [a, b] of segs) for (let k = 0; k < nn; k++) { const uu = (k + 0.6) / (nn + 0.2); neck += band(a, b, uu, nwid, lerp(nw0, nw1, uu) * (pat.full ? 1.02 : 0.9), C.stripe, 0.2); }
      }
      const kit = { r1, P2, blob, blobD, limb, band, ell, ear, dirv, lerp, clamp, at, B, C, legs, antlers, horns };
      const headSvg = spec.head ? spec.head(p, B, C, kit) : ell([0.4 * B.head, 0], 0.5 * B.head, 0.3 * B.head, 0, coat);
      let headFar = spec.headFar ? spec.headFar(p, B, C, kit) : '';
      let headNear = '';
      const sway = 2 * (p.mane || 0);
      if (B.antlers) { headFar = `<g transform="translate(${r1(-0.05 * B.head)} ${r1(-0.02 * B.head)})">${antlers(B.antlers, B.head, C.antlerDark, sway)}</g>` + headFar; headNear += antlers(B.antlers, B.head, C.antler, sway); }
      if (B.horns) { headFar = `<g transform="translate(${r1(-0.06 * B.head)} 0)">${horns(B.horns, B.head, C.hornDark)}</g>` + headFar; headNear += horns(B.horns, B.head, C.horn); }
      const HT = `translate(${P2(N1)}) rotate(${r1(-p.head)})`;
      // mane: a ruff round the neck and the back of the head, or a crest along the top of the neck
      let maneBack = '', maneFront = '';
      if (B.mane) {
        const M = Object.assign({ style: 'ruff', size: 1 }, B.mane), mc = C.mane || C.coatDark, md = C.maneDark || C.coatDark;
        const sw = p.mane || 0;
        if (M.style === 'ruff') {
          const cen = [lerp(N0[0], N1[0], 0.62), lerp(N0[1], N1[1], 0.62)], R = 0.75 * B.head * M.size, ruff = (r, k0) => {
            const pts = [];
            for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, rr = r * (k % 2 ? 0.78 : 1.06 + 0.08 * Math.sin(k * 1.7 + k0 + sw * 2)); pts.push([cen[0] + Math.cos(a) * rr * 1.08 - 0.12 * R, cen[1] + Math.sin(a) * rr]); }
            return pts;
          };
          maneBack = blob(ruff(R * 1.08, 1), md);
          maneFront = blob(ruff(R * 0.88, 2).map(q => [q[0] - 0.08 * R, q[1] + 0.06 * R]), mc);
        } else {   // crest: short upright hair along the top edge of the neck
          const segs = Nm ? [[N0, Nm], [Nm, N1]] : [[N0, N1]];
          for (const [a, b] of segs) {
            const ddx = b[0] - a[0], ddy = b[1] - a[1], l = Math.hypot(ddx, ddy) || 1, nx = ddy / l, ny = -ddx / l, pts = [];
            const half = k => lerp(nw0, nw1, k) / 2;
            for (let k = 0; k <= 6; k++) { const q = k / 6; pts.push([a[0] + ddx * q + nx * (half(q) - 0.02 * c), a[1] + ddy * q + ny * (half(q) - 0.02 * c)]); }
            for (let k = 6; k >= 0; k--) { const q = k / 6, hgt = (0.18 + 0.04 * Math.sin(k * 2.1 + sw)) * c * M.size; pts.push([a[0] + ddx * q + nx * (half(q) + hgt) - ddx / l * 0.03 * c * sw, a[1] + ddy * q + ny * (half(q) + hgt)]); }
            maneFront += blob(pts, mc);
          }
        }
      }
      let o = '';
      o += `<g transform="${HT}">${headFar}</g>`;
      const front = p.tailFront > 0.5 || ym > 25;
      o += drawLeg(3) + drawLeg(1) + (front ? '' : tail);
      o += blob(torso, coat);
      if (B.hump) {   // one or two humps on the back, carried with the spine
        const Hm = Object.assign({ n: 1, size: 0.6, at: 0.55 }, B.hump);
        for (let k = 0; k < Hm.n; k++) {
          const s0 = Hm.n === 1 ? Hm.at : Hm.at - 0.17 + 0.34 * k, z = Hm.size;
          o += blob([at(s0 - 0.24, 0, 0.36), at(s0 - 0.12, 0, 0.45 + 0.55 * z), at(s0 + 0.02, 0, 0.5 + 0.8 * z), at(s0 + 0.14, 0, 0.45 + 0.5 * z), at(s0 + 0.24, 0, 0.36), at(s0, 0, 0.2)], coat);
        }
      }
      if (C.belly) o += blob([at(0.95, 0.1, -0.22), at(0.98, 0.3, -0.3), at(0.9, 0.05, -0.5), at(0.6, 0, -0.5), at(0.5, 0, -0.42 + 0.3 * tk)], C.belly);
      if (pat) {   // stripes or spots that ride on the body (they follow the spine as it bends)
        const lo = s => s < 0.22 ? lerp(-0.42, -0.38 + 0.15 * tk, s / 0.22) : s < 0.48 ? lerp(-0.38 + 0.15 * tk, -0.5 + 0.3 * tk, (s - 0.22) / 0.26) : s < 0.72 ? lerp(-0.5 + 0.3 * tk, -0.52, (s - 0.48) / 0.24) : -0.5;
        const hi = s => s < 0.45 ? lerp(0.46, 0.4, s / 0.45) : lerp(0.4, 0.5, (s - 0.45) / 0.5);
        for (const m of marksOf) {
          if (pat.type === 'stripes') {
            const top = hi(m.s) - 0.03, bot = lerp(top, lo(m.s) + 0.1, m.d), pts = [], w = m.w;
            for (let k = 0; k <= 4; k++) { const q = k / 4, h = lerp(top, bot, q); pts.push(at(m.s + m.lean * q + 0.02 * Math.sin(q * 5 + m.s * 20), -w / 2 * (1 - 0.8 * q * q), h)); }
            for (let k = 4; k >= 0; k--) { const q = k / 4, h = lerp(top, bot, q); pts.push(at(m.s + m.lean * q + 0.02 * Math.sin(q * 5 + m.s * 20), w / 2 * (1 - 0.8 * q * q), h)); }
            o += blob(pts, C.stripe);
          } else {
            const h = lerp(lo(m.s) + 0.15, hi(m.s) - 0.12, m.h), q = at(m.s, 0, h);
            o += ell(q, m.r * c, m.r * c * 0.8, pitch * -1 + 20 * (m.h - 0.5), C.stripe);
            if (pat.type === 'rosettes') o += ell(q, m.r * c * 0.55, m.r * c * 0.42, -pitch, C.spotInner || C.coatDark);
          }
        }
      }
      if (spec.marks) o += spec.marks(p, B, C, kit);
      o += maneBack + neck + (spec.collar ? spec.collar(p, B, C, kit, N0, N1) : '') + maneFront;
      o += drawLeg(2) + drawLeg(0) + (front ? tail : '');
      o += `<g transform="${HT}">${headSvg}${headNear}</g>`;
      return o;
    }

    const def = {
      name: spec.name, look: spec.v2 ? 'v2' : 'classic', height: Math.round(B.total), initial: 'stand', blend: 0.25, quad: true, body: B, turnView: !!spec.v2, turnTime: r1(clamp(0.4 * B.ramp / 0.5, 0.36, 0.5)),
      states, pose, render, ease: easeFor(B, pounceX), crown: spec.v2 ? crownAt : undefined,
      draw: (t, state, since) => render(pose(state, since, t, {})),
    };
    return def;
  }

  // Travel speed profile: speed ramps up over the first ~0.6 s and down over the last ~0.6 s; a move that
  // starts as the last one ends (same direction) carries its speed on, so walk -> trot never stops.
  // A pounce has its own profile (still, then flying, then a short slide).
  function easeFor(B, pounceX) {
    const prof = (m, moves, depth) => {
      const T = m.t1 - m.t0, dist = Math.hypot(m.to[0] - m.from[0], m.to[1] - m.from[1]);
      const dir = Math.sign(m.to[0] - m.from[0]);
      const same = o => o !== m && o.t1 > o.t0 && Math.sign(o.to[0] - o.from[0]) === dir && !alone(o) && (o.state === 'back') === (m.state === 'back');
      const prev = depth < 20 ? (moves || []).find(o => same(o) && Math.abs(o.t1 - m.t0) < 2e-3) : null;
      const next = (moves || []).find(o => same(o) && Math.abs(o.t0 - m.t1) < 2e-3);
      const v0 = prev ? prof(prev, moves, depth + 1).vc : 0;
      const ta = Math.min(B.ramp, 0.45 * T), td = next ? 0 : Math.min(B.ramp, 0.45 * T);
      let vc = (dist - ta * v0 / 2) / (T - ta / 2 - td / 2);
      if (!(vc > 0)) vc = dist / T;
      return { T, dist, v0, vc, ta, td };
    };
    return function (u, m, moves) {
      if (alone(m) && pounceX) return pounceX(clamp(u, 0, 1) * (m.t1 - m.t0), m.t1 - m.t0);
      const q = prof(m, moves, 0);
      if (q.dist < 1e-6 || q.T <= 0) return u;
      const tt = clamp(u, 0, 1) * q.T, sA = q.ta * (q.v0 + q.vc) / 2, mid = q.T - q.ta - q.td;
      let s;
      if (tt < q.ta) s = q.v0 * tt + (q.vc - q.v0) * tt * tt / (2 * q.ta);
      else if (tt < q.ta + mid) s = sA + q.vc * (tt - q.ta);
      else { const e = tt - q.ta - mid; s = sA + q.vc * mid + q.vc * e - q.vc * e * e / (2 * q.td); }
      return clamp(s / q.dist, 0, 1);
    };
  }

  // the order in which paws touch down during one cycle at a steady speed vr (leg lengths per second)
  function footfalls(B, vr, force) {
    const G = gaitAt(B, vr, force);
    return { order: [0, 1, 2, 3].sort((a, b) => G.off[a] - G.off[b]), off: G.off, duty: G.duty, w: G.w };
  }

  const CharQuad = { make, bodyOf, locomote, legJoints, fitLegs, faceOf, gaitAt, footfalls, GAITS, easeFor, chainAt, ear, blobD, limb, band, antlers, horns };
  g.CharQuad = CharQuad;
  if (typeof module !== 'undefined' && module.exports) module.exports = CharQuad;
})(typeof globalThis !== 'undefined' ? globalThis : this);
