/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/fox.js - a small red fox: black socks, a great white-tipped brush and green-gold eyes.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).fox = Q.make({
    name: 'fox', seed: 13, voice: 'bark',
    body: { settle: 1, length: 86, chest: 36, leg: 48, head: 36, neck: 26, tail: 84, tailCarry: 4, tailCurve: 7, neckAngle: 50, headAngle: -4, mass: 7, gallop: 'rotary', hunter: true, tuck: 0.45 },
    look: 'v2',
    v2: {
      palette: { coat: '#ea6f2d', cream: '#fff2e0', mark: '#43233a', inner: '#f6c4ae' }, tint: { shade: '#a83c44', rim: '#ffd48a' },
      R: 0.31, paw: 0.072, neck1: 0.66,
      socks: { front: 0.42, hind: 0.34, color: '#43233a' }, lineC: 'rgba(150,100,130,.8)', bib: { w: 0.78 }, under: { w: 0.28 },
      tail: { r: [0.15, 0.25, 0.34, 0.36, 0.30, 0.10], tip: '#fff2e0' },
      head: {
        yaw: 34, seat: [0.20, 0.24], skull: [[0, 0, 0, 0.95], [0.10, -0.32, -0.36, 0.58], [0.10, -0.32, 0.36, 0.58]],
        ears: { type: 'prick', lon: 56, lat: 54, len: 1.02, w: 0.43, dir: [-0.08, 0.92, 0.38], out: 0.82, fur: '#fff2e0', tip: 0.36, tipC: '#43233a' },
        cheek: { n: 3, r: 1.04, spike: 0.34, from: 0, to: -44, color: 'cream' },
        muzzle: { len: 1.50, w0: 0.31, w1: 0.20, u0: -0.36, u1: -0.38, wide: 0.08, color: '#fff2e0', bridge: '#ea6f2d', gape: 36 },
        nose: { w: 0.15, h: 0.13 }, smile: 0.9, tuft: { n: 3, len: 0.18, w: 0.5 },
        patches: [{ color: 'cream', pts: [[-16, -6], [-40, -18], [-62, -10], [-100, -26], [-100, -84], [100, -84], [100, -26], [62, -10], [40, -18], [16, -6], [0, -24]] }, { color: '#fff2e0', pts: [[-20, 27], [-28, 34], [-39, 30], [-29, 23]] }, { color: '#fff2e0', pts: [[20, 27], [28, 34], [39, 30], [29, 23]] }],
        eyes: { lon: 30, lat: 6, w: 20, h: 23, c: ['#4a5a14', '#a8b02a', '#fff08a'], iris: 1.12, pupil: 0.52, slit: 0.72, liner: 'mark' },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
