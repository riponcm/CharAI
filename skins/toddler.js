/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/toddler.js - a child of about three: fair curls, ochre jumper, teal trousers, little red boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'toddler', look: 'v2',
    body: { height: 0.95, weight: 0.15, belly: 0, head: 1.02, legs: 1.12 },
    motion: { weight: 0.45, energy: 0.7, age: 'child' },
    skin: '#eab08c',
    face: {
      eyes: { color: 'green', w: 0.225, h: 0.265 },
      nose: 15, jaw: 0.66, chin: 0.95, cheek: 1.03, smile: -0.15, freckles: true,
      brow: { t: 10, c: '#a8782f' },
    },
    hair: { style: 'short', color: '#eccb7c', fringe: 'side', cowlick: true },
    wear: {
      top: { color: '#c67c1e', sleeves: 1.8, length: 0.18, loose: 0, collar: 'round', trim: '#cf3f32' },
      legs: { color: '#24565c', length: 1.85, wide: 0.35 },
    },
    shoes: { style: 'boot', color: '#cf3f32', sole: '#5e241f' },
  };
});
