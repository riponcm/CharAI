/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The Cowardly Lion of the book: upright, great golden mane, worried brows, dark green waistcoat, red bow, tufted tail.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'cowardlylion', look: 'v2',
    body: { height: 1.86, weight: 0.5, belly: 0.35, muscle: 0.4, hunch: 0.2 },
    motion: { weight: 0.7, energy: 0.5, age: 'adult' },
    skin: '#e3ac54',
    face: { eyes: { color: 'brown' }, smile: 0.5, beast: { size: 1.12, palette: { coat: '#e3ac54', cream: '#fff0d0', mark: '#7a4420', inner: '#f3c6a0' }, skull: [[0, 0, 0, 0.98], [0.12, -0.32, -0.32, 0.62], [0.12, -0.32, 0.32, 0.62]], ears: { type: 'round', lon: 62, lat: 46, len: 0.42, w: 0.3, dir: [-0.12, 0.8, 0.56], fur: '#fff2de', over: true }, ruff: [{ f: -0.34, r: 1.75, u: -0.16, n: 21, spike: 0.13, long: 0.3, seed: 1, color: '#a8581f' }, { f: -0.18, r: 1.52, u: -0.08, n: 19, spike: 0.13, long: 0.24, seed: 5, color: '#c4742a' }, { f: -0.04, r: 1.3, u: 0, n: 17, spike: 0.11, long: 0.2, seed: 3, color: '#dc9438' }], muzzle: { len: 1.2, w0: 0.52, w1: 0.38, u0: -0.3, u1: -0.36, wide: 0.13, color: '#fff3dc', gape: 30, bridge: '#e3ac54', chin: 1 }, nose: { w: 0.24, h: 0.18, color: '#8a4438', rim: '#e8a48c' }, eyes: { lon: 31, lat: 8, w: 23, h: 27, c: ['#3a1c10', '#8a4a20', '#e0a860'], iris: 1.15, pupil: 0.55, brow: { up: 27, tilt: 1, w: 11, color: '#8f4a20' } } } },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#e3ac54', sleeves: 0, length: 0.02 },
      vest: { color: '#2f6b48', buttons: '#f2c14e' },
      legs: { color: '#e3ac54', length: 1.86, waist: true },
      bowtie: '#c8433a',
      tail: { type: 'cat', color: '#e3ac54', tip: '#a8581f' },
    },
    shoes: 'bare',
  };
});
