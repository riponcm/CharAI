/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/ren.js - Ren, a small quick girl of about six: black high bunch, blue dungarees, yellow scarf and boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ren', look: 'v2',
    body: { height: 1.08, weight: 0.08, head: 1.05, feet: 1.05 },
    motion: { weight: 0.1, energy: 0.95, age: 'child' },
    skin: '#c98d62',
    face: {
      eyes: { color: 'black', w: 0.25, h: 0.3 },
      nose: 12, jaw: 0.49, chin: 0.91, cheek: 0.98, smile: 0.65,
      brow: { t: 8, c: '#1d1a22' },
    },
    hair: { style: 'highpony', color: '#231c24', fringe: 'short', tie: '#f7c51e' },
    wear: {
      top: { color: '#f3ead2', sleeves: 1.35, collar: 'round', trim: '#d9cba8' },
      legs: { color: '#3566a8', length: 1.45, wide: 0.3 },
      bib: '#3566a8',
      scarf: { color: '#f7c51e', length: 1.2 },
      socks: { color: '#f3ead2', length: 0.62 },
    },
    shoes: { style: 'sneaker', color: '#f7c51e', sole: '#fbf3dc' },
  };
});
