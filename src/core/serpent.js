// src/serpent.js - CharSerpent: a legless side-view body (snakes) for puppets. A snake file calls
// CharSerpent.make({ name, body, palette, pattern }) and registers the result in CharPuppets (see
// extras/puppets/snake.js and docs/ANIMALS-OTHER.md). The result follows the puppet contract of
// extras/puppets/bird.js: states, pose(state, since, t, ctx) -> numbers, render(numbers) -> SVG.
//
// The body is a tube of `segments` points that follows the path its head took. The head lays down a track
// on the ground: x from the stage's moves, depth z from a fixed sine (lateral undulation seen slightly from
// above, so the far bends read as gentle arcs and the near bends sit on the ground line). A coil is more
// track: the head spirals inward and climbs onto its own loops. Every body point sits on the track at a
// fixed distance behind the head, so the body slides along its own path; nothing waves in place and no
// ground point slides sideways. rear/strike/look bend only the front part (an S in the vertical plane
// standing on the track). Everything is a pure function of the time and the state history
// (ctx.changes from the stage), so any frame is the same in any seek order.
(function (g) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const bell = u => (u <= 0 || u >= 1) ? 0 : Math.sin(Math.PI * u);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const r1 = v => Math.round(v * 10) / 10;
  const P2 = p => r1(p[0]) + ' ' + r1(p[1]);

  // ---------- body from numbers (px at scale 1) ----------
  const BODY = { length: 260, thick: 16, head: 22, headWidth: 12, neck: 0.62, taper: 0.42, wave: 0.42, sway: 0.055,
    depth: 0.32, rear: 0.42, rise: 1, coil: 0.85, turns: 1.75, speed: 0.6, segments: 60 };
  const RAMP = 0.4;
  function bodyOf(spec) {
    const b = Object.assign({}, BODY, (spec && spec.body) || {});
    // the coil: a spiral p(phi) = (R sin phi, R0 - R cos phi) in (forward, depth), R shrinking to 0.42 R0
    const PHI = TAU * b.turns, ri = 0.42;
    b.R0 = b.coil * b.length / (PHI * (1 + ri) / 2);
    const tab = [[0, 0, 0, 0]];
    let e = 0, pr = [0, 0];
    for (let i = 1; i <= 240; i++) {
      const ph = PHI * i / 240, R = b.R0 * (1 - (1 - ri) * ph / PHI), p = [R * Math.sin(ph), b.R0 - R * Math.cos(ph)];
      e += Math.hypot(p[0] - pr[0], p[1] - pr[1]); tab.push([ph, e, p[0], p[1]]); pr = p;
    }
    b.spiral = tab; b.Lc = e;
    b.coilTime = r1(0.9 * e / (b.speed * b.length));
    b.height = Math.max(b.thick, b.headWidth) + 12;
    return b;
  }
  function spiralAt(B, e) {   // body units -> [forward, depth, height] on the coil
    const T = B.spiral; e = clamp(e, 0, B.Lc);
    let lo = 0, hi = T.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m][1] <= e) lo = m; else hi = m; }
    const a = T[lo], c = T[hi], u = (e - a[1]) / ((c[1] - a[1]) || 1), ph = lerp(a[0], c[0], u);
    // inner loops ride up onto the outer ones
    return [lerp(a[2], c[2], u), lerp(a[3], c[3], u), 0.85 * B.thick * smooth((ph - 1.55 * Math.PI) / (0.9 * Math.PI))];
  }

  // ---------- state history ----------
  function history(ctx, state, since, t) {
    const ch = ctx.changes && ctx.changes.length ? ctx.changes : [{ t: t - since, state, args: ctx.args || {} }];
    const list = ch.map((c, i) => ({ c, i })).filter(o => o.c.t <= t + 1e-9).sort((a, b) => a.c.t - b.c.t || a.i - b.i).map(o => o.c);
    // slither(rise=s): the neck lifts into the S that long before the move ends, and the S stays up after it
    const out = [];
    list.forEach((c, i) => {
      out.push(c);
      const rise = c.state === 'slither' ? +(c.args || {}).rise : 0;
      const m = rise > 0 ? (ctx.moves || []).find(o => Math.abs(o.t0 - c.t) < 1e-6) : null;
      if (!m) return;
      const tr = Math.max(c.t, m.t1 - rise), nx = list[i + 1];
      if (tr <= t + 1e-9 && (!nx || nx.t > tr)) out.push({ t: tr, state: 'rear', args: {}, rise: true });
    });
    return out;
  }
  // raise (0 lying .. 1 the S) and lift (a small head lift) follow the states, eased from wherever they were
  const TARGET = { rest: [0, 0], slither: [0, 0.5], coil: [0, 0.3], rear: [1, 0], strike: [1, 0] };
  function posture(list, t) {
    let r = { from: 0, to: 0, t0: -1e9, dur: 0.6 }, l = { from: 0, to: 0, t0: -1e9, dur: 0.4 };
    const val = (o, tt) => lerp(o.from, o.to, smooth((tt - o.t0) / o.dur));
    let last = null;
    for (const c of list) {
      const keep = c.state === 'rest' && c.auto && last && last.rise;   // the S raised during a slither stays up
      const tg = keep ? null : TARGET[c.state], a = c.args || {};
      last = c;
      const tr = tg ? tg[0] : r.to;
      let tl = tg ? tg[1] : l.to;
      if (c.state === 'look' && a.at !== undefined && a.at !== 'front' && a.at !== '') tl = 1;
      const rv = val(r, c.t), lv = val(l, c.t);
      r = { from: rv, to: tr, t0: c.t, dur: tr > rv ? 0.75 : 0.6 };
      l = { from: lv, to: tl, t0: c.t, dur: 0.4 };
    }
    return { raise: val(r, t), lift: val(l, t) };
  }
  // the strike: the S straightens in 3 frames, holds, recoils
  const STRIKE = 0.8;
  const strikeK = tau => tau < 0 || tau > STRIKE ? 0 : tau < 0.1 ? smooth(tau / 0.1) : tau < 0.2 ? 1 : 1 - smooth((tau - 0.2) / 0.42);
  // the full strike (body.strike = seconds of wind-up; the snakes of the new look have it): the S draws back and tightens
  // (k below 0), the neck shoots out in 3 frames with the mouth wide (k 1; some of the body on the ground is pulled up
  // after it, so it overshoots), hangs there an instant, then whips back past the S and settles
  const LUNGE = 0.09, HANG = 0.27, BACK = 0.34;
  const strikeS = (tau, W) => {
    if (tau <= 0) return 0;
    if (tau < W) return -0.30 * smooth(tau / (0.8 * W));
    const e = tau - W;
    if (e < LUNGE) return lerp(-0.30, 1, Math.pow(e / LUNGE, 1.5));
    if (e < HANG) return 1;
    if (e < HANG + BACK) return lerp(1, -0.20, smooth((e - HANG) / BACK));
    return -0.20 * (1 - smooth((e - HANG - BACK) / 0.3));
  };
  // the tongue: flicks (out, flutter, in) in flick states and now and then at rest
  function tongueAt(list, t, cur) {
    let out = 0, ph = 0;
    const flickAt = (t0, n, per) => { const u = (t - t0) / per, k = Math.floor(u); if (u >= 0 && k < n) { const f = u - k; out = Math.max(out, Math.pow(bell(f), 0.5)); ph = (t - t0); } };
    for (const c of list) if (c.state === 'flick') flickAt(c.t + 0.05, 3, 0.28);
    if (cur.state !== 'strike') {
      const k = Math.floor(t / 2.6), t0 = k * 2.6 + 0.4 + hash(k + 7) * 1.4;
      flickAt(t0, 2, 0.26);
    }
    return [out, 14 * Math.sin(ph * TAU * 13) * out];
  }

  // ---------- the track ----------
  // pieces: { a, len, kind: 'line'|'coil', ... }; sigma = distance along the track (world px)
  function track(B, ctx, list, t) {
    const sc = ctx.scale || 1, L = B.length * sc, A = B.sway * L, lam = B.wave * L;
    let all = (ctx.moves || []).slice().sort((p, q) => p.t0 - q.t0);
    const moving = m => Math.abs(m.to[0] - m.from[0]) > 1e-6, tn = (ctx.turns || []).filter(q => q.t <= t).pop();
    const first = all.find(moving);
    let dir0 = first ? Math.sign(first.to[0] - first.from[0]) : (ctx.facing || 1);
    let x0 = all.length ? all[0].from[0] : ctx.x;
    if (first && !tn && (ctx.turns || []).some(q => q.t <= first.t0)) dir0 = ctx.facing0 || 1;   // it will turn before it first moves
    if (tn && first && ctx.path) {   // turn(): the body has been drawn in and laid out the other way, so the track starts afresh there
      const last = all.filter(m => moving(m) && m.t0 <= tn.t).pop(), n = ctx.turns.filter(q => q.t <= tn.t && (!last || q.t >= last.t0)).length;
      dir0 = (last ? Math.sign(last.to[0] - last.from[0]) : ctx.facing0 || 1) * (n % 2 ? -1 : 1);
      x0 = ctx.path(tn.t).x; all = all.filter(m => m.t0 > tn.t - 1e-9); list = list.filter(c => c.t >= tn.t - 1e-9);
    }
    const T = { sc, L, A, lam, x0, dir0, pieces: [] };
    const ev = all.filter(m => m.t0 <= t).map(m => ({ t: m.t0, m }));
    for (const c of list) if (c.state === 'coil') {
      // a coil waits for a running move to end
      let tc = c.t;
      for (const m of all) if (m.t0 <= c.t + 1e-9 && m.t1 > tc) tc = m.t1;
      if (tc <= t) ev.push({ t: tc, coil: c });
    }
    ev.sort((a, b) => a.t - b.t);
    let sig = 0, E = [x0, 0, A], wz = [A, 0], dir = dir0;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], tEnd = Math.min(t, i + 1 < ev.length ? ev[i + 1].t : Infinity);
      if (e.m) {
        const m = e.m, dx = m.to[0] - m.from[0];
        if (Math.abs(dx) < 1e-6) continue;
        const x = tEnd >= m.t1 ? m.to[0] : ctx.path ? ctx.path(tEnd).x : m.to[0];
        const len = Math.abs(x - m.from[0]);
        dir = Math.sign(dx);
        T.pieces.push({ a: sig, len, kind: 'line', x: E[0], h: E[1], dir, wz: wz.slice() });
      } else {
        const u = smooth((tEnd - e.t) / B.coilTime), len = B.Lc * sc * u;
        T.pieces.push({ a: sig, len, kind: 'coil', x: E[0], h: E[1], z: E[2], dir });
      }
      const p = T.pieces[T.pieces.length - 1];
      sig += p.len; E = pointAt(B, T, sig);
      if (p.kind === 'coil' && p.len > 0) wz = [E[2], sig];
    }
    T.head = sig;
    return T;
  }
  function pointAt(B, T, s) {   // world [x, h, z] of the track at sigma s (h: height of the belly)
    const P = T.pieces;
    let k = -1;
    for (let i = 0; i < P.length; i++) if (P[i].a <= s + 1e-9) k = i;
    if (s < 0 || k < 0) return [T.x0 + T.dir0 * s, 0, T.A + T.A * Math.sin(TAU * s / T.lam)];
    const p = P[k], d = Math.min(s - p.a, p.len);
    if (p.kind === 'line') return [p.x + p.dir * d, p.h * (1 - smooth(d / (0.3 * T.L))), p.wz[0] + T.A * Math.sin(TAU * (p.a + d - p.wz[1]) / T.lam)];
    const q = spiralAt(B, d / T.sc);
    return [p.x + p.dir * q[0] * T.sc, p.h + q[2] * T.sc, p.z + q[1] * T.sc];
  }

  // ---------- the raised S ----------
  // angle along the free part (u 0 at the base on the ground .. 1 at the head), degrees from forward toward up
  const SKEY = [[0, 0], [0.16, 62], [0.36, 112], [0.56, 112], [0.76, 52], [0.9, 8], [1, 0]];
  function sAngle(u) {
    for (let i = 1; i < SKEY.length; i++) if (u <= SKEY[i][0]) { const a = SKEY[i - 1], b = SKEY[i]; return lerp(a[1], b[1], smooth((u - a[0]) / (b[0] - a[0]))); }
    return 0;
  }

  function width(B, s) {   // tube diameter at s px behind the snout (body units)
    const u = s / B.length, hu = B.head / B.length, t = B.thick;
    if (u < 0.3) return t * lerp(B.neck, 1, smooth((u - hu) / (0.3 - hu)));
    if (u < 1 - B.taper) return t;
    return t * Math.max(0.05, Math.pow((1 - u) / B.taper, 0.85));
  }

  function make(spec) {
    const B = bodyOf(spec);
    const C = Object.assign({ body: '#b99b5a', bodyDark: '#8a7040', band: '#4f3826', belly: '#efe1bb', bellyDark: '#cdb98d',
      eye: '#d8a227', pupil: '#16110d', tongue: '#c8343e', mouth: '#e7a3a0', mouthDark: '#b9706e' }, spec.palette || {});
    const pat = Object.assign({ every: 0.085, width: 0.42, from: 0.13, depth: 0.62, head: true }, spec.pattern || {});
    const N = B.segments;

    function pose(state, since, t, ctx) {
      ctx = ctx || {};
      if (ctx.x === undefined) ctx = Object.assign({ x: 0, y: 0, facing: 1 }, ctx);
      const list = history(ctx, state, since, t);
      const cur = list[list.length - 1] || { state, t: t - since, args: {} };
      const T = track(B, ctx, list, t), sc = T.sc, L = T.L, f = ctx.facing || 1, K = B.depth;
      const pst = posture(list, t);
      // the strike in progress (latest strike change) and its target, fixed where it was just before the strike
      let k = 0, beta = 20;
      const sk = list.slice().reverse().find(c => c.state === 'strike');
      const WU = +B.strike || 0, tau = sk ? t - sk.t : -1;       // seconds of wind-up; time in the strike
      if (sk) k = WU ? strikeS(tau, WU) : strikeK(tau);
      const F = B.rear * L * (WU ? 1 + 0.30 * Math.max(0, k) : 1);   // free length of the S (world px); a lunge pulls some of the body up after it
      const base = pointAt(B, T, T.head - F);
      if (sk) {
        if (k > 0) {
          const at = (sk.args || {}).at;
          let w = null;
          if (at !== undefined && at !== '' && ctx.place) { try { w = ctx.place(at, sk.t + (WU ? WU - 0.05 : -0.1)); } catch (e) { w = null; } }
          const bh = base[1] + B.thick * sc / 2 + K * base[2];
          if (w) beta = Math.atan2((ctx.y - w[1]) - bh, Math.max(0.3 * F, (w[0] - base[0]) * f)) / D2R;
          beta = clamp(beta, -25, 40);
        }
      }
      const raise = Math.max(pst.raise, Math.min(1, k)), W = smooth(Math.min(1, raise / 0.45));
      // look: the head pitches toward a place (eased in and out over 0.35 s)
      let pitch = 0;
      const lookArgs = c => c && c.state === 'look' && c.args && c.args.at !== undefined && c.args.at !== 'front' && c.args.at !== '' ? c.args.at : null;
      const prev = list[list.length - 2];
      let la = lookArgs(cur), lw = smooth((t - cur.t) / 0.35);
      if (!la && prev && lookArgs(prev) && t - cur.t < 0.35) { la = lookArgs(prev); lw = 1 - smooth((t - cur.t) / 0.35); }
      // the S in its vertical plane: cumulative (forward, up) at M steps from the base
      const M = 28, sp = [[0, 0]];
      const endAng = 0;
      for (let i = 0; i < M; i++) {
        const u = (i + 0.5) / M;
        let th = lerp(raise * (sAngle(u) + (u > 0.9 ? endAng : 0)), beta, k) * D2R;
        if (WU && tau > 0) {   // the head goes first and the bend runs down the neck; stretched out, the neck is a flat bow, never a rod
          const e = tau - WU, kk = strikeS(e < HANG - 0.01 ? tau - 0.025 * (1 - u) : tau - 0.05 * u, WU), a = sAngle(u);
          th = (kk < 0 ? raise * (a - kk * (u < 0.6 ? 74 * smooth(u / 0.22) : lerp(74, -52, smooth((u - 0.6) / 0.4)))) : lerp(raise * a, beta + 34 * (1 - smooth(u / 0.45)) - 14 * smooth((u - 0.45) / 0.5), kk)) * D2R;
        }
        const q = sp[i];
        sp.push([q[0] + Math.cos(th) * F / M, q[1] + Math.sin(th) * F / M]);
      }
      const S = u => { const x = u * M, i = Math.min(M - 1, Math.floor(x)), v = x - i; return [lerp(sp[i][0], sp[i + 1][0], v), lerp(sp[i][1], sp[i + 1][1], v)]; };
      const breathe = 1 + 0.025 * Math.sin(t * 2.1) * (cur.state === 'slither' ? 0 : 1);
      // body points: local [x, y], depth key, diameter, dorsal normal
      const pts = [], w3 = [];
      const ibH = Math.max(1, Math.round(B.head / (B.length / N)));
      const liftPx = 0.05 * L * pst.lift;
      for (let i = 0; i <= N; i++) {
        const s = i / N * L, tp = pointAt(B, T, T.head - s);
        const rad = width(B, s / sc) * sc / 2 * (i > N * 0.25 ? breathe : 1);
        let x = tp[0], h = tp[1] + rad, z = tp[2], nx = 0, ny = -1;
        if (s < F && W > 0) {
          const u = 1 - s / F, q = S(u);
          const du = 0.5 / M, q2 = S(Math.min(1, u + du)), q1 = S(Math.max(0, u - du));
          const th = Math.atan2(q2[1] - q1[1], q2[0] - q1[0]);
          x = lerp(x, base[0] + f * q[0], W); h = lerp(h, base[1] + B.thick * sc / 2 + q[1], W); z = lerp(z, base[2], W);
          const dn = [-Math.sin(th), -Math.cos(th)];
          nx = lerp(0, dn[0], W); ny = lerp(-1, dn[1], W);
          const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        }
        if (s < 0.22 * L) h += liftPx * Math.pow(1 - s / (0.22 * L), 2) * (1 - W);
        if (i === 0 || i === ibH) w3.push([x, h, z]);
        pts.push(r1((x - ctx.x) * f / sc), r1(-(h + K * z) / sc), r1(z - 2 * h), r1(2 * rad / sc), Math.round(nx * 100) / 100, Math.round(ny * 100) / 100);
      }
      if (la && ctx.place) {
        const w = ctx.place(la);
        if (w) {
          const hx = pts[0] * sc * f + ctx.x, hy = ctx.y + pts[1] * sc;
          const dx = (w[0] - hx) * f, dy = hy - w[1];
          if (dx > 0) pitch = clamp(Math.atan2(dy, dx) / D2R, -30, 40) * lw;
        }
      }
      const tg = tongueAt(list, t, cur);
      const gape = WU && sk ? smooth((tau - WU + 0.07) / 0.09) * (1 - smooth((tau - WU - 0.24) / 0.10)) : 0;
      if (gape) pitch += 20 * gape;                              // it strikes with the head thrown back
      const jaw = WU ? 1.3 * gape : sk ? 0.9 * bell(clamp((t - sk.t + 0.02) / 0.32, 0, 1)) : 0;
      // the head axis without the depth part (it only foreshortens the head): a head going away stays upright
      const ax = (w3[0][0] - w3[1][0]) * f, ay = -(w3[0][1] - w3[1][1]), az = w3[0][2] - w3[1][2], la2 = Math.hypot(ax, ay);
      const hd = la2 > 0.05 * B.head * sc ? [ax / la2, ay / la2] : [Math.sign(ax) || 1, 0];
      const fore = clamp(la2 / (Math.hypot(ax, ay, az) || 1), 0.55, 1);
      return { pts, hd: [Math.round(hd[0] * 100) / 100, Math.round(hd[1] * 100) / 100], fore: Math.round(fore * 100) / 100, pitch: r1(pitch), tongue: Math.round(tg[0] * 100) / 100, flutter: r1(tg[1]), jaw: Math.round(jaw * 100) / 100 };
    }

    // ---------- drawing ----------
    function render(p, t, env) {
      if (spec.v2 && g.CharBody && g.CharBody.wild) return g.CharBody.wild.snake(spec, B, p, Object.assign({ t }, env));
      const P = p.pts, n = Math.floor(P.length / 6);
      const pt = i => [P[6 * i], P[6 * i + 1]], dk = i => P[6 * i + 2], wd = i => P[6 * i + 3], dn = i => [P[6 * i + 4], P[6 * i + 5]];
      const ds = B.length / (n - 1);
      // edges: dorsal and ventral, from the screen tangent and the dorsal side
      const dor = [], ven = [], mid = [];
      for (let i = 0; i < n; i++) {
        const a = pt(Math.max(0, i - 1)), b = pt(Math.min(n - 1, i + 1));
        let tx = a[0] - b[0], ty = a[1] - b[1];   // toward the head
        const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        let nx = ty, ny = -tx;                    // perpendicular
        const d = dn(i);
        if (nx * d[0] + ny * d[1] < 0) { nx = -nx; ny = -ny; }
        const c = pt(i), w = wd(i) / 2;
        dor.push([c[0] + nx * w, c[1] + ny * w]); ven.push([c[0] - nx * w, c[1] - ny * w]);
        mid.push([c[0] - nx * w * 0.3, c[1] - ny * w * 0.3]);
        mid[i].n = [nx, ny];
      }
      const i0 = Math.max(1, Math.round(0.6 * B.head / ds));
      // band centres (material positions along the body)
      const bands = [];
      for (let s = pat.from * B.length; s < 0.97 * B.length; s += pat.every * B.length) bands.push(s);
      const chunks = [];
      const CH = 3;
      for (let a = i0; a < n - 1; a += CH) {
        const b = Math.min(n - 1, a + CH);
        let dsum = 0; for (let i = a; i <= b; i++) dsum += dk(i);
        chunks.push({ a, b, d: dsum / (b - a + 1) });
      }
      const headChunk = chunks[0];
      const order = chunks.slice().sort((x, y) => y.d - x.d);
      const poly = arr => arr.map((q, j) => (j ? 'L' : 'M') + P2(q)).join('');
      let o = '';
      for (const c of order) {
        // one sample of overlap each way, so the flank and belly strips meet without notches at the joins
        const ea = Math.max(i0, c.a - 1), eb = Math.min(n - 1, c.b + 1);
        const D = dor.slice(ea, eb + 1), V = ven.slice(ea, eb + 1), Mi = mid.slice(ea, eb + 1);
        // round joints so bends show no wedge
        for (const i of [c.a, c.b]) o += `<circle cx="${r1(pt(i)[0])}" cy="${r1(pt(i)[1])}" r="${r1(wd(i) / 2)}" fill="${C.body}"/>`;
        o += `<path d="${poly(D)}${poly(V.slice().reverse()).replace('M', 'L')}Z" fill="${C.body}"/>`;
        // lower flank in the shadow tone, a belly strip under it
        const V2 = V.map((q, j) => [lerp(q[0], Mi[j][0], 0.25), lerp(q[1], Mi[j][1], 0.25)]);
        o += `<path d="${poly(Mi)}${poly(V.slice().reverse()).replace('M', 'L')}Z" fill="${C.bodyDark}"/>`;
        o += `<path d="${poly(V2)}${poly(V.slice().reverse()).replace('M', 'L')}Z" fill="${C.belly}"/>`;
        // dark bands across the back, at fixed places on the body so they travel with it
        for (const s of bands) {
          const fi = s / ds;
          if (fi < c.a || fi >= c.b) continue;
          const hw = 0.5 * pat.width * pat.every * B.length / ds, ia = Math.max(c.a, fi - hw), ib = Math.min(n - 1, fi + hw);
          const at = (arr, x) => { const j = Math.min(n - 2, Math.floor(x)), v = x - j; return [lerp(arr[j][0], arr[j + 1][0], v), lerp(arr[j][1], arr[j + 1][1], v)]; };
          const inner = x => { const d = at(dor, x), v = at(ven, x); return [lerp(d[0], v[0], pat.depth), lerp(d[1], v[1], pat.depth)]; };
          const tip = (1 - s / B.length) < 0.12 ? 0.6 : 1;
          o += `<path d="M${P2(at(dor, ia))}L${P2(at(dor, ib))}L${P2(inner(ib))}L${P2(inner(ia))}Z" fill="${C.band}" opacity="${tip}"/>`;
        }
        o += `<path d="${poly(D)}" fill="none" stroke="${C.bodyDark}" stroke-width="1" stroke-linecap="round"/>`;
        if (c === headChunk) o += head(p, pt, wd, dn, i0);
      }
      return o;
    }

    function head(p, pt, wd, dn, i0) {
      const hl = B.head, hw = B.headWidth;
      // the head axis runs from its back (index ib, s = head length) to the snout (index 0)
      const n = Math.floor(p.pts.length / 6), ds = B.length / (n - 1), ib = Math.max(1, Math.round(hl / ds));
      const a = pt(ib), hd = p.hd || [1, 0];
      let ang = Math.atan2(hd[1], hd[0]) / D2R;
      const flip = hd[0] < 0 ? -1 : 1;   // a head pointing left in the frame stays right side up
      ang -= p.pitch * flip;
      const X = x => r1(x * hl), Y = y => r1(y * hw);
      let o = `<g transform="translate(${P2(a)}) rotate(${r1(ang)}) scale(${p.fore || 1} ${flip})">`;
      // tongue first (behind the head), out of the snout
      if (p.tongue > 0.03) {
        const L = 0.95 * hl * p.tongue, fl = p.flutter;
        const tip = [hl + L, 0.1 * hw + Math.sin(fl * D2R) * L * 0.3];
        o += `<path d="M${X(0.9)} ${Y(0.12)}Q${r1(hl + L * 0.5)} ${r1(0.12 * hw - Math.sin(fl * D2R) * L * 0.2)} ${P2(tip)}" stroke="${C.tongue}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
          `<path d="M${P2(tip)}l${r1(0.22 * hl)} ${r1(-0.12 * hl)}M${P2(tip)}l${r1(0.22 * hl)} ${r1(0.12 * hl)}" stroke="${C.tongue}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
      }
      // the lower jaw hinges at the back of the mouth
      const ja = 34 * p.jaw;
      if (p.jaw > 0.02) o += `<path d="M${X(0.25)} ${Y(0.1)}L${X(0.98)} ${Y(0.02)}L${X(0.9)} ${Y(0.32)}L${X(0.3)} ${Y(0.42)}Z" fill="${C.mouth}"/>`;
      o += `<g transform="rotate(${r1(ja)} ${X(0.25)} ${Y(0.18)})"><path d="M${X(0.05)} ${Y(0.18)}C${X(0.4)} ${Y(0.2)} ${X(0.8)} ${Y(0.14)} ${X(0.96)} ${Y(0.14)}C${X(0.95)} ${Y(0.3)} ${X(0.7)} ${Y(0.48)} ${X(0.3)} ${Y(0.5)}C${X(0.15)} ${Y(0.5)} ${X(0.02)} ${Y(0.45)} ${X(-0.05)} ${Y(0.4)}Z" fill="${C.belly}"/></g>`;
      // skull: flat crown, rounded snout
      o += `<path d="M${X(-0.08)} ${Y(-0.42)}C${X(0.2)} ${Y(-0.56)} ${X(0.6)} ${Y(-0.56)} ${X(0.86)} ${Y(-0.42)}C${X(1.02)} ${Y(-0.32)} ${X(1.06)} ${Y(-0.08)} ${X(1)} ${Y(0.1)}C${X(0.8)} ${Y(0.18)} ${X(0.4)} ${Y(0.22)} ${X(-0.08)} ${Y(0.3)}Z" fill="${C.body}"/>`;
      if (pat.head) o += `<path d="M${X(0.0)} ${Y(-0.46)}C${X(0.25)} ${Y(-0.56)} ${X(0.5)} ${Y(-0.55)} ${X(0.66)} ${Y(-0.5)}C${X(0.6)} ${Y(-0.3)} ${X(0.3)} ${Y(-0.28)} ${X(0.0)} ${Y(-0.2)}Z" fill="${C.band}"/>`;
      // a dark stripe back from the eye, the mouth line
      o += `<path d="M${X(0.7)} ${Y(-0.08)}L${X(0.2)} ${Y(0.12)}L${X(0.12)} ${Y(0.26)}L${X(0.55)} ${Y(0.06)}Z" fill="${C.bodyDark}"/>`;
      o += `<path d="M${X(0.98)} ${Y(0.1)}C${X(0.75)} ${Y(0.18)} ${X(0.4)} ${Y(0.2)} ${X(0.2)} ${Y(0.24)}" stroke="${C.mouthDark}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
      // eye with a brow scale over it (snakes do not blink), nostril
      o += `<circle cx="${X(0.68)}" cy="${Y(-0.14)}" r="${r1(0.2 * hw)}" fill="${C.eye}"/><circle cx="${X(0.7)}" cy="${Y(-0.14)}" r="${r1(0.11 * hw)}" fill="${C.pupil}"/>` +
        `<circle cx="${X(0.72)}" cy="${Y(-0.22)}" r="${r1(0.045 * hw)}" fill="#fff"/>` +
        `<path d="M${X(0.52)} ${Y(-0.3)}C${X(0.62)} ${Y(-0.44)} ${X(0.78)} ${Y(-0.44)} ${X(0.86)} ${Y(-0.32)}" stroke="${C.bodyDark}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
        `<circle cx="${X(0.94)}" cy="${Y(-0.14)}" r="0.8" fill="${C.pupil}"/>`;
      return o + '</g>';
    }

    const L = B.length;
    const states = {
      rest: { loop: true, doc: 'lie still, breathing; now and then a tongue flick' },
      slither: { travel: 'ground', speed: r1(B.speed * L), ramp: RAMP, then: 'rest', args: { rise: 0 }, doc: 'slide to= along its own track (speed= px/s); rise= s before arriving the neck lifts into the S' },
      coil: { dur: B.coilTime, then: 'rest', doc: 'the head spirals inward and the body follows it into a coil' },
      rear: { dur: 0.8, then: 'look', doc: 'raise the head and neck in an S (holds)' },
      flick: { dur: 0.95, then: 'look', doc: 'three quick tongue flicks; keeps the posture' },
      strike: { dur: B.strike ? r1(+B.strike + 0.8) : STRIKE, then: 'look', args: { at: '' }, doc: B.strike ? 'draw back, then lunge at= with the mouth wide, overshoot, whip back into the S (the lunge starts ' + B.strike + ' s in)' : 'the S straightens toward at= in three frames, holds, recoils into the S' },
      look: { loop: true, args: { at: 'front' }, doc: 'pitch the head toward at= (a name or x); keeps the posture' },
    };
    // travel speed: ramps up and down over RAMP s; a move that starts as the last one ends keeps its speed
    function ease(u, m, moves) {
      u = clamp(u, 0, 1);
      const T = m.t1 - m.t0;
      if (!(T > 0)) return u;
      const dir = Math.sign(m.to[0] - m.from[0]);
      const same = o => o !== m && o.t1 > o.t0 && Math.sign(o.to[0] - o.from[0]) === dir;
      const prev = (moves || []).some(o => same(o) && Math.abs(o.t1 - m.t0) < 1e-6), next = (moves || []).some(o => same(o) && Math.abs(o.t0 - m.t1) < 1e-6);
      const ta = prev ? 0 : Math.min(RAMP, 0.45 * T), td = next ? 0 : Math.min(RAMP, 0.45 * T);
      const vc = 1 / (T - ta / 2 - td / 2), tt = u * T;
      let s;
      if (tt < ta) s = vc * tt * tt / (2 * ta);
      else if (tt <= T - td) s = vc * ta / 2 + vc * (tt - ta);
      else { const e = T - tt; s = 1 - vc * e * e / (2 * td); }
      return clamp(s, 0, 1);
    }
    return { name: spec.name || 'snake', look: spec.v2 ? 'v2' : 'classic', height: B.height, initial: 'rest', blend: 0.001, trackBody: true, body: B, palette: C,
      states, pose, render, ease, draw: (t, st, since) => render(pose(st, since, t, {})) };
  }

  // world points of the body (head first) at time t, for tests: [x, h, z]
  function bodyPoints(def, ctx, t) {
    const B = def.body, list = history(ctx, ctx.state || 'rest', 0, t), T = track(B, ctx, list, t);
    const out = [];
    for (let i = 0; i <= B.segments; i++) out.push(pointAt(B, T, T.head - i / B.segments * T.L));
    return out;
  }

  const CharSerpent = { make, bodyOf, track, pointAt, bodyPoints, posture, width };
  g.CharSerpent = CharSerpent;
  if (typeof module !== 'undefined' && module.exports) module.exports = CharSerpent;
})(typeof globalThis !== 'undefined' ? globalThis : this);
