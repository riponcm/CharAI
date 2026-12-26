/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The monkey king, a cheeky golden-furred hero in gold armour with a red sash, a circlet and a gold-ended staff.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'monkeyking', look: 'v2',
    body: { height: 1.62, weight: 0.15, head: 1.08, arms: 1.1, legs: 0.95, muscle: 0.4 },
    motion: { weight: 0.3, energy: 0.9, age: 'adult' },
    skin: '#b9722a',
    face: {
      smile: 0.8,
      beast: {
        size: 1.12,
        palette: { coat: '#b9722a', cream: '#f8d9a8', inner: '#f0ac8c', mark: '#4a2418' },
        skull: [[0, 0, 0, 1], [0.12, -0.3, 0.3, 0.68], [0.12, -0.3, -0.3, 0.68]],
        ears: { type: 'round', lon: 92, lat: 8, out: 1.0, len: 0.55, w: 0.42, inner: '#f0ac8c' },
        muzzle: { len: 1.18, w0: 0.52, w1: 0.38, u0: -0.4, u1: -0.42, wide: 0.2, color: '#f8d9a8', pads: 0 },
        nose: { w: 0.16, h: 0.09, color: '#6a3420' },
        eyes: { c: ['#3a1c08', '#9a4a10', '#f2b038'], lon: 27, lat: 8, w: 22, h: 24, brow: { up: 24, tilt: -6, w: 10, color: '#4a2418' } },
        patches: [
          { color: 'cream', pts: [[0, 24, 0.95], [22, 40, 1], [52, 24, 1], [48, -8, 1], [56, -40, 1], [0, -68, 1], [-56, -40, 1], [-48, -8, 1], [-52, 24, 1], [-22, 40, 1]] },
        ],
        ruff: { r: 1.04, f: -0.22, u: -0.04, n: 17, spike: 0.24, color: '#d99434' },
      },
    },
    hair: { style: 'bald' },
    hat: { type: 'circlet', color: '#f4bc2c', gem: '#d8332c' },
    wear: {
      top: { color: '#c22f27', sleeves: 1.8, length: 0.4, collar: 'none', trim: '#f4bc2c', cuff: '#f4bc2c' },
      armor: { color: '#f0b42a', trim: '#8a4a12', style: 'gold', parts: ['chest', 'shoulders', 'bracers', 'belt', 'tassets'] },
      sash: '#d8332c',
      legs: { color: '#8e2420', length: 1.8, wide: 0.9 },
      tail: { type: 'monkey', color: '#b9722a' },
      hold: { type: 'staff', color: '#b52a22', gem: '#f4bc2c' },
    },
    shoes: { style: 'tall', color: '#2a1c22', cuff: '#f4bc2c' },
  };
});
