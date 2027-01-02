/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Anubis, the tall jackal-headed guardian in black and gold, with a blue striped nemes, white kilt and crook.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'anubis', look: 'v2',
    body: { height: 1.9, weight: 0.12, muscle: 0.6, shoulders: 1.12, neck: 1.1 },
    motion: { weight: 0.6, energy: 0.25, age: 'adult' },
    skin: '#3b3550',
    face: {
      beast: {
        size: 1.08, yaw: 48,
        palette: { coat: '#3b3550', cream: '#564d70', inner: '#f0b42a', mark: '#f0b42a' },
        ears: { type: 'prick', lon: 46, lat: 56, len: 1.7, w: 0.42, inner: '#f0b42a' },
        muzzle: { len: 2.05, w0: 0.45, w1: 0.2, u0: -0.28, u1: -0.3, color: '#5a5078', pads: 0 },
        nose: { w: 0.17, h: 0.13, color: '#15111f' },
        eyes: { c: ['#5a3200', '#d98a0c', '#ffe066'], lon: 33, lat: 9, w: 21, h: 20, liner: '#f0b42a', brow: { up: 23, tilt: -6, w: 8, color: '#f0b42a' } },
      },
    },
    hair: { style: 'bald' },
    hat: { type: 'circlet', color: '#f0b42a', gem: '#2aa9b0' },
    wear: {
      top: { color: '#3b3550', sleeves: 0, length: 0.1, collar: 'none' },
      necklace: '#f0b42a',
      pendant: { color: '#2aa9b0', shape: 'ankh' },
      armor: { color: '#f0b42a', trim: '#2456b0', style: 'gold', parts: ['chest', 'bracers', 'belt'] },
      legs: { type: 'skirt', color: '#f8f2e2', length: 0.95 },
      sash: '#2456b0',
      hold: { type: 'crook', color: '#f0b42a', gem: '#2456b0' },
    },
    shoes: { style: 'sandal', color: '#f0b42a' },
  };
});
