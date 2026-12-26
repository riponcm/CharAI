/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A cosy young streamer with lilac hair, cat ears, headphones, an oversized cream hoodie and long striped socks.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'catstreamer', look: 'v2',
    body: { height: 1.58, weight: 0.16, head: 1.1 },
    motion: { weight: 0.15, energy: 0.6, age: 'adult' },
    skin: '#f3c4a8',
    face: {
      eyes: { color: 'violet', w: 0.24, h: 0.29 }, nose: 0, jaw: 0.5, chin: 0.92, cheek: 0.99, smile: 0.6, lashes: true, blush: 1,
      brow: { t: 6, c: '#7a5aa8' }, ears: 'cat', earColor: '#6236b0',
    },
    hair: { style: 'long', color: '#b794e6', length: 1.4 },
    hat: { type: 'headphones', color: '#4a3f6e', band: '#5ee0c8' },
    wear: {
      top: { color: '#fbefd8', sleeves: 1.92, length: 0.42, loose: 1.4, collar: 'hood', trim: '#e6d2ae', emblem: { type: 'paw', color: '#b794e6' } },
      legs: { color: '#4a3f6e', length: 0.75, wide: 0.7 },
      socks: { color: '#b794e6', length: 0.9 },
    },
    shoes: { style: 'sneaker', color: '#5ee0c8', sole: '#fbefd8' },
  };
});
