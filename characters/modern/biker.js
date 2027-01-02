/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Biker: big gentle man, red dotted bandana, sunglasses, braided grey-ginger beard, black leather vest, tattooed arms, jeans, boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'biker', look: 'v2',
    body: { height: 1.92, weight: 0.72, belly: 0.5, muscle: 0.8, shoulders: 1.14, hands: 1.1 },
    motion: { weight: 0.9, energy: 0.45, age: 'adult' },
    skin: '#e2a47c',
    face: { eyes: { color: 'blue' }, nose: 26, jaw: 0.68, smile: 0.7, sunglasses: '#1d1a22', brow: { t: 13, c: '#a87860' }, beard: 'braided', beardColor: '#c4a28a', moustache: 'big' },
    hair: { style: 'balding', color: '#b4968a', length: 1.3 },
    hat: { type: 'bandana', color: '#c8322f', pattern: 'dots' },
    wear: {
      top: { color: '#e4ded2', sleeves: 0.6, length: 0.1 },
      vest: '#26222c',
      tattoo: { color: '#1f6f8a', type: 'anchor' },
      legs: { color: '#47619a', length: 1.85, wide: 0.3, waist: true },
      belt: '#2a2024',
    },
    shoes: { style: 'boot', color: '#2a2024', sole: '#14101a' },
  };
});
