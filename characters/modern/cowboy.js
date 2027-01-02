/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A lanky, easy-going cowboy with a tan hat, red bandana, blue shirt, leather vest and a star badge.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'cowboy', look: 'v2',
    body: { height: 1.8, weight: 0.04, legs: 1.1, arms: 1.04, neck: 1.1 },
    motion: { weight: 0.55, energy: 0.3, age: 'adult' },
    skin: '#cf9268',
    face: {
      eyes: { color: 'blue', w: 0.185, h: 0.22 }, nose: 22, jaw: 0.6, chin: 1.08, cheek: 0.85, smile: 0.4,
      brow: { t: 10, c: '#5a371c' }, beard: 'stubble', beardColor: '#5a371c', cheekLines: true,
    },
    hair: { style: 'short', color: '#7a4a22', fringe: 'side' },
    hat: { type: 'cowboy', color: '#c99552', band: '#6a3a22' },
    wear: {
      top: { color: '#3f7fc4', sleeves: 1.8, collar: 'flat', buttons: 3, trim: '#dceafa' },
      vest: '#7a4426',
      legs: { color: '#3d4f74', length: 1.85, wide: 0.25 },
      belt: '#5a3018', scarf: { color: '#d8362f', length: 0.6 }, pendant: { color: '#ffd23f', shape: 'star' },
    },
    shoes: { style: 'cowboy', color: '#8a4a22', sole: '#3a1f10' },
  };
});
