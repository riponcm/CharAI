/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Annie Oakley: long dark waves, star hat, fringed brown jacket and skirt, row of medals, leggings. No gun.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'annieoakley', look: 'v2',
    body: { height: 1.58, weight: 0.14, bust: 0.3 },
    motion: { weight: 0.4, energy: 0.8, age: 'adult' },
    skin: '#f0bb96',
    face: { eyes: { color: 'brown', w: 0.22, h: 0.27 }, nose: 12, jaw: 0.5, smile: 0.55, lashes: true, lips: '#c8504a', brow: { t: 8, c: '#3a2014' } },
    hair: { style: 'wavy', color: '#47281a', length: 1.7, fringe: 'side' },
    hat: { type: 'cowboy', color: '#e0b878', band: '#7a4628' },
    wear: {
      top: { color: '#a4683a', sleeves: 1.8, length: 0.3, collar: 'flat', trim: '#f2dcae', buttons: 3, buttonColor: '#f2c14e', cuff: '#7a4628' },
      fringe: '#e8c488',
      medals: 5,
      legs: { type: 'skirt', color: '#8a5230', length: 1.15, hem: '#e8c488' },
      socks: { color: '#3f2c3a', length: 0.9 },
      belt: '#4a2c1c',
    },
    shoes: { style: 'boot', color: '#5a3422' },
  };
});
