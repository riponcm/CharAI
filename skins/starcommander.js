/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A calm, seasoned starship commander with grey temples, a navy double-breasted uniform and a gold medal.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'starcommander', look: 'v2',
    body: { height: 1.8, weight: 0.3, belly: 0, shoulders: 1.14 },
    motion: { weight: 0.65, energy: 0.3, age: 'adult' },
    skin: '#6e4430',
    face: { eyes: { color: 'brown', w: 0.19, h: 0.23 }, nose: 22, jaw: 0.66, cheek: 0.92, smile: 0.45, brow: { t: 11, c: '#3a3134' }, wrinkles: true, lips: '#7d3f38' },
    hair: { style: 'short', color: '#b9bac2', fringe: 'none' },
    hat: { type: 'peaked', color: '#243a72', band: '#f0b930', peak: '#141724' },
    wear: {
      top: { color: '#243a72', sleeves: 1.8, length: 0.55, collar: 'turtle', double: true, trim: '#f0b930', cuff: '#f0b930' },
      legs: { color: '#1c2748', length: 1.85, wide: 0.15 },
      sash: '#c8313f',
      belt: '#f0b930',
      medal: true,
    },
    shoes: { style: 'tall', color: '#181a24' },
  };
});
