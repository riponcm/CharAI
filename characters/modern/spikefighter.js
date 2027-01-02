/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A fired-up young martial artist with huge swept-back teal hair, a white and teal fighting top, sash and wrist wraps.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'spikefighter', look: 'v2',
    body: { height: 1.7, weight: 0.16, belly: 0, muscle: 0.75, shoulders: 1.08 },
    motion: { weight: 0.45, energy: 1, age: 'adult' },
    skin: '#e9ae84',
    face: {
      eyes: { color: 'violet', w: 0.22, h: 0.255 }, nose: 0, jaw: 0.54, chin: 0.97, smile: 0.75,
      brow: { t: 12, c: '#0f6f78' },
    },
    hair: { style: 'heroic', color: '#19c3c0' },
    wear: {
      top: { color: '#f6f4ee', sleeves: 0, length: 0.4, collar: 'none', trim: '#12908f', emblem: { type: 'flame', color: '#12908f' } },
      legs: { color: '#12908f', length: 1.7, wide: 1.5 },
      belt: '#23285a', sash: '#23285a',
      armor: { color: '#23285a', trim: '#3a4488', style: 'leather', parts: ['bracers'] },
    },
    shoes: { style: 'boot', color: '#23285a', sole: '#f6f4ee', cuff: '#f6f4ee' },
  };
});
