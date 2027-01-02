/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Paul Bunyan: giant lumberjack, knit cap, huge dark beard, red plaid shirt, braces, blue trousers, long axe.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'paulbunyan', look: 'v2',
    body: { height: 2.2, weight: 0.62, belly: 0.2, muscle: 0.95, shoulders: 1.15, hands: 1.15, feet: 1.15, head: 1.06 },
    motion: { weight: 1, energy: 0.5, age: 'adult' },
    skin: '#e8ad86',
    face: { eyes: { color: 'brown', w: 0.2, h: 0.24 }, nose: 26, jaw: 0.7, smile: 0.7, brow: { t: 13, c: '#33211c' }, beard: 'long', beardColor: '#3a241c' },
    hair: { style: 'short', color: '#3a241c' },
    hat: { type: 'beanie', color: '#e9a13c', band: '#c57c24' },
    wear: {
      top: { color: '#d23b32', pattern: 'plaid', trim: '#2a1c26', sleeves: 1.35, length: 0.12, collar: 'flat', cuff: '#a82a2a' },
      legs: { color: '#3f5f9a', length: 1.8, waist: true, cuff: '#7d9ac8' },
      braces: '#8a5a34', belt: '#4a2c1c',
      hold: { type: 'longaxe', color: '#b8803f', gem: '#d23b32' },
    },
    shoes: { style: 'boot', color: '#7a4a2a', sole: '#2a1a12' },
  };
});
