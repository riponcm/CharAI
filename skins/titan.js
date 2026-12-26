/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/titan.js - Titan, a huge broad giant: fair flat-top, square jaw, red number 7 vest, black shorts, long white socks.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'titan', look: 'v2',
    body: { height: 2.12, weight: 0.55, belly: 0, muscle: 1, shoulders: 1.15, arms: 1.1, hands: 1.14, feet: 1.14, head: 0.9, neck: 0.87 },
    motion: { weight: 0.95, energy: 0.6, age: 'adult' },
    skin: '#e6a77c',
    face: {
      eyes: { color: 'blue', w: 0.17, h: 0.205 },
      nose: 17, jaw: 0.70, chin: 1.08, cheek: 0.97, smile: 0.3,
      brow: { t: 13, c: '#8a5a20' },
      beard: 'stubble', beardColor: '#a8763a',
    },
    hair: { style: 'buzz', color: '#b9822f' },
    hat: { type: 'headband', color: '#fbfaf6' },
    wear: {
      top: { color: '#d62f2a', sleeves: 0, length: 0.15, collar: 'round', trim: '#fbfaf6', number: '7' },
      legs: { color: '#1d1c24', length: 0.8, wide: 0.7 },
      socks: { color: '#fbfaf6', length: 0.9 },
    },
    shoes: { style: 'sneaker', color: '#d62f2a', sole: '#fbfaf6' },
  };
});
