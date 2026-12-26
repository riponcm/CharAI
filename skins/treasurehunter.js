/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A freckled treasure hunter with a ponytail, cream shirt, khaki shorts, a satchel and a glowing torch.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'treasurehunter', look: 'v2',
    body: { height: 1.72, weight: 0.18, bust: 0.3, legs: 1.04 },
    motion: { weight: 0.35, energy: 0.75, age: 'adult' },
    skin: '#e8ab80',
    face: {
      eyes: { color: 'green', w: 0.22, h: 0.27 }, nose: 12, jaw: 0.52, smile: 0.7, freckles: true, lashes: true,
      brow: { t: 8, c: '#6a331a' },
    },
    hair: { style: 'ponytail', color: '#a4461f', fringe: 'side', tie: '#2f8f83' },
    wear: {
      top: { color: '#f4ead0', sleeves: 1.35, collar: 'flat', buttons: 3, pockets: true, trim: '#c9a86a' },
      legs: { color: '#a98d55', length: 0.8, wide: 0.6, cuff: '#8a7040' },
      belt: '#5a3520', scarf: '#2f8f83',
      strap: { color: '#5a3520', bag: '#b06a34' },
      socks: { color: '#2f8f83', length: 0.55 },
      hold: { type: 'torch', color: '#6a4526', gem: '#e8b33c' },
    },
    shoes: { style: 'boot', color: '#6a3f24', sole: '#2e1d12' },
  };
});
