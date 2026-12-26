/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A cool secret agent with a sleek bob, sunglasses, black suit, white shirt, ember tie and pendant.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'secretagent', look: 'v2',
    body: { height: 1.78, weight: 0.12, bust: 0.3, legs: 1.08, shoulders: 1.03 },
    motion: { weight: 0.35, energy: 0.45, age: 'adult' },
    skin: '#eec0a0',
    face: {
      eyes: { color: 'grey', w: 0.2, h: 0.23 }, nose: { bridge: true }, jaw: 0.5, smile: 0.35, lashes: true,
      lips: '#c23b45', sunglasses: '#171a26', earrings: '#f26a3c', brow: { t: 7, c: '#2a1c20' },
    },
    hair: { style: 'bob', color: '#8c2f26', fringe: 'side' },
    wear: {
      top: { color: '#2c2e3e', sleeves: 1.8, length: 0.5, lapel: true, under: '#f8f6f0', buttons: 2, collar: 'none', trim: '#5a5e78', cuff: '#f8f6f0' },
      legs: { color: '#2c2e3e', length: 1.85, wide: 0.15 },
      tie: '#f26a3c', pendant: { color: '#f2bc3c', shape: 'diamond' },
    },
    shoes: { style: 'shoe', color: '#14151f', sole: '#f26a3c' },
  };
});
