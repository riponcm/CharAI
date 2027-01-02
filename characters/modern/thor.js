/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Thor as in the old stories, a huge red-haired, red-bearded thunder god with a fur collar, iron belt and short hammer.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'thor', look: 'v2',
    body: { height: 1.92, weight: 0.45, belly: 0, muscle: 1, shoulders: 1.15, hands: 1.1, head: 1.02 },
    motion: { weight: 0.9, energy: 0.6, age: 'adult' },
    skin: '#e3a37c',
    face: {
      eyes: { color: 'blue', w: 0.19, h: 0.22 },
      nose: 22, jaw: 0.7, cheek: 0.94, smile: 0.35,
      beard: 'long', moustache: 'big', beardColor: '#d4501e',
      brow: { t: 12, c: '#b33c12' },
    },
    hair: { style: 'wavy', color: '#d4501e', fringe: 'side', length: 1.5 },
    wear: {
      top: { color: '#7a4a2c', sleeves: 0.6, length: 0.8, flare: 1, collar: 'none', trim: '#e2b04a', hem: '#e2b04a' },
      furcollar: '#e8dcc4',
      belt: '#8d97a6',
      armor: { color: '#8d97a6', trim: '#4a5262', style: 'plate', parts: ['bracers', 'belt'] },
      cape: { color: '#2d5f8f', length: 0.9 },
      gloves: '#4a3226',
      legs: { color: '#3c4a5e', length: 1.85, wide: 0.5 },
      hold: { type: 'hammer', color: '#aab4c2', gem: '#6b3f26', blade: '#aab4c2' },
    },
    shoes: { style: 'tall', color: '#3a2a22', cuff: '#e8dcc4' },
  };
});
