/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A cool young hacker with a magenta sidecut, a neon visor and a black jacket with glowing trim.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'cyberhacker', look: 'v2',
    body: { height: 1.66, weight: 0.08 },
    motion: { weight: 0.3, energy: 0.75, age: 'adult' },
    skin: '#e6b48f',
    face: { eyes: { color: 'violet' }, nose: 12, jaw: 0.5, smile: 0.35, mask: { type: 'visorband', color: '#3ff0e0' }, brow: { t: 8, c: '#7a1c56' }, earrings: '#3ff0e0', lips: '#8e3a72' },
    hair: { style: 'sidecut', color: '#e82f9a', fringe: 'side' },
    wear: {
      top: { color: '#262838', sleeves: 1.8, length: 0.45, loose: 1.6, collar: 'none', lapel: true, under: '#e82f9a', trim: '#3ff0e0', cuff: '#3ff0e0', hem: '#3ff0e0' },
      legs: { color: '#474b66', length: 1.85, wide: 0.7, cuff: '#e82f9a' },
      highcollar: '#262838',
      gloves: '#1c1d28',
      belt: '#e82f9a',
    },
    shoes: { style: 'sneaker', color: '#eef2f6', sole: '#3ff0e0' },
  };
});
