/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A lanky rock star with a huge hot-pink mohawk, star face paint, black leather jacket, ripped jeans and a guitar.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'rockstar', look: 'v2',
    body: { height: 1.78, weight: 0.05, legs: 1.08 },
    motion: { weight: 0.45, energy: 0.9, age: 'adult' },
    skin: '#eab594',
    face: {
      eyes: { color: 'violet', w: 0.205, h: 0.245 },
      nose: 12, jaw: 0.5, chin: 1.04, cheek: 0.84, smile: 0.55,
      paint: { type: 'star', color: '#1c1830' }, earrings: '#d9dde6',
      brow: { t: 9, c: '#2a1a30' },
    },
    hair: { style: 'mohawk', color: '#f0309a' },
    wear: {
      top: { color: '#2a2634', sleeves: 1.8, length: 0.2, collar: 'flat', lapel: true, under: '#f4efe4', trim: '#cfd4de', cuff: '#cfd4de' },
      belt: '#cfd4de',
      legs: { color: '#4a78c0', length: 1.85, wide: 0.1, cuff: '#8fb4e8' },
      hold: { type: 'guitar', color: '#e5302c', gem: '#f8f0dc' },
    },
    shoes: { style: 'boot', color: '#1d1a24', sole: '#f0309a' },
  };
});
