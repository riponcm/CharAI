/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/nora.js - Nora, a practical woman of about thirty: red T-shirt, blue jeans, broad belt, boots, ponytail.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'nora', look: 'v2',
    body: { height: 1.7, weight: 0.22, muscle: 0.3, bust: 0.35 },
    motion: { weight: 0.35, energy: 0.65, age: 'adult' },
    skin: '#e3a57a',
    face: {
      eyes: { color: 'grey', w: 0.21, h: 0.25 },
      nose: { bridge: true }, jaw: 0.61, chin: 1.0, cheek: 0.9, smile: 0.4, lips: '#b05248', lashes: true,
      brow: { t: 8.5, c: '#452616' },
    },
    hair: { style: 'ponytail', color: '#6a3a22', fringe: 'side', tie: '#d9382f' },
    wear: {
      top: { color: '#d9382f', sleeves: 0.6, length: 0.28, collar: 'round', trim: '#a82822' },
      legs: { color: '#3f5f92', length: 1.85, wide: 0.25 },
      belt: '#5a3524',
    },
    shoes: { style: 'boot', color: '#7a4a2c', sole: '#3c2418', cuff: '#d9382f' },
  };
});
