/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A scarred demon hunter with long black hair, a dark coat with an ember hem, a bandolier and a katana.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'demonhunter', look: 'v2',
    body: { height: 1.75, weight: 0.1, shoulders: 1.1, muscle: 0.4, legs: 1.06 },
    motion: { weight: 0.45, energy: 0.4, age: 'adult' },
    skin: '#e8bd9c',
    face: { eyes: { color: 'amber', w: 0.2, h: 0.215 }, nose: { bridge: true }, jaw: 0.6, chin: 1.04, cheek: 0.86, scar: true, smile: -0.3, blush: 0, brow: { t: 12, c: '#17141f' } },
    hair: { style: 'long', color: '#231f30', length: 2.6, fringe: 'side' },
    wear: {
      top: { color: '#d9d2c4', sleeves: 1.8 },
      legs: { color: '#544c5e', length: 1.85 },
      robe: { color: '#2e2b44', trim: '#e4572e', open: true, length: 0.85 },
      bandolier: '#a4683a', belt: '#e4572e',
      hold: { type: 'katana', color: '#e4572e', gem: '#f2b63c', blade: '#dfe8f2' },
    },
    shoes: { style: 'tall', color: '#4a2c2a', cuff: '#e4572e' },
  };
});
