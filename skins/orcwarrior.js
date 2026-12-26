/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A huge, friendly green orc warrior with tusks, a topknot, bone shoulder armour, leather and a big axe.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'orcwarrior', look: 'v2',
    body: { height: 1.98, weight: 0.55, belly: 0.15, muscle: 1, shoulders: 1.15, head: 0.95, neck: 0.85, arms: 1.08, hands: 1.15, legs: 0.93 },
    motion: { weight: 1, energy: 0.45, age: 'adult' },
    skin: '#7faa55',
    face: {
      eyes: { color: 'amber', w: 0.185, h: 0.205 }, nose: 26, jaw: 0.7, chin: 1.0, cheek: 1.0, smile: 0.7, blush: 0,
      brow: { t: 13, c: '#27301c' }, tusks: true, ears: 'goblin', earrings: '#e8b33c',
    },
    hair: { style: 'topknot', color: '#2a2428', tie: '#d8502f' },
    wear: {
      top: { color: '#6a4030', sleeves: 0, length: 0.4, collar: 'none' },
      legs: { color: '#4a3a44', length: 1.7, wide: 0.9, cuff: '#8a6a44' },
      armor: { color: '#ece0c2', trim: '#d8502f', style: 'leather', parts: ['shoulders', 'bracers', 'belt'] },
      belt: '#3a2418', bandolier: '#3a2418', necklace: '#f2ead4',
      hold: { type: 'axe', color: '#6a4224', gem: '#d8502f', blade: '#aab6c4' },
    },
    shoes: { style: 'boot', color: '#3a2a20', cuff: '#c9a77a' },
  };
});
