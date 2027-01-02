/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/dragon.js - a big teal dragon: amber wings, golden horns, a ridge of plates down its back and a spade on its tail.
// The motion is src/quad.js and src/drake.js (wings); the look is `v2`, drawn by src-human/8-beast.js and 9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const K = g.CharDrake; if (!K || !g.CharQuad) return;
  (g.CharPuppets = g.CharPuppets || {}).dragon = K.make({
    name: 'dragon', seed: 21, voice: 'roar', wag: false, wings: { height: 190, beat: 1.7, flySpeed: 7 },
    body: { settle: 1, length: 158, chest: 84, leg: 74, head: 70, neck: 88, neckBend: 24, neckAngle: 56, headAngle: -8, neckThick: 1.15, tail: 190, tailCarry: -34, tailCurve: 14, tailLie: [2, 2, 2, 4, 8], tuck: 0.12, thick: 1.45, paw: 1, mass: 420, gallop: 'rotary', trotAt: 3.8, gallopAt: 8 },
    look: 'v2',
    v2: {
      palette: { coat: '#2f9c98', cream: '#ffe2a0', mark: '#1f6a78', spike: '#f5953c', wing: '#f7a63f', horn: '#ffe0a0', claw: '#fff0cc', inner: '#f7a63f' }, tint: { shade: '#235a80', shade2: '#2a7a90', rim: '#b8f2c4' }, tintFar: { shade: '#1d4a70' }, shadeOver: '#9aa6d6', shadeOver2: '#c6d0e8',
      R: 0.225, paw: 0.088, claw: 1.3, toe: 1.02, ankle: 0.96, neck0: 1.1, neck1: 0.74, legs: 1.0, width: 1.08, under: { w: 0.54, up: 0.08 }, bib: { w: 0.62, round: 1 }, plates: { n: 7, neck: 5 },
      tail: { r: [0.36, 0.27, 0.20, 0.145, 0.10, 0.055], spade: 0.30, spadeC: '#f5953c' }, spikes: { color: '#f5953c', h: 0.24, body: 5, neck: 4, tail: 6 }, wings: { size: 1.12, bone: '#2f9c98' },
      head: {
        yaw: 42, seat: [0.36, 0.20], skull: [[0, 0, 0, 0.94], [0.22, -0.26, -0.28, 0.70], [0.22, -0.26, 0.28, 0.70]],
        ears: { type: 'fin', lon: 82, lat: 20, len: 0.86, w: 0.46, dir: [-0.62, 0.36, 0.62], face: [0.7, 0.1, 0.7], color: '#f5953c', inner: '#ffc873' },
        horns: { type: 'sweep', lon: 40, lat: 58, size: 0.96 },
        muzzle: { long: 1, len: 1.98, w0: 0.62, w1: 0.45, u0: -0.28, u1: -0.40, wide: 0.13, gape: 26, short: 0.5 }, chin: true, grin: { n: 6, size: 0.8 },
        nose: { type: 'hoof' }, lip: { w: 5 }, smile: 1.6,
        eyes: { lon: 40, lat: 12, w: 22, h: 25, c: ['#b0541a', '#f5b62c', '#fff39a'], iris: 1.08, pupil: 0.50, slit: 0.62, brow: { up: 21, tilt: 0.7, w: 11, color: '#1f6a78' } },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
