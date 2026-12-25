// src/drake.js - CharDrake: a four-legged animal with wings (dragons). CharDrake.make(spec) builds a CharQuad animal and adds what wings do:
//   p.wing   0 folded on the flank .. 1 open       p.beat   how high the open wing stands, degrees (drawn by src-human/9-beings.js, field v2.wings)
//   fly      runs, leaves the ground, beats, comes down and runs out, all inside one move: fly(to=, height=)
//   hover    rises on the spot, beats, sinks back;   spread  stands with the wings open (a display)
// Every other state is the four-legged one (src/quad.js), with the wings folded, or half open when it roars, starts or gallops.
// spec.wings: { height, beat (Hz), flySpeed (leg lengths per second), flutter: 1 for small quick wings }. Docs: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const win = (x, a, b, c, d) => smooth((x - a) / (b - a)) * (1 - smooth((x - c) / (d - c)));
  const r1 = v => Math.round(v * 10) / 10;

  function make(spec) {
    const Q = g.CharQuad, def = Q.make(spec), B = def.body, L = B.leg, c = B.chest, len = B.length, base = def.pose;
    const W = Object.assign({ height: 1.1 * B.height, beat: clamp(2.6 * Math.pow(70 / L, 0.35), 1.6, 4), flySpeed: 9 }, spec.wings || {}), voice = spec.voice || 'bark';
    // one beat: a strong fall, a quicker rise with the hand half folded; lift -1..1 follows the fall
    function beat(ph) { const f = ph - Math.floor(ph), dn = 0.56; if (f < dn) { const k = 0.5 - 0.5 * Math.cos(Math.PI * f / dn); return { e: lerp(74, -26, k), w: 1, lift: 2 * k - 1 }; } const u = (f - dn) / (1 - dn), k = 0.5 - 0.5 * Math.cos(Math.PI * u); return { e: lerp(-26, 74, k), w: 1 - 0.30 * Math.sin(Math.PI * u), lift: 1 - 2 * k }; }
    // in the air: the body level or nose up, the legs drawn up, the tail streaming. alt px above standing, k 0..1 how far the legs are drawn up
    function air(p, alt, k, tilt, lift, t) {
      const y = -(B.HJ + B.SJ) / 2 - alt - 0.06 * c * lift * k, a = tilt * D2R, h = len / 2, m = k;
      p.hx = lerp(p.hx, -Math.cos(a) * h, m); p.sx = lerp(p.sx, Math.cos(a) * h, m); p.hy = lerp(p.hy - alt, y + Math.sin(a) * h, m); p.sy = lerp(p.sy - alt, y - Math.sin(a) * h, m);
      const tuck = [[p.sx + 0.22 * L, p.sy + 0.60 * L, 62], [p.sx + 0.40 * L, p.sy + 0.52 * L, 58], [p.hx - 0.42 * L, p.hy + 0.66 * L, 150], [p.hx - 0.26 * L, p.hy + 0.72 * L, 146]];
      p.f = p.f.map((f, i) => [lerp(f[0], tuck[i][0], m), Math.min(0, lerp(f[1] - alt, tuck[i][1], m)), lerp(f[2], tuck[i][2] + 6 * Math.sin(t * 5 + i * 1.7), m)]);
      p.neck = lerp(p.neck, B.neckAngle * 0.62 - tilt, m); p.head = lerp(p.head, -4 + 3 * lift, m); p.lay = lerp(p.lay || 0, 24, m);
      for (let i = 0; i < 5; i++) p.tail[i] = lerp(p.tail[i], [-8 + tilt * 0.5, 4, 5, 5, 4][i] + 7 * Math.sin(t * 4.2 - i * 0.8), m);
      return p;
    }
    const S = def.states;
    S.fly = { travel: 'ground', speed: r1(W.flySpeed * L * B.fk), ramp: B.ramp, then: 'stand', args: { height: r1(W.height) }, doc: 'fly to= height= (px above the ground): run, take off, beat, come down and run out' };
    S.hover = { dur: 3, then: 'stand', args: { height: r1(0.45 * W.height) }, doc: 'hover: rise on the spot, beat the wings, come down (for= seconds)' };
    S.spread = { dur: 2, then: 'stand', blend: 0.2, doc: 'open the wings wide, stand proud, fold them again (for= seconds)' };

    function pose(state, since, t, ctx) {
      ctx = ctx || {}; const args = ctx.args || {};
      if (state === 'fly') {
        const p = base('trot', since, t, ctx); let m = null; for (const q of ctx.moves || []) if (Math.abs(q.t0 - (t - since)) < 1e-3) m = q;
        const T = m ? Math.max(0.1, m.t1 - m.t0) : 3, H = args.height !== undefined ? +args.height : W.height, up = Math.min(0.9, 0.32 * T), s0 = Math.min(0.4, 0.14 * T), alt = x => H * smooth((x - s0) / up) * (1 - smooth((x - (T - s0 - up)) / up)), a = alt(since), vy = (alt(since + 0.03) - alt(since - 0.03)) / 0.06;
        const b = beat(since * W.beat * (1 + 0.15 * clamp(vy / 200, 0, 1))), glide = vy < -20 ? smooth(-vy / 160) : 0, open = smooth(since / 0.3) * (1 - smooth((since - T + 0.12) / 0.3)), k = smooth(a / (0.30 * L));
        air(p, a, k, clamp(vy * 0.055, -8, 20) + 5, b.lift * (1 - glide), t); p.wing = open * lerp(b.w, 1, glide); p.beat = lerp(b.e, 34 + 4 * Math.sin(t * 7), glide * 0.8); return p;
      }
      if (state === 'hover') {
        const p = base('stand', since, t, ctx), T = +args.for || 3, H = args.height !== undefined ? +args.height : 0.45 * W.height, a = H * smooth((since - 0.3) / 0.7) * (1 - smooth((since - T + 0.9) / 0.75)), b = beat(since * W.beat * 1.12), dip = win(since, 0, 0.2, 0.26, 0.42) + win(since, T - 0.2, T - 0.12, T - 0.08, T);
        p.sy += 0.16 * L * dip; p.hy += 0.20 * L * dip; air(p, a, smooth(a / (0.30 * L)) * 0.96, 24, b.lift, t); p.wing = smooth(since / 0.25) * (1 - smooth((since - T + 0.1) / 0.3)) * b.w; p.beat = b.e; return p;
      }
      if (state === 'spread') {
        const p = base('stand', since, t, ctx), T = +args.for || 2, k = win(since, 0, 0.4, T - 0.4, T); p.sy -= 0.05 * L * k; p.neck += 12 * k; p.head += 5 * k; p.tail[0] += 14 * k; p.wing = k; p.beat = 62 + 5 * Math.sin(t * 5); return p;
      }
      const p = base(state, since, t, ctx); let w = 0, e = 58;
      if (state === voice) { const n = Math.max(1, Math.round(+args.times || 1)), T = voice === 'roar' ? 1.9 * n + 0.3 : 0.42 * n + 0.25; w = voice === 'roar' ? win(since, 0.05, 0.42, T - 0.45, T - 0.05) : win(since, 0.02, 0.18, T - 0.26, T); e = 64 + 5 * Math.sin(t * 16) * p.jaw; if (voice === 'roar') p.tail[0] += 10 * w; }
      else if (state === 'startle') { w = 0.8 * win(since, 0, 0.12, 0.5, 0.85); e = 70; }
      else if (state === 'stretch') { w = win(since, 0.4, 1.0, 1.6, 2.3); e = 72; }
      else if (state === 'shake') { w = 0.35 * Math.sin(Math.PI * clamp(since / 1.3, 0, 1)); e = 56 + 14 * Math.sin(since * 40); }
      else if (W.flutter && (state === 'trot' || state === 'gallop' || state === 'wag')) { const k = smooth(since / 0.3); w = 0.7 * k; e = 48 + 30 * Math.sin(since * TAU * 5); }
      p.wing = w; p.beat = e; return p;
    }
    return Object.assign(def, { pose, draw: (t, state, since) => def.render(pose(state, since, t, {}), t) });
  }
  const CharDrake = { make }; g.CharDrake = CharDrake;
  if (typeof module !== 'undefined' && module.exports) module.exports = CharDrake;
})(typeof globalThis !== 'undefined' ? globalThis : this);
