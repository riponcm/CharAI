/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'mia', look: 'v2',
    body: { height: 1.2, weight: 0.15, head: 1.0 },
    motion: { weight: 0.15, energy: 0.8, age: 'adult' },
    skin: '#f5c39d',
    face: { eyes: { color: 'amber', w: 0.235, h: 0.285 }, cheekLines: true, mouth: 1 },
    hair: { style: 'bob', color: '#2b3157', cowlick: true },
    wear: {
      legs: { color: '#4a5683', length: 1.8 },
      top: { color: '#e9a62c', sleeves: 1.72, length: 0.55, loose: 1, flare: 0.8, buttons: 3, pockets: true, collar: 'flat', cuff: '#f6c25a' },
    },
    shoes: { style: 'boot', color: '#cf4348', sole: '#5a3050', cuff: '#f4e6cc' },
  }
;
});
