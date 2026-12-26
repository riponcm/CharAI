/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A noble king with a short beard, gold crown, steel plate armour, royal blue cape and sword.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'kingarthur', look: 'v2',
    body: { height: 1.84, weight: 0.3, belly: 0, muscle: 0.6, shoulders: 1.12 },
    motion: { weight: 0.75, energy: 0.4, age: 'adult' },
    skin: '#e0a47c',
    face: { eyes: { color: 'blue', w: 0.2, h: 0.245 }, nose: 18, jaw: 0.64, smile: 0.4, brow: { t: 11, c: '#6b3f1e' }, beard: 'full', moustache: true, beardColor: '#8a5428' },
    hair: { style: 'wavy', color: '#8a5428', fringe: 'none', length: 1.2 },
    hat: { type: 'crown', color: '#f5c02c', gem: '#e23b4e', trim: '#3f8fe0' },
    wear: {
      top: { color: '#2b4fb8', sleeves: 1.8, length: 0.7, collar: 'none', trim: '#f5c02c', hem: '#f5c02c' },
      legs: { color: '#59627a', length: 1.85 },
      armor: { color: '#c3cddc', trim: '#f5c02c', style: 'plate' },
      cape: { color: '#2b4fb8', length: 1.05 },
      furcollar: '#f6f2e8',
      hold: { type: 'sword', color: '#6b3b22', blade: '#e6eef8', gem: '#f5c02c' },
    },
    shoes: { style: 'plated', color: '#aab5c8', sole: '#59627a' },
  };
});
