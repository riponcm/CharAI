/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'zuri', look: 'v2',
    body: { height: 1.75, weight: 0.06 },
    motion: { weight: 0.25, energy: 0.6, age: 'adult' },
    skin: '#8a4f38',
    face: { eyes: { color: 'brown', w: 0.225, h: 0.265 }, nose: { bridge: true }, lips: '#b8433f', lashes: true, earrings: true, jaw: 0.52, cheek: 0.90, brow: { t: 7.5, c: '#24121c', w: 14 } },
    hair: { style: 'afro', color: '#3a2230' }, hat: { type: 'headband', color: '#f2b63c' },
    wear: {
      top: { color: '#f6ead2', sleeves: 0.62, collar: 'round' },
      legs: { color: '#1f8a86', length: 1.72, wide: 0.8, cuff: '#5fc7b4' },
      bib: { color: '#1f8a86' },
      strap: { color: '#e8623f', bag: '#c98a4b' },
    },
    shoes: { style: 'sneaker', color: '#e8623f' },
  }
;
});
