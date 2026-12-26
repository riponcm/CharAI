/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/wolf.js - a silver wolf with a heavy ruff, a dark back and ice-blue eyes, who howls.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).wolf = Q.make({
    name: 'wolf', seed: 14, voice: 'bark', howl: true, pant: true,
    body: { settle: 1, length: 118, chest: 56, leg: 72, head: 50, neck: 40, tail: 70, tailCarry: -28, tailCurve: 6, neckAngle: 38, headAngle: -4, neckThick: 1.2, thick: 1.2, mass: 45, tuck: 0.4, gallop: 'rotary', trotAt: 4.4, gallopAt: 10, hunter: true },
    look: 'v2',
    v2: {
      palette: { coat: '#8d97b4', cream: '#f6f1ea', mark: '#454a68', inner: '#d8b4bc', claw: '#fff4dc' }, tint: { shade: '#565a86', shade2: '#7d83a8', rim: '#eef2ff' }, shadeOver: '#a79ccb', shadeOver2: '#cfc8e0',
      R: 0.255, paw: 0.080, claw: 1, neck1: 0.80, under: { w: 0.34, legs: true }, bib: { w: 0.70 }, socks: { front: 0.34, hind: 0.28, color: '#f6f1ea' },
      saddle: { from: 0.04, to: 0.96, deg: 34, color: '#5d6486' },
      tail: { r: [0.14, 0.20, 0.25, 0.26, 0.21, 0.07], tip: '#454a68' },
      maneRings: [{ u: 0.30, r: 1.12, n: 15, long: 0.10, spike: 0.20, wide: 0.92, color: '#6f789c' }, { u: 0.58, r: 1.10, n: 15, long: 0.12, spike: 0.20, wide: 0.92, seed: 2, color: '#b4bcd2' }],
      head: {
        yaw: 36, seat: [0.24, 0.16], skull: [[0, 0, 0, 0.96], [0.10, -0.32, -0.36, 0.60], [0.10, -0.32, 0.36, 0.60]],
        ears: { type: 'prick', lon: 54, lat: 56, len: 0.74, w: 0.35, dir: [-0.06, 0.93, 0.32], out: 0.84, fur: '#f6f1ea', tip: 0.30, tipC: '#454a68' },
        cheek: { n: 4, r: 1.04, spike: 0.36, from: 8, to: -48, color: 'cream' },
        muzzle: { len: 1.60, w0: 0.37, w1: 0.28, u0: -0.33, u1: -0.35, wide: 0.10, color: '#f6f1ea', bridge: '#7f89a8', gape: 36 },
        nose: { w: 0.20, h: 0.17 }, teeth: 0.9,
        patches: [{ color: 'mark', pts: [[-11, 88], [11, 88], [15, 52], [7, 24], [0, 8], [-7, 24], [-15, 52]] }, { color: 'cream', pts: [[-20, -4], [-44, -14], [-66, -6], [-100, -26], [-100, -84], [100, -84], [100, -26], [66, -6], [44, -14], [20, -4], [0, -24]] }, { color: '#f6f1ea', pts: [[-17, 25], [-27, 34], [-42, 29], [-29, 21]] }, { color: '#f6f1ea', pts: [[17, 25], [27, 34], [42, 29], [29, 21]] }],
        eyes: { lon: 29, lat: 6, w: 19, h: 20, c: ['#2a5a8a', '#4fb0dc', '#d8fbff'], iris: 1.05, pupil: 0.46, liner: 'mark', brow: { up: 18, tilt: 0.8, w: 9 } },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
