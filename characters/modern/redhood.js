/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Little Red Hood, a curly-haired girl in a bright red hooded cape, a cream dress and a lantern for the dark woods.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'redhood', look: 'v2',
    body: { height: 1.38, weight: 0.2 },
    motion: { weight: 0.2, energy: 0.7, age: 'child' },
    skin: '#e8b08a',
    face: {
      eyes: { color: 'brown', w: 0.24, h: 0.29 },
      nose: 12, jaw: 0.52, chin: 0.92, cheek: 1.0, smile: 0.5,
      blush: 1, freckles: true, lashes: true,
      brow: { t: 6, c: '#5a2e18' },
    },
    hair: { style: 'braid', color: '#8a4a20', fringe: 'full', length: 1.5, tie: '#f6b23c' },
    hat: { type: 'hood', color: '#dd2c2a', trim: '#f6b23c', point: 0.45 },
    wear: {
      cape: { color: '#dd2c2a', length: 0.9 },
      top: { color: '#f8ecd2', sleeves: 1.8, length: 1.1, flare: 2, collar: 'flat', trim: '#dd2c2a', hem: '#dd2c2a' },
      belt: '#7a4526',
      legs: { color: '#f8ecd2', length: 0.4 },
      socks: { color: '#fbf6ea', length: 0.7 },
      hold: { type: 'lantern', color: '#4a3a34', gem: '#ffd45a' },
    },
    shoes: { style: 'boot', color: '#6b3a24' },
  };
});
