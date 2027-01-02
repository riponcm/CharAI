/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// 1930s cartoon sailor, our own: black-and-cream old-cartoon look, white gloves, sailor cap, striped shirt, wide black trousers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'sailortoon', look: 'v2',
    body: { height: 1.58, weight: 0.3, belly: 0.15, head: 1.15, legs: 0.92, feet: 1.2 },
    motion: { weight: 0.3, energy: 1, age: 'adult' },
    skin: '#f8e3bc',
    face: { eyes: { color: 'black', w: 0.245, h: 0.33 }, nose: 16, jaw: 0.56, cheek: 1.03, smile: 1, blushColor: '#e8a07a', brow: { t: 6, c: '#2a2226', tilt: 0.2 } },
    hair: { style: 'short', color: '#2a2226', fringe: 'short', cowlick: true },
    hat: { type: 'sailor', color: '#fbf3dc', trim: '#2a2630' },
    wear: {
      top: { color: '#fbf3dc', sleeves: 0.7, stripes: '#2a2630', length: 0.1 },
      tie: '#2a2630',
      gloves: '#fffaee',
      legs: { color: '#2a2630', length: 1.85, wide: 1.4, waist: true },
      belt: '#fbf3dc',
    },
    shoes: { style: 'shoe', color: '#2a2630', sole: '#fbf3dc' },
  };
});
