/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A gentle old mummy wrapped all over in sand-coloured bandages, with one bright eye and gold bracelets.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'mummy', look: 'v2',
    body: { height: 1.8, weight: 0.15, hunch: 0.25, shoulders: 1.05 },
    motion: { weight: 0.7, energy: 0.2, age: 'adult' },
    skin: '#dcc897',
    face: { kind: 'mummy', color: '#dcc897', glow: '#52d6c4', eyes: { color: 'amber', w: 0.24, h: 0.29 }, smile: 0.4 },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#cdb581', sleeves: 1.8, length: 0.25, collar: 'none' },
      legs: { color: '#cdb581', length: 1.9, wide: 0.1 },
      wraps: '#eadbb0',
      armor: { color: '#eeb52f', trim: '#2a9d9a', style: 'gold', parts: ['bracers', 'belt'] },
    },
    shoes: { style: 'wrap', color: '#e0cd9c' },
  };
});
