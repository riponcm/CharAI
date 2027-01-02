/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A worn-out office worker with bags under his eyes, stubble, messy hair, a loose tie, a lanyard and a huge coffee.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'tiredworker', look: 'v2',
    body: { height: 1.74, weight: 0.12, hunch: 0.25 },
    motion: { weight: 0.8, energy: 0.08, age: 'adult' },
    skin: '#dfae90',
    face: {
      eyes: { color: 'grey', w: 0.2, h: 0.2 },
      nose: 18, jaw: 0.54, chin: 1.04, cheek: 0.86, smile: -0.35,
      bags: true, beard: 'stubble', beardColor: '#4a3228', blush: 0,
      brow: { t: 8, c: '#4a3228' },
    },
    hair: { style: 'short', color: '#5a3a28', cowlick: true },
    wear: {
      top: { color: '#dbe8f4', sleeves: 1.35, length: 0.3, loose: 0.3, collar: 'flat', cuff: true, buttons: 3 },
      tie: '#8a2f4a',
      lanyard: '#2a8ab8',
      belt: '#3a2a26',
      legs: { color: '#5a5668', length: 1.9, wide: 0.9 },
      hold: { type: 'coffee', color: '#e0662c', gem: '#fbf4e6' },
    },
    shoes: { style: 'shoe', color: '#4a3026' },
  };
});
