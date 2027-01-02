/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/lion.js - a lion with a great two-tone mane, amber eyes and a tufted tail.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).lion = Q.make({
    name: 'lion', seed: 6, voice: 'roar',
    body: { length: 142, chest: 62, leg: 66, head: 50, neck: 34, tail: 100, ear: 'none', tuck: 0.3, thick: 1.32, paw: 1, mass: 190,
      tailWidth: [0.18, 0.12], tailCarry: -14, tailCurve: 5, neckAngle: 34, headAngle: -4, gallop: 'rotary', trotAt: 4.2, gallopAt: 9.5, hunter: true },
    look: 'v2',
    v2: {
      palette: { coat: '#e3a852', cream: '#fbe8c6', mark: '#5b2a22', mane: '#a8512a', inner: '#f3c6a0', claw: '#fff4dc', brush: '#7c3520' },
      tint: { shade: '#a8603f', rim: '#ffe6a8' }, R: 0.225, paw: 0.090, claw: 1, neck1: 0.72, under: { w: 0.34 },
      tail: { r: [0.10, 0.082, 0.072, 0.068, 0.066, 0.06], brush: 0.40 },
      maneRings: [{ u: 0.40, r: 1.52, n: 13, long: 0.30, spike: 0.30, color: '#7c3520' }, { u: 0.62, r: 1.46, n: 13, long: 0.24, spike: 0.28, seed: 2, color: '#a8512a' }],
      head: {
        yaw: 34, seat: [0.26, 0.10], skull: [[0, 0, 0, 0.98], [0.12, -0.32, -0.32, 0.62], [0.12, -0.32, 0.32, 0.62]],
        ears: { type: 'round', lon: 66, lat: 44, len: 0.46, w: 0.30, dir: [-0.12, 0.80, 0.56], fur: '#fff2de' },
        ruff: [{ f: -0.30, r: 1.40, u: 0.0, n: 13, spike: 0.24, long: 0.10, seed: 1, color: '#a8512a' }, { f: 0.0, r: 1.16, u: 0.0, n: 12, spike: 0.26, long: 0.16, seed: 3, color: '#c9702f' }],
        tuft: { n: 4, len: 0.30, w: 0.95, color: '#c9702f' },
        muzzle: { len: 1.30, w0: 0.50, w1: 0.37, u0: -0.30, u1: -0.36, wide: 0.13, color: '#fff3dc', gape: 38, bridge: '#e3a852', chin: 1 },
        nose: { w: 0.24, h: 0.21, color: '#8a4438', rim: '#e8a48c' }, freckles: '#8a5a48', whiskers: 1, teeth: 1,
        eyes: { lon: 30, lat: 6, w: 20, h: 21, c: ['#7a3a14', '#d98a28', '#ffe07a'], iris: 1.05, pupil: 0.46, mark: '#fbe8c6', liner: 'mark', brow: { up: 20, tilt: 0.6, w: 9, color: '#7c3520' } },
        patches: [{ color: 'cream', pts: [[-40, -24], [-64, -16], [-100, -30], [-100, -80], [100, -80], [100, -30], [64, -16], [40, -24], [18, -40], [-18, -40]] }],
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
