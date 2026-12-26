/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/shiba.js - a proud little shiba with cream cheeks, a tail curled over the back and a green bandana.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).shiba = Q.make({
    name: 'shiba', seed: 16, voice: 'bark', pant: true,
    body: { settle: 1, length: 76, chest: 44, leg: 48, head: 42, neck: 28, tail: 66, tailCarry: 112, tailCurve: 58, tailSit: [100, 48, 50, 52, 54], tailLie: [92, 48, 50, 52, 54], tuck: 0.4, thick: 1.16, mass: 10, neckAngle: 60, headAngle: -2, neckThick: 1.15, gallop: true, trotAt: 4.6, gallopAt: 11, sitChord: 0.92 }, tailRun: -10,
    look: 'v2',
    v2: {
      palette: { coat: '#eb9a4a', cream: '#fff4e2', mark: '#8a4a34', inner: '#f8cdb4' }, tint: { shade: '#b0584a', rim: '#ffe3a4' },
      R: 0.305, paw: 0.078, neck1: 0.76, socks: { front: 0.30, hind: 0.24 }, under: { w: 0.36 }, bib: { w: 0.80 },
      tail: { r: [0.15, 0.20, 0.23, 0.23, 0.19, 0.10], under: '#fff4e2' }, scarf: { color: '#2f9a78', at: 0.50, dots: '#d9f3d8' },
      head: {
        yaw: 30, seat: [0.18, 0.22], skull: [[0, 0, 0, 0.95], [0.10, -0.30, -0.40, 0.64], [0.10, -0.30, 0.40, 0.64]],
        ears: { type: 'prick', lon: 54, lat: 56, len: 0.62, w: 0.36, dir: [0.02, 0.92, 0.34], out: 0.86, fur: '#fff4e2' },
        cheek: { n: 3, r: 1.06, spike: 0.16, from: -2, to: -64, color: 'cream' },
        muzzle: { len: 1.26, w0: 0.42, w1: 0.26, u0: -0.32, u1: -0.33, wide: 0.12, color: '#fff9ee', gape: 42 }, nose: { w: 0.18, h: 0.15 }, smile: 1,
        patches: [{ color: 'cream', pts: [[-14, -2], [-32, -13], [-52, -9], [-76, 6], [-100, -6], [-100, -84], [100, -84], [100, -6], [76, 6], [52, -9], [32, -13], [14, -2], [0, -20]] }, { color: '#fff4e2', pts: [[-17, 29], [-25, 38], [-37, 34], [-28, 26]] }, { color: '#fff4e2', pts: [[17, 29], [25, 38], [37, 34], [28, 26]] }],
        eyes: { lon: 30, lat: 5, w: 18, h: 21, c: ['#1c1014', '#3f1e18', '#a05a30'], iris: 1.25, pupil: 0.62 },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
