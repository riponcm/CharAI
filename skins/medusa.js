/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Medusa with a head of friendly little snakes, sage skin, slit golden eyes, a dark green toga dress and gold bracers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'medusa', look: 'v2',
    body: { height: 1.76, weight: 0.15, bust: 0.35, neck: 1.1 },
    motion: { weight: 0.3, energy: 0.4, age: 'adult' },
    skin: '#a9c995',
    face: {
      eyes: { color: 'amber', w: 0.225, h: 0.25, slit: 0.35 },
      nose: 0, jaw: 0.47, chin: 1.03, cheek: 0.87, smile: 0.45,
      lashes: true, lips: '#7a3466', earrings: '#f4bc2c', blush: 0,
      brow: { t: 7, c: '#2c5a34' },
    },
    hair: { style: 'snakes', color: '#4fae4a', tie: '#f4bc2c' },
    wear: {
      top: { color: '#2f7a56', sleeves: 0, length: 1.75, flare: 1.4, collar: 'none', trim: '#f4bc2c', hem: '#f4bc2c' },
      toga: '#1c5240',
      belt: '#f4bc2c',
      armor: { color: '#f4bc2c', trim: '#8a5a12', style: 'gold', parts: ['bracers'] },
      legs: { color: '#2f7a56', length: 0.4 },
    },
    shoes: { style: 'sandal', color: '#d99a1e' },
  };
});
