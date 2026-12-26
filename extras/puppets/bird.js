/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/bird.js - the songbird in the new look: bluebird back, coral breast, a crest. This file is complete: its motion (the same as bird.js) is included.
// The look is `v2`, drawn by src-human/9-wild.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const TAU = Math.PI * 2;
  const frac = x => x - Math.floor(x);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // blink: a short close at irregular, fixed times
  function blink(t) {
    const k = Math.floor(t / 2.3), bt = k * 2.3 + 0.4 + hash(k) * 1.4;
    return Math.abs(t - bt) < 0.08 ? 1 : 0;
  }

  // the numbers a state produces; every state returns the same keys so they can be blended
  const STEP = 0.36, AIR = [0.22, 0.8];   // one hop: crouch, airborne between AIR[0] and AIR[1] of the step, land
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const bell = u => (u <= 0 || u >= 1) ? 0 : Math.sin(Math.PI * u);
  function pose(state, since, t, ctx) {
    const p = { lift: 0, tilt: 0, wing: 0, spread: 0, head: 0, headTilt: 0, tail: 0, tuck: 0, blink: blink(t), beak: 0, sq: 0 };
    if (state === 'perch') {
      p.head = -1.5 * Math.max(0, Math.sin(t * 1.7)) ;           // small look-around bob
      p.headTilt = 10 * Math.sin(t * 0.9) * (Math.sin(t * 0.37) > 0.2 ? 1 : 0.2);
      p.tail = 6 * Math.max(0, Math.sin(t * 3.1)) * (frac(t / 3) < 0.25 ? 1 : 0);   // occasional tail flick
      p.lift = -0.8 * Math.sin(t * 3.0);                         // breathing
    } else if (state === 'hop') {
      // crouch (squash), spring (stretch), fly with the wings half open for balance, land (squash), settle
      const f = frac(since / STEP), a = (f - AIR[0]) / (AIR[1] - AIR[0]), air = bell(a);
      const crouch = bell(f / AIR[0]), land = bell((f - AIR[1]) / (1 - AIR[1]));
      p.sq = 0.15 * crouch + 0.2 * land - 0.12 * bell(clamp(a * 2.2, 0, 1));
      p.lift = 16 * Math.pow(air, 0.8) - 2.5 * (crouch + land);
      p.tilt = -10 * crouch + (-4 + 10 * a) * (air > 0 ? 1 : 0) + 6 * land;
      p.tuck = 0.75 * air; p.wing = 30 * air + 10 * Math.sin(Math.PI * 2 * a) * air; p.spread = 0.55 * air;
      p.tail = 14 * air - 8 * land; p.head = 2 * crouch - 2 * air + 2.5 * land;
    } else if (state === 'flap') {
      const w = Math.sin(since * TAU * 5.5);
      p.lift = 5 + 3 * w; p.wing = 18 + 52 * w; p.spread = 1; p.tilt = -12; p.tail = 8 + 6 * w; p.tuck = 0.3; p.beak = 0.6 * Math.max(0, Math.sin(since * 9));
    } else if (state === 'fly') {
      const w = Math.sin(since * TAU * 4.5);
      p.wing = 15 + 58 * w; p.spread = 1; p.tilt = -6 + 4 * w; p.tuck = 1; p.lift = 2 * w; p.tail = 4;
      const m = ctx && (ctx.moves || []).filter(q => q.t0 <= t).pop();
      if (m) {   // legs push off, fold away, and come forward again as the body rears back to brake
        const up = 1 - smooth((t - m.t0) / 0.16), fl = smooth((t - m.t1 + 0.42) / 0.3);
        p.tuck = 1 - Math.max(up, fl); p.tilt += -26 * Math.max(0.7 * up, fl); p.tail += 16 * fl; p.wing = p.wing * (1 - 0.7 * fl) + 30 * fl;
      }
    } else if (state === 'peck') {
      // lean in, a fast dart down until the beak meets the ground, a short hold, back up, look
      const f = frac(since / 0.5), n = Math.floor(since / 0.5);
      const dart = f < 0.2 ? smooth(f / 0.2) : f < 0.32 ? 1 : 1 - smooth((f - 0.32) / 0.3);
      p.tilt = 8 + 42 * Math.pow(dart, 0.8); p.head = 6 * dart; p.tail = -14 * dart; p.beak = f > 0.18 && f < 0.3 ? 0.4 : 0;
      p.headTilt = (1 - dart) * 8 * Math.sin(n * 2.1); p.sq = 0.06 * dart; p.wing = 4 * dart;
    } else if (state === 'sing') {
      p.beak = 0.5 + 0.5 * Math.sin(since * 14); p.head = -2; p.headTilt = -12; p.tail = 4 * Math.sin(since * 7);
    } else if (state === 'flutter') {
      // a short flutter straight up and back down onto the same spot, landing with a squash
      const T = 1.2, u = since / T, w = Math.sin(since * TAU * 9);
      const up = smooth(u / 0.38) * (1 - smooth((u - 0.6) / 0.28));
      const flying = u > 0.06 && u < 0.88 ? 1 : 0, land = bell((u - 0.86) / 0.14), crouch = bell(u / 0.08);
      p.lift = 46 * up - 3 * (land + crouch); p.sq = 0.28 * land + 0.2 * crouch - 0.08 * flying;
      p.wing = flying * (22 + 55 * w); p.spread = flying; p.tilt = -18 * flying + 6 * land;
      p.tail = flying * (12 + 5 * w) - 6 * land; p.tuck = 0.45 * flying; p.head = -1.5 * flying;
    }
    return p;
  }

  const spec = { name: 'bird', look: 'v2',
    v2: { palette: { coat: '#4f86d9', wing: '#5f9be8', flight: '#2f4f9a', bar: '#ffe7c4', breast: '#ff8a4c', belly: '#fff0d9', head: '#4f86d9', beak: '#ffbe3d', leg: '#e08a3c' },
      head: { R: 13, yaw: 34, beak: { len: 0.46, w: 0.24, h: 0.20, u: -0.16, gape: 44 }, crest: { n: 3, len: 0.42, a0: 76, a1: 132 }, blush: 'rgba(255,120,110,.6)',
        patches: [{ color: 'breast', pts: [[-70, -22], [-40, -8], [0, -14], [40, -8], [70, -22], [70, -80], [-70, -80]] }], eyes: { lon: 36, lat: 8, w: 21, h: 25, c: ['#241a2e', '#5a3524', '#d98a3a'] } } } };
  const bird = {
    name: 'bird', look: 'v2', height: 47, initial: 'perch', blend: 0.22, turnView: true, turnTime: 0.3,
    states: {
      perch: { loop: true, doc: 'sit still, look around' },
      hop: { travel: 'ground', step: STEP, stepLength: 34, blend: 0.1, then: 'perch', doc: 'hop along the ground to=' },
      flap: { dur: 1.2, then: 'perch', doc: 'flap the wings in place' },
      fly: { travel: 'air', speed: 260, then: 'perch', args: { up: 0, arc: 0 }, doc: 'fly in an arc to= a place or anchor; arc= px higher in the middle; up= px lands it that high (a branch, an animal\'s back)' },
      peck: { dur: 1.5, then: 'perch', doc: 'peck at the ground three times' },
      sing: { dur: 1.5, then: 'perch', doc: 'open the beak and sing' },
      flutter: { dur: 1.2, then: 'perch', blend: 0.12, doc: 'flutter straight up and land on the same spot' },
    },
    pose, render: (p, t, env) => g.CharBody && g.CharBody.wild ? g.CharBody.wild.song(spec, p, Object.assign({ t }, env)) : '',
    // hops move the bird only while it is in the air, so its feet never slide; other moves ease in and out
    ease(u, m) {
      u = clamp(u, 0, 1);
      if (!m.step) return 0.45 * smooth(u) + 0.55 * (1 - (1 - u) * (1 - u));   // off the ground at once, then braking all the way in
      const n = m.n, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k;
      return (k + smooth((f - AIR[0]) / (AIR[1] - AIR[0]))) / n;
    },
    draw: (t, state, since) => bird.render(pose(state, since, t), t),
  };
  (g.CharPuppets = g.CharPuppets || {}).bird = bird;
})(typeof globalThis !== 'undefined' ? globalThis : this);
