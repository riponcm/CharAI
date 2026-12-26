/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/babydragon.js - a round lilac dragon chick with huge eyes and wings far too small for it, still wearing a piece of its egg.
// The motion is src/quad.js and src/drake.js (wings); the look is `v2`, drawn by src-human/8-beast.js and 9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const K = g.CharDrake; if (!K || !g.CharQuad) return;
  (g.CharPuppets = g.CharPuppets || {}).babydragon = K.make({
    name: 'babydragon', seed: 22, voice: 'chirp', wings: { height: 60, beat: 5.5, flySpeed: 7, flutter: 1 },
    body: { settle: 1, length: 50, chest: 48, leg: 24, head: 40, neck: 12, neckAngle: 58, headAngle: -2, neckThick: 1.2, tail: 56, tailCarry: -4, tailCurve: 12, tuck: 0.0, thick: 1.55, paw: 1, mass: 8, gallop: false, trotAt: 4.6, ramp: 0.35 },
    look: 'v2',
    v2: {
      palette: { coat: '#a98be8', cream: '#ffe6c2', mark: '#7a5cc4', spike: '#ff9ab0', wing: '#ffb0b4', horn: '#ffe2b0', claw: '#fff4dc', inner: '#ffb0b4' }, tint: { shade: '#6f58bc', shade2: '#8f74d4', rim: '#f6e2ff' }, shadeOver: '#b3a0dc', shadeOver2: '#d8cbee',
      R: 0.46, paw: 0.125, toe: 0.86, claw: 0.7, line: 0.86, neck1: 0.66, fat: 1.16, width: 1.05, legs: 1.0, under: { w: 0.56 }, bib: { w: 0.66, round: 1 }, plates: { n: 5, neck: 2 },
      tail: { r: [0.30, 0.24, 0.18, 0.13, 0.09, 0.05], spade: 0.24, spadeC: '#ff9ab0' }, spikes: { color: '#ff9ab0', h: 0.17, body: 3, neck: 1, tail: 4 }, wings: { size: 0.50, at: 0.70, arm: 0.70 },
      head: {
        yaw: 32, seat: [0.24, 0.42], skull: [[0, 0, 0, 0.95], [0.10, -0.26, -0.40, 0.68], [0.10, -0.26, 0.40, 0.68]],
        ears: { type: 'fin', lon: 84, lat: 14, len: 0.60, w: 0.36, dir: [-0.40, 0.40, 0.80], face: [0.8, 0.1, 0.5], color: '#ff9ab0', inner: '#ffd0cc' },
        muzzle: { long: 1, len: 1.26, w0: 0.50, w1: 0.38, u0: -0.30, u1: -0.32, wide: 0.16, gape: 32, short: 0.5 }, chin: true, nose: { type: 'hoof' }, smile: 2, mouth: { u: -0.52, w: 0.46, f: 1.24, up: 0.17, open: 0.30, line: 5.2 },
        horns: { type: 'nub', lon: 52, lat: 44, size: 1.0 }, topping: { type: 'shell', size: 0.92 },
        eyes: { lon: 32, lat: 4, w: 26, h: 31, c: ['#173a6a', '#2f9ac0', '#b4ffe0'], iris: 1.22, pupil: 0.58 },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
