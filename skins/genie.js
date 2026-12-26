/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A big violet genie with flame hair, a curled moustache, gold bracers, a red sash and a smoke tail.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'genie', look: 'v2',
    body: { height: 1.95, weight: 0.45, muscle: 0.9, shoulders: 1.15, belly: 0.1, head: 0.95 },
    motion: { weight: 0.6, energy: 0.65, age: 'adult' },
    skin: '#9a78d8',
    face: { eyes: { color: 'violet', w: 0.2, h: 0.23 }, nose: 22, jaw: 0.66, chin: 1.05, smile: 0.9, moustache: 'curl', beardColor: '#1c2250', earrings: '#ffcb3d', brow: { t: 12, c: '#1c2250' } },
    hair: { style: 'flame', color: '#ff8fa0', tie: '#ffe08a' },
    wear: {
      vest: '#f4e6d0',
      top: { color: '#9a78d8', sleeves: 0, length: 0.2, collar: 'none' },
      armor: { color: '#ffcb3d', trim: '#c2532c', style: 'gold', parts: ['bracers'] },
      sash: '#2f8f7a', belt: '#2f8f7a', necklace: '#ffcb3d',
      lower: 'smoke', lowerColor: '#9a78d8', lowerTrim: '#d8c6ff',
    },
  };
});
