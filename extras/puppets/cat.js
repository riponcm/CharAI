/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/cat.js - a sleek midnight cat with a white bib and socks, mint eyes and a bell on a yellow collar.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).cat = Q.make({
    name: 'cat', seed: 8, voice: 'meow',
    body: { length: 66, chest: 30, leg: 36, head: 32, neck: 17, tail: 72, ear: 'prick', tuck: 0.35, thick: 1.12, paw: 1,
      tailWidth: [0.34, 0.24], tailCarry: 44, tailCurve: 6, neckAngle: 46, headAngle: -2, gallop: false, trotAt: 5.2, ramp: 0.4, hunter: true },
    look: 'v2',
    v2: {
      palette: { coat: '#474564', cream: '#fff3e6', mark: '#2c2a42', inner: '#f0a3a6', claw: '#ffffff' },
      tint: { shade: '#262341', shade2: '#3a3558', rim: '#c9b3e0' }, lineC: 'rgba(20,14,40,.8)', shadeOver: '#8f7fb8', shadeOver2: '#c3b0d8', R: 0.345, paw: 0.080, line: 0.78, neck1: 0.55,
      socks: { front: 0.24, hind: 0.20 }, bib: { w: 0.66 }, under: { w: 0.16 },
      tail: { r: [0.13, 0.125, 0.12, 0.12, 0.125, 0.11], tip: '#fff3e6' }, collar: { color: '#f2b632', at: 0.60, bell: 0.20, w: 0.12 },
      head: {
        yaw: 32, seat: [0.20, 0.20], skull: [[0, 0, 0, 0.96], [0.12, -0.30, -0.36, 0.62], [0.12, -0.30, 0.36, 0.62]],
        ears: { type: 'prick', lon: 58, lat: 56, len: 0.82, w: 0.42, dir: [-0.10, 0.92, 0.36], out: 0.80, fur: '#fff3e6' },
        cheek: { n: 2, r: 1.0, spike: 0.24, from: -6, to: -52 },
        muzzle: { len: 1.08, w0: 0.36, w1: 0.24, u0: -0.34, u1: -0.36, wide: 0.11, color: '#fff3e6', gape: 44 },
        nose: { w: 0.12, h: 0.12, color: '#ef8f94', rim: '#ffd9d4' }, whiskers: 1, teeth: 0, lip: { w: 3.2 },
        eyes: { lon: 31, lat: 0, w: 25, h: 29, c: ['#0f5a52', '#35b48e', '#c9f59a'], iris: 1.22, pupil: 0.60, slit: 0.72 },
        patches: [{ color: 'cream', pts: [[0, 40], [-10, 8], [-26, -24], [-60, -40], [-80, -84], [80, -84], [60, -40], [26, -24], [10, 8]] }],
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
