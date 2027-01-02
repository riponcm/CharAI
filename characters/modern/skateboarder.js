/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A teenage skater girl in a mustard beanie, long copper hair, an open check shirt, baggy shorts and a skateboard.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'skateboarder', look: 'v2',
    body: { height: 1.68, weight: 0.08, head: 1.05 },
    motion: { weight: 0.25, energy: 0.8, age: 'adult' },
    skin: '#f0bd98',
    face: {
      eyes: { color: 'green', w: 0.225, h: 0.265 },
      nose: 12, jaw: 0.5, cheek: 0.93, smile: 0.3,
      lashes: true, freckles: true,
      brow: { t: 7, c: '#8a3a18' },
    },
    hair: { style: 'long', color: '#b9501f', fringe: 'side', length: 1.6 },
    hat: { type: 'beanie', color: '#f2b11e', band: '#d99410' },
    wear: {
      top: { color: '#d63a3a', sleeves: 1.35, length: 0.6, loose: 1.5, collar: 'none', lapel: true, under: '#f6f1e4', pattern: 'check', trim: '#4a1c30', cuff: true },
      legs: { color: '#4f6a8a', length: 1.05, wide: 2 },
      socks: { color: '#f6f1e4', length: 0.9 },
      hold: { type: 'skateboard', color: '#22b5ae', gem: '#f2b11e' },
    },
    shoes: { style: 'sneaker', color: '#2b2a36', sole: '#f6f1e4' },
  };
});
