/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The friendly tea seller: checked scarf, rolled sleeves and a steel kettle always in his hand.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'chaiwala', look: 'v2',
    body: { height: 1.70, weight: 0.16 },
    motion: { weight: 0.35, energy: 0.8, age: 'adult' },
    skin: '#a86c44',
    face: { eyes: { color: 'brown', w: 0.205, h: 0.25 }, nose: 18, jaw: 0.54, smile: 0.9, brow: { t: 9, c: '#1e1620', tilt: 0.2 }, moustache: true, beard: 'stubble', beardColor: '#1e1620' },
    hair: { style: 'quiff', color: '#1e1620' },
    wear: {
      top: { color: '#5fb3c4', sleeves: 1.3, length: 0.85, flare: 0.3, buttons: 2, cuff: true, collar: 'round' },
      legs: { color: '#efe6d2', length: 1.85, wide: 0.8 },
      scarf: { color: '#d8402f', length: 1.5, stripe: '#fbf4e0' },
      hold: { type: 'kettle', color: '#b9c4d0', gem: '#8f9db0' },
    },
    shoes: { style: 'chappal', color: '#6b3b2c' },
  };
});
