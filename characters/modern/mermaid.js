/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A mermaid with long midnight-blue hair, a shell-pink top, a pearl pendant and a coral tail with golden fins.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'mermaid', look: 'v2',
    body: { height: 1.70, weight: 0.1, bust: 0.4 },
    motion: { weight: 0.2, energy: 0.55, age: 'adult' },
    skin: '#b9764e',
    face: { eyes: { color: 'violet', w: 0.23, h: 0.275 }, lashes: true, nose: 13, jaw: 0.5, smile: 0.8, lips: '#c4485a', earrings: '#f6f3ea', brow: { t: 6, c: '#26305e' } },
    hair: { style: 'wavy', color: '#33407e', length: 2.6, fringe: 'side' },
    hat: { type: 'circlet', color: '#f7c545', gem: '#fdfbff' },
    wear: {
      top: { color: '#bfe6df', sleeves: 0.6, length: 0.1, trim: '#2fa39a', collar: 'round' },
      necklace: '#fdfbff',
      lower: 'fish', lowerColor: '#f0705a', lowerTrim: '#f7c545',
    },
  };
});
