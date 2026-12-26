/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/dog.js - a scruffy little terrier in the new look: one flop ear, one folded ear, a red spotted neckerchief.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
//   puppet Rex = dog at 300      0.0 Rex: trot(to=900)     +0 Rex: sit(wag=1)     Rex: bark(times=2)
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  const dog = Q.make({
    name: 'dog', seed: 3, voice: 'bark', pant: true,
    body: { length: 88, chest: 46, leg: 56, head: 42, neck: 40, tail: 50, ear: 'drop', tuck: 0.5, thick: 1.12, paw: 1,
      tailWidth: [0.26, 0.1], tailCarry: 34, tailCurve: 10, neckAngle: 56, headAngle: -4, gallop: true, trotAt: 4.6, gallopAt: 11, sitChord: 0.93 },
    look: 'v2',
    v2: {
      palette: { coat: '#d99a5b', cream: '#f8e8cf', dark: '#7a4639', mark: '#7a4639', inner: '#c98a7a' },
      tint: { shade: '#96594e' }, R: 0.27, paw: 0.074,
      socks: { front: 0.30, hind: 0.26 }, under: { w: 0.30 }, bib: { w: 0.62 },
      tail: { r: [0.13, 0.13, 0.13, 0.12, 0.10, 0.05], fluff: 0.20, tip: '#f8e8cf' },
      scarf: { color: '#d8433f', at: 0.52 },
      head: {
        yaw: 34, seat: [0.16, 0.30], skull: [[0, 0, 0, 0.96], [0.12, -0.34, -0.34, 0.60], [0.12, -0.34, 0.34, 0.60]],
        ears: { near: { type: 'flop', lon: 80, lat: 50, len: 0.98, w: 0.36, dir: [-0.12, -0.92, 0.34], face: [0.55, 0.15, 0.85], color: '#7a4639' },
          far: { type: 'prick', lon: 52, lat: 52, len: 0.74, w: 0.36, dir: [-0.05, 0.86, 0.40], color: '#7a4639', fold: 0.58, shut: 1 } },
        muzzle: { len: 1.42, w0: 0.50, w1: 0.33, u0: -0.30, u1: -0.30, wide: 0.12, color: '#fff4e2', gape: 44 },
        nose: { w: 0.22, h: 0.20 }, freckles: '#a87868',
        eyes: { lon: 28, lat: 6, w: 21, h: 25, c: ['#1c1118', '#4a2418', '#a8602c'], iris: 1.25, pupil: 0.62, brow: { fur: '#f3cf97', up: 25 } },
        patches: [{ color: 'cream', pts: [[-9, 88], [9, 88], [12, 34], [24, 6], [60, -16], [80, -80], [-80, -80], [-62, -16], [-24, 6], [-11, 34]] }, { color: 'dark', pts: [[-12, 32], [-34, 40], [-60, 20], [-58, -14], [-30, -20], [-12, 0]] }],
        cheek: { n: 3, r: 1.0, spike: 0.2, from: 6, to: -66, color: 'cream' }, tuft: { n: 3, len: 0.24 },
      },
    },
  });
  (g.CharPuppets = g.CharPuppets || {}).dog = dog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
