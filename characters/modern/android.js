/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A calm android woman with porcelain skin, a sleek bob, a slate bodysuit with glowing seams and a round chest light.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'android', look: 'v2',
    body: { height: 1.76, weight: 0.08, neck: 1.08 },
    motion: { weight: 0.4, energy: 0.35, age: 'adult' },
    skin: '#f0e7e4',
    face: { eyes: { color: 'blue', w: 0.215, h: 0.255 }, nose: 0, jaw: 0.49, chin: 0.97, cheek: 0.88, smile: 0.25, brow: { t: 6, c: '#6d7890' }, lashes: true, lips: '#c4798a', blush: 0 },
    hair: { style: 'bob', color: '#d5e2ee', fringe: 'full' },
    wear: { machine: { color: '#4d5873', trim: '#4ff0ea', light: true } },
    shoes: { style: 'boot', color: '#333b52', sole: '#4ff0ea' },
  };
});
