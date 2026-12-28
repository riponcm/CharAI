/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The Headless Horseman: no head, high collar and mist, plum frock coat, cape, tall boots, glowing pumpkin.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'headlesshorseman', look: 'v2',
    body: { height: 1.86, weight: 0.24, muscle: 0.3, shoulders: 1.12 },
    motion: { weight: 0.7, energy: 0.5, age: 'adult' },
    skin: '#8f86a8',
    face: { kind: 'none', collar: '#3a2440', lining: '#a44ab0', mist: '#b9a6ec', embers: '#ffb347', clasp: '#f0b42a' },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#d8cfe0', sleeves: 1.8 },
      tailcoat: { color: '#66305e', under: '#2e2438', cuffs: '#2e2438', buttons: '#f0b42a', length: 1.15, frock: true },
      cape: { color: '#2c2138', length: 1.15 },
      legs: { color: '#3a3248', length: 1.6 },
      gloves: '#2e2438',
      hold: { type: 'pumpkin', color: '#f0802a', gem: '#ffd95a', hand: 'near' },
    },
    shoes: { style: 'tall', color: '#1c1620' },
  };
});
