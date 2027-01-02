/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// George Washington: white rolled and tied hair, black tricorn, navy coat with buff facings and gold buttons, buff waistcoat and breeches, tall boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'washington', look: 'v2',
    body: { height: 1.9, weight: 0.28, belly: 0.05, muscle: 0.4, shoulders: 1.1 },
    motion: { weight: 0.75, energy: 0.35, age: 'adult' },
    skin: '#efbb98',
    face: { eyes: { color: 'blue', w: 0.195, h: 0.235 }, nose: 16, jaw: 0.68, chin: 1.04, smile: 0.15, brow: { t: 10, c: '#a89c94', tilt: -0.2 } },
    hair: { style: 'queue', color: '#f3f0ec', tie: '#23233a' },
    hat: { type: 'tricorn', color: '#26243a', band: '#f2c14e', trim: '#f2c14e' },
    wear: {
      top: { color: '#fbf6ea' },
      tailcoat: { color: '#27377a', under: '#eed49a', facings: '#eed49a', cuffs: '#eed49a', buttons: '#f2c14e', length: 1.15 },
      jabot: '#fdfaf2',
      legs: { color: '#eed49a', length: 1.6, waist: true },
    },
    shoes: { style: 'tall', color: '#2a2630' },
  };
});
