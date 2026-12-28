/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Roswell grey alien, our own design: small and thin, smooth grey skin, very big head, black almond eyes, plain silver one-piece suit.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'greyalien', look: 'v2',
    body: { height: 1.2, weight: 0, head: 1.15, neck: 1.15, shoulders: 0.82, hands: 1.1 },
    motion: { weight: 0.1, energy: 0.45, age: 'child' },
    skin: '#aeb4be',
    face: { kind: 'alien', color: '#aeb4be', smile: 0.3, eyes: { color: 'black' } },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#dfe6ee', sleeves: 1.85, length: 0.1, collar: 'round', trim: '#8fa4bc' },
      legs: { color: '#dfe6ee', length: 1.9, waist: true },
      belt: '#8fa4bc',
    },
    shoes: { style: 'boot', color: '#c4cfdc', sole: '#8fa4bc' },
  };
});
