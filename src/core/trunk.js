// src/trunk.js - CharTrunk: the elephant, built on the four-legged rig (src/quad.js) by calling it.
// CharTrunk.make({ name, body, palette, face }) -> a puppet (contract of extras/puppets/bird.js).
// From CharQuad it takes bodyOf (body numbers), locomote (the footfall simulation, so planted feet never
// slide), legJoints (leg IK) and easeFor (the speed profile). It adds what an elephant needs:
//   legs    columns: long upper bones, a short foot, the knees almost straight; walk only (no trot or
//           gallop, so there is never a moment with all four feet off the ground; charge is a fast walk)
//   body    barely bobs; the head nods on each front step; weight sinks onto the planted forefoot
//   trunk   a chain of N segments with absolute angles (visual degrees, 0 = forward, 90 = up). Modes:
//           hang (with sway), curl, lift, reach (FABRIK to a target), swing (a blow), trumpet (raised)
//   ears    big flaps on two springs (hinge and rim), spread out when the animal threatens or charges
//   tail    a thin rope on a spring with a dark tuft;  tusks  near and far
// Springs are integrated over a fixed window before t, so a frame looks the same in any seek order.
// Docs: docs/ANIMALS-MORE.md.
(function (g) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const bell = u => (u <= 0 || u >= 1) ? 0 : Math.sin(Math.PI * u);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const r1 = v => Math.round(v * 10) / 10;
  const win = (x, a, b, c, d) => smooth((x - a) / (b - a)) * (1 - smooth((x - c) / (d - c)));
  const dirv = deg => [Math.cos(deg * D2R), -Math.sin(deg * D2R)];
  const P2 = p => r1(p[0]) + ' ' + r1(p[1]);

  // ---------- shared mechanics (also used by tests) ----------
  // damped spring on a vector target drv(t) -> [..]; integrated from t - span so any seek order gives the same value
  function spring(drv, t, hz, zeta, span) {
    const w = TAU * hz, dt = 1 / 120, n = Math.round((span || 1.2) / dt), t0 = t - n * dt;
    const x = drv(t0).slice(), v = x.map(() => 0);
    for (let k = 1; k <= n; k++) {
      const d = drv(t0 + k * dt);
      for (let i = 0; i < x.length; i++) { v[i] += (w * w * (d[i] - x[i]) - 2 * zeta * w * v[i]) * dt; x[i] += v[i] * dt; }
    }
    return x;
  }
  // points of a chain from a root, absolute angles and lengths
  function chain(root, ang, lens) {
    const pts = [root.slice()];
    for (let i = 0; i < ang.length; i++) { const d = dirv(ang[i]), q = pts[i]; pts.push([q[0] + d[0] * lens[i], q[1] + d[1] * lens[i]]); }
    return pts;
  }
  // FABRIK: absolute angles that put the chain's tip on the target (or as close as the length allows),
  // starting from init so the answer is smooth and repeatable
  function reach(root, lens, target, init) {
    const n = lens.length, total = lens.reduce((a, b) => a + b, 0);
    let pts = chain(root, init, lens), tg = target.slice();
    const dd = Math.hypot(tg[0] - root[0], tg[1] - root[1]);
    if (dd > total * 0.995) { const k = total * 0.995 / dd; tg = [root[0] + (tg[0] - root[0]) * k, root[1] + (tg[1] - root[1]) * k]; }
    const toward = (a, b, l) => { const dx = a[0] - b[0], dy = a[1] - b[1], m = Math.hypot(dx, dy) || 1e-6; return [b[0] + dx / m * l, b[1] + dy / m * l]; };
    for (let it = 0; it < 40; it++) {
      pts[n] = tg.slice();
      for (let i = n - 1; i >= 0; i--) pts[i] = toward(pts[i], pts[i + 1], lens[i]);
      pts[0] = root.slice();
      for (let i = 1; i <= n; i++) pts[i] = toward(pts[i], pts[i - 1], lens[i - 1]);
      if (Math.hypot(pts[n][0] - tg[0], pts[n][1] - tg[1]) < 0.2) break;
    }
    return pts.slice(1).map((q, i) => {
      let a = Math.atan2(-(q[1] - pts[i][1]), q[0] - pts[i][0]) / D2R;
      while (a - init[i] > 180) a -= 360;
      while (a - init[i] < -180) a += 360;
      return a;
    });
  }
  const blobD = pts => {
    const n = pts.length; let d = 'M' + P2(pts[0]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + P2([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + P2([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + P2(p2);
    }
    return d + 'Z';
  };
  const blob = (pts, fill) => `<path d="${blobD(pts)}" fill="${fill}"/>`;
  function limb(a, b, wa, wb, fill) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, nx = -dy / l, ny = dx / l, ra = wa / 2, rb = wb / 2;
    return `<path d="M${P2([a[0] + nx * ra, a[1] + ny * ra])}L${P2([b[0] + nx * rb, b[1] + ny * rb])}A${r1(rb)} ${r1(rb)} 0 0 0 ${P2([b[0] - nx * rb, b[1] - ny * rb])}L${P2([a[0] - nx * ra, a[1] - ny * ra])}A${r1(ra)} ${r1(ra)} 0 0 0 ${P2([a[0] + nx * ra, a[1] + ny * ra])}Z" fill="${fill}"/>`;
  }
  const ell = (c, rx, ry, rot, fill) => `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="${r1(rx)}" ry="${r1(ry)}" transform="rotate(${r1(rot)} ${r1(c[0])} ${r1(c[1])})" fill="${fill}"/>`;
  const line = (pts, w, col) => `<path d="M${pts.map(P2).join('L')}" stroke="${col}" stroke-width="${r1(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---------- the elephant ----------
  const BODY = { length: 190, chest: 125, leg: 135, head: 100, neck: 24, tail: 80, trunk: 1.8, tusk: 0.6, ear: 1.0,
    neckAngle: 12, headAngle: -10, walk: 105, charge: 240, ramp: 1.0, stride: 0.86, segs: 10 };

  function make(spec) {
    const Q = g.CharQuad;
    if (!Q) throw Error('CharTrunk needs src/quad.js loaded first');
    const b = Object.assign({}, BODY, spec.body || {});
    const B = Q.bodyOf({ body: Object.assign({}, b, { trotAt: 99, gallop: false, tuck: 0.1 }) });
    const L = B.leg, c = B.chest, len = B.length, s = b.head;
    // column legs: a short foot nearly upright, upper and lower bone 1.2 % longer than the straight leg needs
    const foot = 0.12 * L;
    const fd = B.SJ - foot, hd = B.HJ - foot;
    B.fl = [0.506 * fd, 0.506 * fd, foot]; B.hl = [0.51 * hd, 0.502 * hd, foot];
    B.neutral = [len / 2 + 0.02 * L, len / 2 - 0.05 * L, -len / 2 + 0.03 * L, -len / 2 + 0.11 * L];
    B.force = { back: 'back' }; B.fk = b.stride; B.trotAt = 99; B.gallop = false; B.ramp = b.ramp;
    const N = b.segs, TL = b.trunk * s, lens = Array.from({ length: N }, (_, i) => TL / N * (1.12 - 0.24 * i / (N - 1)));
    const C = Object.assign({ coat: '#8f8d96', coatDark: '#706e79', inner: '#c79aa0', innerDark: '#a87d84', tusk: '#efe5cc', tuskDark: '#cdbf9f',
      nail: '#d9d2c4', eye: '#211b1a', mouth: '#9c5a62', tuft: '#3c3638' }, spec.palette || {});
    const blink = t => { const k = Math.floor(t / 3.3), bt = k * 3.3 + 0.6 + hash(k + (spec.seed || 5)) * 2; return clamp(1 - Math.abs(t - bt) / 0.1, 0, 1); };

    // ---- geometry shared by pose and render ----
    function frame(p) {
      const H = [p.hx, p.hy], S = [p.sx, p.sy], dx = S[0] - H[0], dy = S[1] - H[1], Ls = Math.hypot(dx, dy) || 1;
      const u = [dx / Ls, dy / Ls], n = [u[1], -u[0]], pitch = Math.atan2(-dy, dx) / D2R;
      const at = (q, sa, h) => { const hh = h * c, ss = q * Ls + sa * c; return [H[0] + u[0] * ss + n[0] * hh, H[1] + u[1] * ss + n[1] * hh]; };
      const N0 = at(1, 0.22, 0.34), nd = dirv(pitch + b.neckAngle + p.neck), N1 = [N0[0] + nd[0] * b.neck, N0[1] + nd[1] * b.neck];
      const ha = p.head * D2R, ca = Math.cos(ha), sa2 = Math.sin(ha);
      const hp = q => [N1[0] + q[0] * ca + q[1] * sa2, N1[1] - q[0] * sa2 + q[1] * ca];   // head space (x muzzle, y down) -> local
      return { at, pitch, N0, N1, hp, root: hp([0.8 * s, 0.3 * s]) };
    }

    // ---- trunk shapes (absolute angles) ----
    const fr = i => i / (N - 1);
    function hangA(root, t, sway) {
      const a = [];
      for (let i = 0; i < N; i++) a.push(-84 - 4 * fr(i) + 75 * Math.pow(fr(i), 3) + sway * 5 * fr(i) * Math.sin(1.2 * t - 1.4 * fr(i)) + sway * 3 * Math.sin(0.7 * t + 2));
      // the tip curls forward along the ground rather than going through it
      for (let k = 0; k < 8; k++) {
        const pts = chain(root, a, lens), low = Math.max(...pts.map(q => q[1]));
        if (low < -3) break;
        for (let i = Math.floor(N / 2); i < N; i++) a[i] += 9 * fr(i);
      }
      return a;
    }
    const curlA = () => Array.from({ length: N }, (_, i) => -98 - 215 * Math.pow(fr(i), 1.4));
    const liftA = t => Array.from({ length: N }, (_, i) => -40 + 130 * Math.pow(fr(i), 1.2) + 6 * Math.sin(2.2 * t - 2 * fr(i)) * fr(i));
    const trumpA = t => Array.from({ length: N }, (_, i) => -25 + 200 * Math.pow(fr(i), 1.05) + 3 * Math.sin(9 * t - 3 * fr(i)) * fr(i));
    const blowA = () => Array.from({ length: N }, (_, i) => 5 + 40 * fr(i));
    // mix with a delay down the chain: the tip arrives last (overlapping action)
    const lagMix = (A, Bv, u, lag) => A.map((v, i) => lerp(v, Bv[i], smooth((u - lag * fr(i)) / (1 - lag))));
    // the blow: wind up under the chin, whip forward and up (the tip last, overshooting), fall back to hang
    function blow(hang, since) {
      const into = clamp(since / 0.45, 0, 1), hit = clamp((since - 0.42) / 0.3, 0, 1), back = clamp((since - 0.95) / 0.55, 0, 1);
      let A = lagMix(hang, curlA(), into, 0.25);
      if (hit > 0) { const over = blowA().map((v, i) => v + 35 * bell(clamp((since - 0.5 - 0.06 * i) / 0.5, 0, 1)) * fr(i)); A = lagMix(A, over, hit, 0.4); }
      if (back > 0) A = lagMix(A, hang, back, 0.3);
      return A;
    }

    // ---- states ----
    const states = {
      stand: { loop: true, doc: 'stand: breathing, weight shifts, the trunk sways, an ear flap now and then' },
      walk: { travel: 'ground', speed: b.walk, ramp: b.ramp, then: 'stand', doc: 'walk to= (slow four-beat walk; speed= px/s)' },
      charge: { travel: 'ground', speed: b.charge, ramp: 0.9, then: 'stand', args: { swing: 0 }, doc: 'charge to= (a fast walk: ears out, head high, trunk tucked; never airborne); swing=1 swings the trunk as it goes (swing=s starts it s seconds in)' },
      back: { travel: 'ground', back: true, speed: r1(0.8 * b.walk), ramp: b.ramp, then: 'stand', doc: 'back to= walk backwards, still facing the same way' },
      look: { loop: true, blend: 0.45, args: { at: 'front' }, doc: 'look at= a name, an x, up, down or front' },
      reach: { loop: true, blend: 0.3, args: { at: 'front' }, doc: 'reach at= a name or an x: the trunk tip goes to it and sniffs' },
      curl: { dur: 2.0, then: 'stand', blend: 0.3, doc: 'curl the trunk up under the chin' },
      lift: { dur: 2.4, then: 'stand', blend: 0.3, doc: 'lift the trunk forward and up to smell the air' },
      trumpet: { dur: a => r1(1.6 * (+a.times || 1) + 0.5), then: 'stand', blend: 0.2, args: { times: 1 }, doc: 'trumpet times=: head up, trunk raised, ears out, mouth open' },
      flap: { dur: a => r1(0.85 * (+a.times || 3) + 0.4), then: 'stand', blend: 0.2, args: { times: 3 }, doc: 'flap the ears times= times' },
      swing: { dur: 1.5, then: 'stand', blend: 0.15, doc: 'swing the trunk as a blow: wind up under the chin, whip forward and up' },
      threat: { dur: 2.6, then: 'stand', blend: 0.25, doc: 'threat: ears out, head high, a step forward and back, a head shake' },
    };
    const TRAV = { walk: 1, charge: 1, back: 1 };
    const spreadOf = (st, since, dur) => {
      if (st === 'threat' || st === 'charge') return 1;
      if (st === 'trumpet') return win(since, 0.1, 0.45, dur - 0.5, dur);
      if (st === 'swing') return 0.6 * win(since, 0.1, 0.4, 1.1, 1.5);
      if (st === 'look') return 0.3;
      return 0;
    };
    // ear targets [hinge angle, spread] for state st at `since` (cheap: no locomotion)
    function earDrv(st, since, dur, t, ctx) {
      let a = 0, sp = 0;
      if (since < 0) st = 'stand';
      if (st === 'stand' || st === 'look' || st === 'reach' || st === 'curl' || st === 'lift') {   // an idle flap now and then
        const k = Math.floor(t / 3.1), e = t - (k * 3.1 + 0.4 + 1.6 * hash(k * 7 + 3));
        if (hash(k + 19) > 0.3) a += 26 * bell(e / 0.7);
      }
      if (st === 'flap') { const n = Math.round(+((ctx.args || {}).times) || 3); a += since < 0.85 * n + 0.1 ? 30 * (0.5 - 0.5 * Math.cos(TAU * since / 0.85)) : 0; sp = 0.15; }
      if (TRAV[st] && ctx.path) { const d = ctx.path(t).x; a += 7 * Math.sin(TAU * d / (0.9 * L)); }
      const spr = spreadOf(st, since, dur);
      a += 34 * spr; sp = Math.max(sp, spr);
      if (st === 'threat') a += 16 * win(since, 1.0, 1.1, 1.6, 1.8) * Math.sin(TAU * 4 * since);
      if (st === 'trumpet') a += 5 * Math.sin(TAU * 7 * since) * win(since, 0.4, 0.5, 1.3, 1.5);
      return [a, sp];
    }
    function tailDrv(st, since, t, ctx) {
      let a = 0;
      const k = Math.floor(t / 2.3), e = t - (k * 2.3 + 1.5 * hash(k * 5 + 1));
      if (hash(k + 4) > 0.35) a += 25 * Math.sin(TAU * e / 0.8) * bell(e / 0.8);   // a swish at the flies
      if (TRAV[st] && ctx.path) a += 18 * Math.sin(TAU * ctx.path(t).x / (1.8 * L));
      if (st === 'charge' || st === 'threat' || st === 'trumpet') a += 55 * (since > 0 ? 1 : 0);   // tail up when roused
      return [a];
    }

    function base(t) {
      const br = Math.sin(t * 1.1), sw = Math.sin(t * 0.45);
      return { hx: -len / 2 + 1.5 * sw, hy: -B.HJ, sx: len / 2 + 1.5 * sw, sy: -B.SJ - 0.006 * c * br, neck: 0, head: b.headAngle, glance: 0,
        jaw: 0, ear: 0, rim: 0, spread: 0, tail: [0, 0, 0, 0, 0], blink: 0, squint: 0, squash: 1, trunk: null,
        f: B.neutral.map((x, i) => [x, 0, 90]) };
    }
    function aimAt(p, at, ctx, k) {
      let ang = 0;
      if (at === 'up') ang = 25; else if (at === 'down') ang = -35;
      else if (at !== 'front' && at !== undefined && ctx.place) {
        const w = ctx.place(at);
        if (w) { const sc = ctx.scale || 1, F = frame(p), lx = (w[0] - ctx.x) * (ctx.facing || 1) / sc, ly = (w[1] - ctx.y) / sc;
          ang = Math.atan2(-(ly - F.N1[1]), Math.max(lx - F.N1[0], 0.3 * Math.abs(ly - F.N1[1]))) / D2R;
          if (spec.v2 && lx < F.N1[0] - 0.3 * L) { ang = 14; p.glance += 52 * k; } }   // behind, or up on its back: the head comes round
      }
      ang = clamp(ang, -40, 30);
      p.head = lerp(p.head, ang + b.headAngle * 0.3, k); p.neck += 0.3 * ang * k;
      return p;
    }
    const targetOf = (p, at, ctx) => {   // a place -> local px, or a point ahead on the ground
      const F = frame(p);
      if (ctx.place && at !== undefined && at !== 'front') {
        const w = ctx.place(at);
        if (w) { const sc = ctx.scale || 1; return [(w[0] - ctx.x) * (ctx.facing || 1) / sc, (w[1] - ctx.y) / sc]; }
      }
      return [F.root[0] + 0.7 * TL, -0.2 * L];
    };

    function pose(state, since, t, ctx) {
      ctx = ctx || {};
      const args = ctx.args || {}, sd = states[state] || {};
      const dur = +args.for || (typeof sd.dur === 'function' ? sd.dur(args) : sd.dur) || 1e9;
      let p = base(t), trunk = null, sway = 1;
      if (sd.travel) {
        const lo = Q.locomote(B, ctx, t);
        p.f = lo.feet.map((f, i) => [f[0], f[1], 90 + (f[2] - (i < 2 ? 100 : 105)) * 0.35]);
        const amp = clamp(lo.vr / 0.8, 0, 1), ph = lo.phase;
        // forefoot strikes at phase .25 and .75: the shoulders sink and the head nods down just after each
        const nod = Math.cos(TAU * 2 * (ph - 0.3));
        p.sy -= 0.5 * lo.fr - 1.6 * amp * nod; p.hy -= 0.5 * lo.hr;
        p.head -= 3.5 * amp * nod; p.neck -= 1.5 * amp * nod;
        sway = 1.6;
        if (state === 'charge') { p.head += 14; p.neck += 6; p.sx += 0.03 * c; }
      } else if (state === 'look') aimAt(p, args.at, ctx, smooth(since / 0.6));
      else if (state === 'threat') {
        // the near forefoot steps forward and back; the body leans onto it; the head goes high and shakes
        const out = smooth((since - 0.25) / 0.55), back = smooth((since - dur + 0.75) / 0.55), k = out - back;
        const lift = bell(clamp((since - 0.25) / 0.55, 0, 1)) + bell(clamp((since - dur + 0.75) / 0.55, 0, 1));
        p.f[0][0] += 0.38 * L * k; p.f[0][1] -= 0.2 * L * lift;
        p.sx += 0.13 * L * k; p.hx += 0.06 * L * k; p.sy -= 0.05 * c * k;
        const hi = win(since, 0.1, 0.5, dur - 0.5, dur);
        p.head += 24 * hi; p.neck += 8 * hi;
        p.head += 7 * win(since, 1.0, 1.1, 1.6, 1.8) * Math.sin(TAU * 4 * since);
      } else if (state === 'trumpet') {
        const n = Math.max(1, Math.round(+args.times || 1)); let call = 0, pre = 0;
        for (let k = 0; k < n; k++) { const e = since - k * 1.6; call = Math.max(call, win(e, 0.35, 0.55, 1.3, 1.6)); pre = Math.max(pre, win(e, 0, 0.2, 0.3, 0.5)); }
        p.head += 30 * call - 8 * pre; p.neck += 10 * call; p.jaw = call; p.squint = 0.6 * call;
        p.sy -= 0.07 * c * call; p.sx -= 0.02 * c * call;
        p.f[0][1] -= 0.16 * L * bell(clamp((since - 0.3) / 0.7, 0, 1));   // a forefoot lifts and stamps
        const raise = smooth((since - 0.2) / 0.45) * (1 - smooth((since - dur + 0.5) / 0.45));
        trunk = { mix: trumpA(t), u: raise };
      } else if (state === 'swing') {
        const wind = win(since, 0, 0.4, 0.45, 0.6), hit = smooth((since - 0.45) / 0.22), back = smooth((since - 1.0) / 0.45);
        p.head += -10 * wind + 16 * hit * (1 - back); p.neck += -4 * wind + 6 * hit * (1 - back);
        p.sx += (-0.04 * wind + 0.08 * hit * (1 - back)) * c; p.sy += 0.04 * c * wind;
        p.f[0][1] -= 0.08 * L * bell(clamp((since - 0.4) / 0.4, 0, 1));
      } else if (state === 'reach') {
        p.head += 6; p.neck -= 2;
      } else if (state === 'lift') { p.head += 12 * win(since, 0, 0.5, dur - 0.5, dur); }
      // turning round: the stage flips the facing at the turn; the body squashes through a front view
      for (const tr of spec.v2 ? [] : ctx.turns || []) {
        const e = t - tr.t + 0.45;
        if (e > 0 && e < 0.9) {
          p.squash = Math.min(p.squash, 1 - 0.72 * bell(e / 0.9));
          for (let i = 0; i < 4; i++) p.f[i][1] -= 0.12 * L * bell(clamp((e - 0.15 * i) / 0.45, 0, 1));
        }
      }
      if (typeof ctx.turning === 'number') for (const i of [0, 3]) p.f[i][1] = Math.min(p.f[i][1], -0.1 * L * bell(1 - Math.abs(ctx.turning)));   // one diagonal pair steps round, then the other
      // ---- trunk ----
      const F = frame(p), hang = hangA(F.root, t, sway);
      let A = hang;
      if (trunk) A = lagMix(hang, trunk.mix, trunk.u, 0.35);
      else if (state === 'charge') A = lagMix(hang, curlA(), clamp(since / 0.8, 0, 1) * 0.7, 0.3);
      else if (state === 'curl') A = lagMix(hang, curlA(), clamp(since / 0.8, 0, 1) - clamp((since - dur + 0.7) / 0.7, 0, 1), 0.35);
      else if (state === 'lift') A = lagMix(hang, liftA(t), clamp(since / 0.9, 0, 1) - clamp((since - dur + 0.8) / 0.8, 0, 1), 0.35);
      else if (state === 'threat') A = lagMix(hang, curlA(), 0.45 * win(since, 0, 0.6, dur - 0.6, dur), 0.3);
      else if (state === 'reach') {
        const tg = targetOf(p, args.at, ctx);
        tg[1] = Math.min(tg[1], -0.03 * L);
        const sn = 0.02 * L * Math.sin(TAU * 1.7 * since) * smooth((since - 1) / 0.5);   // sniffing twitch at the tip
        const R = reach(F.root, lens, [tg[0], tg[1] - sn], hang);
        A = lagMix(hang, R, clamp(since / 1.0, 0, 1), 0.3);
      } else if (state === 'swing') A = blow(hang, since);
      if (state === 'charge' && +args.swing) A = blow(hang, since - (+args.swing > 1 ? +args.swing : 0.2));
      p.trunk = A;
      // ---- ears and tail on springs ----
      const e1 = spring(tt => earDrv(state, since - (t - tt), dur, tt, ctx), t, 1.5, 0.4, 1.0);
      const e2 = spring(tt => earDrv(state, since - (t - tt), dur, tt, ctx), t, 0.9, 0.22, 1.4);
      p.ear = e1[0]; p.spread = clamp(e1[1], 0, 1.2); p.rim = e2[0] - e1[0];
      const t1 = spring(tt => tailDrv(state, since - (t - tt), tt, ctx), t, 1.2, 0.3, 1.2)[0];
      const t2 = spring(tt => tailDrv(state, since - (t - tt), tt, ctx), t, 0.8, 0.25, 1.4)[0];
      p.tail = [t1 * 0.6, (t2 - t1) * 0.4 + t1 * 0.1, (t2 - t1) * 0.5, (t2 - t1) * 0.4, 0];
      p.blink = blink(t);
      return p;
    }

    // ---- render ----
    function render(p, t, env) {
      if (spec.v2 && g.CharBody && g.CharBody.wild) return renderV2(p, t, env || {});
      const F = frame(p), at = F.at, L2 = L;
      const coat = C.coat, dark = C.coatDark;
      const torso = [[0, -0.55, 0.05], [0, -0.48, 0.38], [0.04, -0.2, 0.6], [0.3, 0, 0.55], [0.62, 0, 0.6], [0.95, 0, 0.66], [1, 0.25, 0.55],
        [1, 0.46, 0.15], [1, 0.4, -0.3], [0.86, 0, -0.56], [0.5, 0, -0.64], [0.15, 0, -0.56], [0, -0.28, -0.44], [0, -0.52, -0.22]].map(q => at(q[0], q[1], q[2]));
      const legs = [0, 1, 2, 3].map(i => Q.legJoints(B, p, i));
      const drawLeg = i => {
        const J = legs[i], col = i % 2 ? dark : coat, front = i < 2;
        const w0 = (front ? 0.42 : 0.5) * c, w1 = 0.34 * c, w2 = 0.32 * c;
        let o = limb(J.root, J.knee, w0, w1, col) + limb(J.knee, J.mid, w1, w2, col);
        o += limb(J.mid, [J.paw[0], J.paw[1] - 0.06 * L2], w2, 0.34 * c, col);
        o += ell([J.paw[0] + 0.01 * c, J.paw[1] - 0.06 * c], 0.19 * c, 0.07 * c, 0, col);   // the round foot pad
        if (!(i % 2)) for (let k = 0; k < 3; k++) o += ell([J.paw[0] + (0.02 + 0.08 * k) * c, J.paw[1] - 0.035 * c], 0.035 * c, 0.03 * c, 0, C.nail);
        // a wrinkle at the knee
        o += line([[J.knee[0] - 0.09 * c, J.knee[1] - 0.02 * c], [J.knee[0], J.knee[1] + 0.02 * c], [J.knee[0] + 0.09 * c, J.knee[1] - 0.02 * c]], 0.025 * c, i % 2 ? C.coat : dark);
        return o;
      };
      // tail: a rope from the rump with a dark tuft
      const tp = [at(0, -0.5, 0.38)];
      let ta = 180 + F.pitch + 62;   // hangs down along the rump
      ta -= p.tail[0];
      for (let i = 0; i < 5; i++) { if (i) ta -= p.tail[i]; const d = dirv(ta + 5 * i), q = tp[i]; tp.push([q[0] + d[0] * b.tail / 5, q[1] + d[1] * b.tail / 5]); }
      let tail = '';
      for (let i = 0; i < 5; i++) tail += limb(tp[i], tp[i + 1], 0.07 * c - 0.008 * c * i, 0.06 * c - 0.008 * c * i, coat);
      const tq = tp[5], td = dirv(ta - 40);
      tail += blob([[tq[0] - 0.03 * c, tq[1]], [tq[0] + td[0] * 0.14 * c - 0.03 * c, tq[1] + td[1] * 0.14 * c], [tq[0] + td[0] * 0.18 * c, tq[1] + td[1] * 0.18 * c + 0.02 * c], [tq[0] + td[0] * 0.12 * c + 0.03 * c, tq[1] + td[1] * 0.12 * c], [tq[0] + 0.03 * c, tq[1]]], C.tuft);
      // trunk tube
      const tpts = chain(F.root, p.trunk, lens);
      const tw = i => lerp(0.36 * s, 0.12 * s, i / N);
      let trunk = '';
      for (let i = 0; i < N; i++) trunk += limb(tpts[i], tpts[i + 1], tw(i), tw(i + 1), coat);
      for (let i = 1; i < N - 1; i++) {   // ring wrinkles across the tube
        const q = tpts[i], d = dirv(p.trunk[i] + 90), w = 0.36 * tw(i);
        trunk += line([[q[0] + d[0] * w, q[1] + d[1] * w], [q[0] - d[0] * w, q[1] - d[1] * w]], 0.022 * s, dark);
      }
      const tip = tpts[N], td2 = dirv(p.trunk[N - 1]), tn = dirv(p.trunk[N - 1] - 90);
      trunk += ell([tip[0] + td2[0] * 0.02 * s + tn[0] * 0.03 * s, tip[1] + td2[1] * 0.02 * s + tn[1] * 0.03 * s], 0.075 * s, 0.05 * s, -p.trunk[N - 1], dark);
      // tusks: from the upper jaw, curving forward and up
      const tusk = (dx, col) => {
        const T = b.tusk * s, r0 = F.hp([0.72 * s + dx, 0.42 * s]);
        const ang = p.head - 58, pts = [r0];
        for (let i = 1; i <= 4; i++) { const d = dirv(ang + 17 * i), q = pts[i - 1]; pts.push([q[0] + d[0] * T / 4, q[1] + d[1] * T / 4]); }
        let o = '';
        for (let i = 0; i < 4; i++) o += limb(pts[i], pts[i + 1], lerp(0.13, 0.03, i / 4) * s, lerp(0.13, 0.03, (i + 1) / 4) * s, col);
        return o;
      };
      // ears: a flap hinged behind the eye; spread lifts it out and shows the inner side; the rim lags
      const earPath = (sign, fill, innerFill, extra) => {
        const e = b.ear * s, h0 = [0.2 * s, -0.36 * s], h1 = [0.1 * s, 0.4 * s];
        const shape = [[0.02, -0.12], [-0.28, -0.2], [-0.64, -0.05], [-0.8, 0.3], [-0.74, 0.7], [-0.52, 1.0], [-0.3, 1.04], [-0.14, 0.82], [-0.02, 0.6]];
        const sx = 1 - 0.3 * clamp(p.spread, 0, 1);
        const ang = (p.ear + extra) * D2R;
        const pts = [h0].concat(shape.map((q, k) => {
          const rr = Math.hypot(q[0], q[1] - 0.4) / 1.1, a2 = ang + p.rim * D2R * rr;
          const x = q[0] * e * sx, y = q[1] * e;
          return [h0[0] + x * Math.cos(a2) - y * Math.sin(a2) * 0.35, h0[1] + y * Math.cos(a2 * 0.5) + x * Math.sin(a2)];
        }), [h1]);
        let o = blob(pts.map(q => F.hp([q[0] - 0.03 * s, q[1] + 0.04 * s])), dark) + blob(pts.map(F.hp), fill);
        if (innerFill && p.spread > 0.05) {   // the inner side shows along the front edge as the ear turns out
          const k = 0.78 * clamp(p.spread, 0, 1), hm = [lerp(h0[0], h1[0], 0.45) - 0.05 * s, lerp(h0[1], h1[1], 0.45)];
          const inner = pts.slice(1, pts.length - 1).map(q => [lerp(hm[0], q[0], k), lerp(hm[1], q[1], k)]);
          const sh = q => [lerp(hm[0], q[0], k), lerp(hm[1], q[1], k)];
          o += blob([sh(h0)].concat(inner, [sh(h1)]).map(F.hp), innerFill);
        }
        return o;
      };
      // head
      const hs = [[-0.05, -0.12], [0.12, -0.44], [0.46, -0.48], [0.74, -0.26], [0.86, 0.06], [0.88, 0.3], [0.74, 0.48], [0.5, 0.56], [0.26, 0.52], [0.05, 0.36], [-0.08, 0.14]].map(q => F.hp([q[0] * s, q[1] * s]));
      let head = blob(hs, coat);
      const mouthOpen = p.jaw;
      head += blob([[0.42, 0.42], [0.66, 0.44], [0.62, 0.6 + 0.12 * mouthOpen], [0.46, 0.62 + 0.1 * mouthOpen], [0.36, 0.52]].map(q => F.hp([q[0] * s, q[1] * s])), dark);
      if (mouthOpen > 0.05) head += blob([[0.5, 0.48], [0.66, 0.46], [0.62, 0.48 + 0.16 * mouthOpen], [0.5, 0.5 + 0.12 * mouthOpen]].map(q => F.hp([q[0] * s, q[1] * s])), C.mouth);
      // eye with a heavy lid and wrinkles
      const E = F.hp([0.56 * s, -0.04 * s]), shut = Math.max(p.blink, p.squint);
      head += line([F.hp([0.47 * s, -0.12 * s]), F.hp([0.56 * s, -0.16 * s]), F.hp([0.66 * s, -0.1 * s])], 0.03 * s, dark);
      head += shut > 0.5 ? line([F.hp([0.51 * s, -0.04 * s]), F.hp([0.56 * s, -0.02 * s]), F.hp([0.61 * s, -0.04 * s])], 0.028 * s, C.eye)
        : `<circle cx="${r1(E[0])}" cy="${r1(E[1])}" r="${r1(0.042 * s)}" fill="${C.eye}"/><circle cx="${r1(E[0] + 0.012 * s)}" cy="${r1(E[1] - 0.014 * s)}" r="${r1(0.012 * s)}" fill="#fff"/>`;
      head += line([F.hp([0.6 * s, 0.08 * s]), F.hp([0.7 * s, 0.12 * s])], 0.02 * s, dark) + line([F.hp([0.62 * s, 0.16 * s]), F.hp([0.73 * s, 0.2 * s])], 0.02 * s, dark);
      if (spec.face) head += spec.face(p, B, C, { hp: F.hp, s, blob, limb, ell, line, r1 });
      const farEar = p.spread > 0.05 ? earPath(-1, C.coatDark, null, 22 + 18 * p.spread) : '';
      let o = '';
      o += farEar;
      o += drawLeg(3) + drawLeg(1) + tail;
      o += tusk(-0.06 * s, C.tuskDark);
      o += blob(torso, coat);
      o += line([at(0.88, 0, 0.05), at(0.94, 0.05, -0.25), at(0.88, 0, -0.5)], 0.03 * c, dark);   // the elbow fold
      o += drawLeg(2) + drawLeg(0);
      o += head + trunk + tusk(0, C.tusk) + earPath(1, coat, C.inner, 0);
      o += line(earRimLine(F), 0.03 * s, dark);
      if (p.squash < 0.999) o = `<g transform="scale(${r1(p.squash * 1000) / 1000} 1)">${o}</g>`;
      return o;
    }
    function renderV2(p, t, env) {
      const F = frame(p), at = F.at, tp = [at(0, -0.5, 0.38)];
      let ta = 180 + F.pitch + 62 - p.tail[0];
      for (let i = 0; i < 5; i++) { if (i) ta -= p.tail[i]; const d = dirv(ta + 5 * i), q = tp[i]; tp.push([q[0] + d[0] * b.tail / 5, q[1] + d[1] * b.tail / 5]); }
      const o = g.CharBody.wild.elephant(spec, B, p, { F, head: s, tail: tp, legs: [0, 1, 2, 3].map(i => Q.legJoints(B, p, i)), trunk: chain(F.root, p.trunk, lens), tw: i => lerp(0.36 * s, 0.12 * s, i / N) }, Object.assign({ t }, env));
      return p.squash < 0.999 ? `<g transform="scale(${r1(p.squash * 1000) / 1000} 1)">${o}</g>` : o;
    }
    // a dark crease where the ear meets the head
    const earRimLine = (F) => [F.hp([0.2 * s, -0.36 * s]), F.hp([0.14 * s, 0.0]), F.hp([0.1 * s, 0.4 * s])];

    return {
      name: spec.name || 'elephant', look: spec.v2 ? 'v2' : 'classic', height: Math.round(B.SJ + 0.66 * c), initial: 'stand', blend: 0.3, quad: true, body: B, elephant: b, turnView: !!spec.v2, turnTime: 0.7, ownTurn: !spec.v2,
      states, pose, render, ease: Q.easeFor(B), lens, frame,
      draw: (t, state, since) => render(pose(state, since, t, {})),
    };
  }

  const CharTrunk = { make, spring, chain, reach };
  g.CharTrunk = CharTrunk;
  if (typeof module !== 'undefined' && module.exports) module.exports = CharTrunk;
})(typeof globalThis !== 'undefined' ? globalThis : this);
