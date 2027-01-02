/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A sparkling magical girl with pink twintails, a tiara, a cream and pink bow dress, tall boots and a star wand.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'magicalgirl', look: 'v2',
    body: { height: 1.55, weight: 0.12, head: 1.08, legs: 1.02 },
    motion: { weight: 0.1, energy: 0.95, age: 'child' },
    skin: '#f6c6a6',
    face: {
      eyes: { color: 'violet', w: 0.24, h: 0.3 }, nose: 0, jaw: 0.48, chin: 0.93, cheek: 0.98, smile: 0.9, lashes: true, blush: 1,
      cheekLines: true, brow: { t: 6, c: '#c2477c' }, earrings: '#ffd23f',
    },
    hair: { style: 'twintails', color: '#ff74ae', length: 2.0, tie: '#ffd23f' },
    hat: { type: 'tiara', color: '#ffd23f', gem: '#42c8e8' },
    wear: {
      top: { color: '#fff3e2', sleeves: 0.5, length: 0.75, flare: 3, collar: 'flat', trim: '#ff5f9e', hem: '#ff5f9e' },
      legs: { color: '#fff3e2', length: 0.4 },
      bowtie: '#ff3f88', belt: '#ff5f9e', gloves: '#ff9cc4',
      hold: { type: 'wand', color: '#ff5f9e', gem: '#ffd23f' },
    },
    shoes: { style: 'tall', color: '#ff5f9e', sole: '#fff3e2' },
  };
});
