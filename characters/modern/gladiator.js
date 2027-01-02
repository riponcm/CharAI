/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A powerful tanned gladiator with a red-crested helmet, gold shoulder, leather skirt, sandals, shield and spear.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'gladiator', look: 'v2',
    body: { height: 1.84, weight: 0.32, belly: 0, muscle: 1, shoulders: 1.15, hips: 0.92, neck: 0.9 },
    motion: { weight: 0.75, energy: 0.55, age: 'adult' },
    skin: '#bd7a4c',
    face: {
      eyes: { color: 'amber', w: 0.19, h: 0.22 }, nose: 20, jaw: 0.7, smile: 0.25, blush: 0,
      brow: { t: 12, c: '#2a1a12' }, beard: 'stubble', beardColor: '#2a1a12',
    },
    hair: { style: 'buzz', color: '#2a1a12' },
    hat: { type: 'galea', color: '#e2a93a', plume: '#d8342c' },
    wear: {
      top: { color: '#ecdfc4', sleeves: 0, length: 0.3 },
      legs: { type: 'skirt', color: '#8a4a28', length: 0.75, pattern: 'check', trim: '#6a351c' },
      armor: { color: '#e2a93a', trim: '#b97f22', style: 'gold', parts: ['shoulders', 'bracers', 'belt', 'greaves'] },
      bandolier: '#6a351c',
      back: { type: 'shield', color: '#b8332c', gem: '#f2bc3c' },
      hold: { type: 'spear', color: '#7a4a24', gem: '#d8342c', blade: '#dfe6ee' },
    },
    shoes: { style: 'sandal', color: '#6a351c' },
  };
});
