// src/biped.js - CharBiped: two-legged animals that are not people: a T. rex, a penguin, a duck.
// CharBiped.make({ name, body, v2 }) -> a puppet (contract of extras/puppets/bird.js): states, pose() -> numbers, render() -> SVG.
//
// Rig (facing +x, origin on the ground between the feet, px, y down; z toward the viewer):
//   hip     p.hx, p.hy, p.hz (weight goes sideways over the standing foot); the trunk turns about it: p.pitch (nose up +), p.roll (toward us +)
//   feet    p.f = [near, far], each [x, y, a, b]: the ball of the foot, how far the heel is up (degrees), how far the lifted toes hang
//   neck    p.neck, absolute angle; p.head, absolute pitch of the head;   tail p.tail (up +) and p.yaw (toward us +), degrees per segment
//   arms    p.wing 0 folded .. 1 out, p.beat how high;   p.sq squash;   p.slide 0..1 lying on the belly (penguin)
// Feet: one simulation from the start of the move, in fixed steps: a planted foot keeps its place in the world until it is lifted, so it never
// slides, at any speed; after the animal stops it keeps stepping until both feet are under it. Drawing: src-human/9-beings.js. Docs: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, frac = x => x - Math.floor(x);
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const win = (x, a, b, c, d) => smooth((x - a) / (b - a)) * (1 - smooth((x - c) / (d - c)));
  const bell = u => (u <= 0 || u >= 1) ? 0 : Math.sin(Math.PI * u);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const r1 = v => Math.round(v * 10) / 10;

  // hip: height of the hip joint; leg: thigh, shin, foot bone (px; only 'claw' feet use them); stance: rest x of the near and far foot; gap: half the
  // distance between the feet in depth; cad: steps of one leg per second = cad[0] + cad[1] * speed / hip; duty: part of a step on the ground, walking and running;
  // run: speed (hips per second) where it runs; lift: how high a foot goes; waddle: roll, degrees; sway: weight shift, px; bob: rise of the hip over a standing leg, px
  const BODY = { feet: 'claw', hip: 110, leg: null, stance: [0.04, -0.04], gap: 16, cad: [0.62, 0.285], duty: [0.64, 0.44], run: 3, lift: [0.16, 0.30], waddle: 3, sway: 4, bob: 5,
    neck: 60, neckAngle: 50, headAngle: 0, tail: 0, tailCarry: 0, tailCurve: 0, head: 40, walk: 1.6, runSpeed: 4.4, ramp: 0.5, lean: [2, 8], height: 200, armRest: 0, belly: 20, quiet: 1 };

  function make(spec) {
    const B = Object.assign({}, BODY, spec.body || {}), L = B.hip, seed = spec.seed || 1, voice = spec.voice || 'call', call = spec.call || 'bark';
    if (!B.leg) B.leg = [0.44 * L, 0.46 * L, 0.33 * L];
    B.ramp = +B.ramp;
    const REST = B.stance.map(x => x * L);
    const blink = t => { const k = Math.floor(t / 2.8), bt = k * 2.8 + 0.5 + hash(k + seed) * 1.6; return clamp(1 - Math.abs(t - bt) / 0.08, 0, 1); };

    // ---------- the feet
    function chainOf(moves, t) {   // the moves in one direction that follow each other without a gap, up to t
      let m = null; for (const q of moves || []) if (q.t0 <= t && q.t1 > q.t0) m = q; if (!m) return null;
      const dir = q => Math.sign(q.to[0] - q.from[0]); let a = m;
      for (let k = 0; k < 50; k++) { const pr = moves.find(o => o !== a && o.t1 > o.t0 && Math.abs(o.t1 - a.t0) < 2e-3 && dir(o) * dir(a) >= 0); if (!pr) break; a = pr; }
      return { t0: a.t0, dir: dir(a) || 1 };
    }
    const gait = vr => { const r = smooth((vr - B.run + 0.7) / 1.4); return { r, duty: lerp(B.duty[0], B.duty[1], r), f: B.cad[0] + B.cad[1] * vr }; };
    function steps(ctx, t) {
      const out = { feet: REST.map(x => [x, 0, 0, 0]), st: [1, 1], ph: 0, v: 0, vr: 0, r: 0, moving: 0 }, ch = ctx.path ? chainOf(ctx.moves, t) : null; if (!ch) return out;
      const x0 = ctx.path(ch.t0).x, sc = ctx.scale || 1, at = tt => (ctx.path(tt).x - x0) * ch.dir / sc, legs = REST.map(x => ({ st: 1, X: x, cur: x, y: 0, s: 0, p: null, from: x })), OFF = [0.5, 0], dt = 1 / 60;
      let ph = 0, d0 = 0, v = 0, G = gait(0), n = 0;
      for (let tt = ch.t0; tt < t - 1e-9;) {
        const h = Math.min(dt, t - tt); tt += h; const d = at(tt); v = (d - d0) / h; d0 = d; const vr = Math.abs(v) / L; G = gait(vr);
        let f = G.f * clamp(vr / 0.35, 0, 1);
        if (vr < 0.6) { const stop = vr < 0.02, off = Math.max(...legs.map((q, i) => Math.abs((q.st ? q.X : q.cur) - d - REST[i]))); if (off > (stop ? 0.015 : 0.05) * L || legs.some(q => !q.st)) f = Math.max(f, stop ? 1.15 * (B.cad[0] + 0.5 * B.cad[1]) : B.cad[0] + 0.5 * B.cad[1]); }
        ph += f * h;
        legs.forEach((q, i) => {
          const p = frac(ph - OFF[i]), pp = q.p === null ? p : q.p, over = pp - p > 0.5;
          if (!q.st && (over || (p < G.duty && pp >= G.duty))) { q.st = 1; q.X = q.cur; q.y = 0; }
          else if (q.st && !over && ((p >= G.duty && pp < G.duty) || (p > 0.3 * G.duty && (q.X - d - REST[i]) * Math.sign(v || 1) < -0.72 * L))) { q.st = 0; q.from = q.X; q.s0 = p; q.s = 0; }   // the last part: left too far behind
          if (!q.st) {   // a lifted foot aims at where it will be needed when it lands
            const s = Math.max(q.s, clamp((p - q.s0) / Math.max(0.05, 1 - q.s0), 0, 1)), fe = Math.max(f, 0.3), goal = d + v * (1 - s) * (1 - q.s0) / fe + REST[i] + clamp(0.5 * v * G.duty / fe, -0.9 * L, 0.9 * L);
            q.cur = lerp(q.from, goal, 0.5 - 0.5 * Math.cos(Math.PI * s)); q.s = s; q.y = -L * lerp(B.lift[0], B.lift[1], G.r) * (0.55 + 0.45 * clamp(vr / 1.2, 0, 1)) * Math.pow(bell(s), 0.85);
          }
          q.p = p;
        });
      }
      const hl = B.feet === 'claw' ? 40 : 32;
      legs.forEach((q, i) => {
        const u = q.st ? clamp((q.p === null ? 0.3 : q.p) / G.duty, 0, 1) : 0, go = clamp(Math.abs(v) / L / 0.5, 0, 1), up = hl * go;
        const a = q.st ? up * smooth((u - 0.62) / 0.38) : q.s < 0.25 ? lerp(up, up * 1.35, smooth(q.s / 0.25)) : q.s < 0.78 ? lerp(up * 1.35, -14, smooth((q.s - 0.25) / 0.53)) : lerp(-14, 0, smooth((q.s - 0.78) / 0.22));
        out.feet[i] = [(q.st ? q.X : q.cur) - d0, q.st ? 0 : Math.min(q.y, -0.01), a, q.st ? 0 : 58 * Math.pow(bell(Math.min(1, q.s * 1.12)), 0.8) * go - 8 * bell(clamp((q.s - 0.7) / 0.3, 0, 1))]; out.st[i] = q.st;
      });
      out.ph = ph; out.v = v; out.vr = Math.abs(v) / L; out.r = G.r; out.moving = clamp(out.vr / 0.7, 0, 1); out.duty = G.duty;
      // weight over the near foot (+1) or the far one (-1); u: +1 when the hip passes over the standing foot
      out.side = Math.cos(TAU * (ph - 0.5 - G.duty / 2)); out.over = Math.cos(2 * TAU * (ph - G.duty / 2));
      return out;
    }

    // ---------- poses
    function base(t) {
      const br = Math.sin(t * 1.9);
      return { hx: 0, hy: -L - 0.004 * L * br, hz: 0, pitch: 0.5 * br, roll: 0, neck: B.neckAngle + 0.8 * br, head: B.headAngle, thrust: 0, glance: 0, jaw: 0, blink: blink(t), squint: 0, eye: 0, wing: 0, beat: 0, arm: 0, sq: 0, slide: 0, ruffle: 0, fast: 0,
        tail: [B.tailCarry, B.tailCurve, B.tailCurve, B.tailCurve, B.tailCurve, B.tailCurve], yaw: [0, 0, 0, 0, 0, 0], f: REST.map(x => [x, 0, 0, 0]) };
    }
    function idle(p, t, k) {
      p.glance += k * (7 * Math.sin(t * 0.7 + seed) + 30 * win((t + seed * 1.3) % 6.1, 2.2, 2.5, 3.8, 4.2)); p.head += k * 3 * Math.sin(t * 0.55); p.roll += k * 0.25 * B.waddle * Math.sin(t * 0.8); p.hz += k * 0.25 * B.sway * Math.sin(t * 0.8);
      for (let i = 0; i < 6; i++) { p.yaw[i] += k * (5 + 3 * i) * Math.sin(t * 1.0 - i * 0.55); p.tail[i] += k * 1.2 * Math.sin(t * 0.8 - i * 0.5); } p.arm += k * 5 * Math.sin(t * 1.3);
    }
    function aim(p, at, ctx, k) {
      let a = at === 'up' ? 34 : at === 'down' ? -44 : 0; const w = ctx.place && at !== undefined && !/^(up|down|front)$/.test(at) ? ctx.place(at) : null;
      if (w) { const x = (w[0] - ctx.x) * (ctx.facing || 1) / (ctx.scale || 1), y = -(w[1] - ctx.y) / (ctx.scale || 1) - 0.86 * B.height; if (x < 0) p.glance += 96 * k; a = clamp(Math.atan2(y, Math.max(Math.abs(x), 0.4 * B.height)) / D2R, -46, 38); }
      p.head = lerp(p.head, a, k); p.neck += 0.35 * a * k; p.eye = 0.3 * k; return p;
    }
    function walk(p, s, t) {   // what the body does with the steps
      const m = s.moving, r = s.r; p.f = s.feet.map(q => q.slice());
      p.hy -= m * (lerp(B.bob * s.over, -1.5 * B.bob * s.over, r)); p.hz += m * B.sway * s.side * (1 - 0.5 * r); p.roll += m * B.waddle * s.side * (1 - 0.45 * r); p.pitch += m * (-lerp(B.lean[0], B.lean[1], r) + 1.4 * Math.sin(2 * TAU * s.ph));
      p.neck += m * (-lerp(2, 12, r) - 3 * s.over * (1 - r)); p.thrust = m * Math.sin(2 * TAU * (s.ph - 0.1)); p.head += m * (1.8 * s.over); p.fast = m * r; p.arm += m * (10 * s.side + 6 * r); p.sq = m * 0.035 * -s.over * (B.quiet ? 0.4 : 1);
      for (let i = 0; i < 6; i++) { p.yaw[i] += m * (10 + 4 * i) * Math.cos(TAU * (s.ph - 0.5 - s.duty / 2) - 0.7 * i) * -1; p.tail[i] += m * ((i ? 0 : 5 * r) + 2.2 * Math.sin(2 * TAU * s.ph - 0.8 * i)); }
      if (B.feet === 'claw') p.f.forEach(f => {   // a long stride lowers the hip; the foot stays where it is
        const am = (108 - f[2]) * D2R, hx = f[0] + Math.cos(am) * B.leg[2] - p.hx, hy = f[1] - Math.sin(am) * B.leg[2], l = 0.955 * (B.leg[0] + B.leg[1]), top = hy - Math.sqrt(Math.max(0, l * l - hx * hx)); p.hy = Math.max(p.hy, top); });
      if (B.arms === 'wing') { p.wing += m * 0.55 * r; p.beat += 10 * Math.sin(2 * TAU * s.ph) * r; } if (B.arms === 'flipper') { p.wing += m * lerp(0.32, 0.72, r); p.beat += m * 9 * s.side; }
      return p;
    }
    const V = { walk: r1(B.walk * L), run: r1(B.runSpeed * L) }, T1 = call === 'roar' ? 2.2 : 0.42;
    const states = {
      stand: { loop: true, doc: 'stand: breathing, looking around' },
      walk: { travel: 'ground', speed: V.walk, ramp: B.ramp, then: 'stand', doc: 'walk to=; speed= in px/s, faster becomes a run' },
      run: { travel: 'ground', speed: V.run, ramp: B.ramp, then: 'stand', doc: 'run to=' },
      look: { loop: true, blend: 0.35, args: { at: 'front' }, doc: 'look at= a name, a place, up, down or front' },
      [voice]: { dur: a => r1(T1 * Math.max(1, +a.times || (call === 'roar' ? 1 : 2)) + 0.25), then: 'stand', blend: 0.15, args: { times: call === 'roar' ? 1 : 2 }, doc: `${voice} times= times` },
      flap: { dur: 1.4, then: 'stand', blend: 0.15, doc: B.arms === 'claw' ? 'wave a tiny arm (for= seconds)' : 'beat the wings on the spot, happily (for= seconds)' },
      peck: { dur: 1.7, then: 'stand', blend: 0.2, doc: B.feet === 'claw' ? 'bend down, sniff the ground' : 'bend down and nibble at the ground' },
      startle: { dur: 0.9, then: 'stand', blend: 0.06, doc: 'startle: a jump on the spot' },
    };
    if (B.arms === 'claw') { states.wave = states.flap; delete states.flap; states.sniff = states.peck; delete states.peck; }
    if (B.slide) states.slide = { travel: 'ground', speed: r1(B.slide * L), ramp: 0.5, then: 'stand', doc: 'slide to= on the belly: run up, flop down, glide, get up' };
    if (B.sit) states.sit = { loop: true, blend: 0.3, doc: 'sit down on the ground' };

    function pose(state, since, t, ctx) {
      ctx = ctx || {}; const args = ctx.args || {}, p = base(t), sd = states[state] || {}, tw = ctx.turning;
      if (!sd.travel && ctx.path) {   // after a stop the feet that are not yet under the body step there while it already stands
        let m = null; for (const q of ctx.moves || []) if (q.t1 > q.t0 && q.t0 <= t) m = q; const T = 1.5, e = m ? t - m.t1 : -1;
        if (e >= 0 && e < T + 0.2 && (Math.sign(m.to[0] - m.from[0]) || 1) === (ctx.facing || 1)) { const s = steps(ctx, t), k = smooth((e - T) / 0.2); p.f = s.feet.map((q, i) => [lerp(q[0], REST[i], k), q[1] * (1 - k), q[2] * (1 - (s.st[i] ? Math.max(k, smooth(e / 0.25)) : k)), q[3] * (1 - k)]); }
      }
      if (sd.travel) {
        const s = steps(ctx, t); walk(p, s, t); if (state !== 'slide') { p.jaw = spec.pant ? 0.22 * s.r : 0; return p; }
        let m = null; for (const q of ctx.moves || []) if (Math.abs(q.t0 - (t - since)) < 1e-3) m = q; const T = m ? Math.max(0.2, m.t1 - m.t0) : 2.4, a = Math.min(0.34, 0.2 * T), k = smooth((since - a) / 0.30) * (1 - smooth((since - (T - 0.62)) / 0.46)), hop = bell(clamp((since - a + 0.05) / 0.34, 0, 1));
        p.slide = k; p.pitch = lerp(p.pitch, -88 + 2 * Math.sin(t * 7), k); p.roll *= 1 - k; p.hy = lerp(p.hy, -B.belly, k) - 0.35 * L * hop; p.sq *= 1 - k; p.neck = lerp(p.neck, 34, k); p.head = lerp(p.head, 4, k); p.wing = lerp(p.wing, 0.9 + 0.1 * Math.sin(t * 6), k); p.beat = lerp(p.beat, -30 + 14 * Math.sin(t * 5), k);
        p.f = p.f.map((f, i) => [lerp(f[0], -1.35 * L, k), lerp(f[1], -0.62 * B.belly - 3 * Math.sin(t * 9 + i * 3), k), lerp(f[2], 138, k), lerp(f[3], 0, k)]); p.hx += 0.1 * L * k; return p;
      }
      if (typeof tw === 'number') { const k = 1 - Math.abs(tw); p.f[0][1] = -0.10 * L * bell(k < 0.5 ? k * 2 : 0) || 0; p.f[1][1] = -0.10 * L * bell(k > 0.5 ? (k - 0.5) * 2 : 0) || 0; p.hy += 0.03 * L * k; }
      if (state === 'look') { idle(p, t, 0.3); return aim(p, args.at, ctx, smooth(since / 0.35)); }
      if (state === voice) {
        const n = Math.max(1, Math.round(+args.times || (call === 'roar' ? 1 : 2))); idle(p, t, 0.15);
        if (call === 'roar') {   // draw back and fill the chest, then lean out and let go
          let j = 0, a = 0, b = 0; for (let i = 0; i < n; i++) { const e = since - i * T1; a = Math.max(a, win(e, 0, 0.36, 0.40, 0.62)); b = Math.max(b, win(e, 0.38, 0.60, 1.65, 2.1)); j = Math.max(j, win(e, 0.40, 0.58, 1.6, 1.95)); }
          p.pitch += 13 * a - 4 * b; p.neck += 16 * a - 14 * b; p.head += 16 * a + 9 * b + 1.2 * j * Math.sin(t * 60); p.jaw = j * (0.94 + 0.06 * Math.sin(t * 50)); p.squint = 0.55 * j; p.hy += 0.05 * L * a + 0.03 * L * b; p.hx += -0.05 * L * a + 0.06 * L * b; p.arm += 34 * j + 8 * j * Math.sin(t * 22); p.wing = j; for (let i = 0; i < 6; i++) { p.tail[i] += (i ? 2 : 9) * b; p.yaw[i] += 10 * b * Math.sin(t * 5 - i * 0.7); } return p;
        }
        let j = 0, jolt = 0; for (let i = 0; i < n; i++) { const e = since - 0.08 - i * T1; j = Math.max(j, win(e, 0, 0.05, 0.16, 0.32)); jolt = Math.max(jolt, bell(clamp((e + 0.05) / 0.36, 0, 1))); }
        p.jaw = j; p.neck += 8 * jolt; p.head += 13 * jolt; p.pitch += 3 * jolt; p.hy += 0.03 * L * jolt; p.wing += 0.26 * jolt; p.tail[0] += 12 * jolt; p.sq = -0.03 * jolt; return p;
      }
      if (state === 'flap') { const T = +args.for || 1.4, k = win(since, 0, 0.18, T - 0.25, T), w = Math.sin(TAU * 4.2 * since); p.wing = k; p.beat = 34 * w * k; p.pitch += 7 * k; p.hy -= k * 0.05 * L * (1 + w); p.sq = -0.04 * k * w; p.neck += 8 * k; p.head += 8 * k; p.jaw = 0.4 * k * Math.max(0, w); p.squint = 0; p.roll += 3 * k * Math.sin(TAU * 2.1 * since); p.tail[0] += 10 * k; return p; }
      if (state === 'wave') { const T = +args.for || 1.4, k = win(since, 0, 0.25, T - 0.3, T); idle(p, t, 0.2 * (1 - k)); p.wave = k * (1 + 0.42 * Math.sin(TAU * 3.4 * since)); p.glance += 26 * k; p.head += 5 * k; p.roll += 3 * k * Math.sin(TAU * 1.7 * since); p.jaw = 0.30 * k; return p; }
      if (state === 'peck' || state === 'sniff') {
        const T = +args.for || 1.7, k = win(since, 0, 0.42, T - 0.45, T), q = Math.max(0, Math.sin(TAU * 3.1 * since)) * k; p.pitch -= (B.dip || [34, 60])[0] * k; p.neck -= (B.dip || [34, 60])[1] * k; p.head -= 34 * k - 5 * q; p.hy += (B.dip || [0, 0, 0.12])[2] * L * k; p.jaw = 0.34 * q; for (let i = 0; i < 6; i++) p.tail[i] += (i ? 0 : 16) * k; return p; }
      if (state === 'startle') { const e = (since - 0.12) / 0.36, h = 0.22 * L * 4 * clamp(e, 0, 1) * (1 - clamp(e, 0, 1)), d = win(since, 0, 0.08, 0.1, 0.18) + 0.8 * win(since, 0.46, 0.52, 0.56, 0.8); p.hy += 0.08 * L * d - h; p.f.forEach(f => { f[1] -= h; }); p.sq = 0.06 * d; p.wing = win(since, 0.04, 0.16, 0.5, 0.85); p.beat = 40 * Math.sin(since * 30) * p.wing; p.eye = 0.6 * win(since, 0, 0.1, 0.6, 0.9); p.neck += 12 * win(since, 0, 0.1, 0.6, 0.9); p.jaw = 0.4 * win(since, 0.05, 0.14, 0.4, 0.6); p.tail[0] += 14 * p.wing; return p; }
      if (state === 'sit') { const k = smooth(since / 0.5), b2 = 0.04 * L * bell(clamp((since - 0.45) / 0.35, 0, 1)); idle(p, t, 0.7); p.hy = lerp(p.hy, -B.belly * B.sit, k) + b2; p.pitch += 3 * k; p.sq = 0.05 * k; return p; }
      idle(p, t, 1); return p;
    }
    const body = () => typeof module === 'object' && module.exports ? require('./body.js') : g.CharBody;
    const def = { name: spec.name, look: 'v2', height: Math.round(B.height), initial: 'stand', blend: 0.25, body: B, turnView: true, turnTime: B.turnTime || 0.4, states, pose, steps,
      render: (p, t, env) => body() && body().wild.biped ? body().wild.biped(spec, B, p, Object.assign({ t: t || 0 }, env)) : '', ease: g.CharQuad ? g.CharQuad.easeFor({ ramp: B.ramp }) : undefined,
      draw: (t, state, since) => def.render(pose(state, since, t, {}), t) };
    return def;
  }
  const CharBiped = { make }; g.CharBiped = CharBiped;
  if (typeof module !== 'undefined' && module.exports) module.exports = CharBiped;
})(typeof globalThis !== 'undefined' ? globalThis : this);
