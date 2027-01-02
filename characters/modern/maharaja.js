/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A proud king: jewelled turban with a plume, long embroidered coat, pearls and a curled moustache.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'maharaja', look: 'v2',
    body: { height: 1.80, weight: 0.34, belly: 0.1, shoulders: 1.08 },
    motion: { weight: 0.6, energy: 0.45, age: 'adult' },
    skin: '#b87a50',
    face: { eyes: { color: 'brown', w: 0.195, h: 0.235 }, nose: 19, jaw: 0.60, smile: 0.4, brow: { t: 11, c: '#241a20', tilt: -0.3 }, moustache: 'curl', beard: 'full', beardColor: '#241a20', earrings: '#f2c14e', paint: { type: 'naam', color: '#f2c14e', dot: '#c8242f' } },
    hair: { style: 'short', color: '#241a20' },
    hat: { type: 'turban', color: '#c8283f', trim: '#f2c14e', gem: '#2fae7a', feather: '#fbf4e0' },
    wear: {
      top: { color: '#1f4a8c', sleeves: 1.8, length: 1.05, flare: 0.8, collar: 'turtle', trim: '#f2c14e', hem: '#f2c14e', pattern: 'flowers' },
      legs: { color: '#fbf4e0', length: 1.9 },
      necklace: '#fbf6ea',
      pendant: { color: '#2fae7a', chain: '#f2c14e' },
      sash: '#c8283f',
    },
    shoes: { style: 'curl', color: '#c8283f', bell: '#f2c14e' },
  };
});
