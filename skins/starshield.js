/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Star-shield hero, our own: a woman in a cream, burgundy and teal panel suit, finned burgundy helmet, pointed shield with one gold star.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'starshield', look: 'v2',
    body: { height: 1.8, weight: 0.2, bust: 0.35, muscle: 0.55, shoulders: 1.08 },
    motion: { weight: 0.55, energy: 0.8, age: 'adult' },
    skin: '#c98a62',
    face: { eyes: { color: 'green' }, nose: 14, jaw: 0.56, smile: 0.5, lashes: true, lips: '#a8404a', brow: { t: 8, c: '#4a2a20', tilt: -0.3 } },
    hair: { style: 'ponytail', color: '#4a2a20' },
    hat: { type: 'hero', color: '#7a2440', trim: '#2a9a94', fins: true },
    wear: {
      hero: { color: '#f3e6c8', second: '#7a2440', trim: '#2a9a94', style: 'panels' },
      gloves: '#2a9a94',
      belt: '#2a9a94',
      hold: { type: 'starshield', color: '#7a2440', gem: '#f6c23c', blade: '#f3e6c8' },
    },
    shoes: { style: 'boot', color: '#7a2440' },
  };
});
