/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Wall-climbing teen hero, our own: a gecko hero in a lime and charcoal scale suit, smooth hood, big orange goggle eyes, little gecko tail.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'wallclimber', look: 'v2',
    body: { height: 1.66, weight: 0.08, muscle: 0.3, legs: 1.05 },
    motion: { weight: 0.2, energy: 0.95, age: 'adult' },
    skin: '#e3a57c',
    face: { eyes: { color: 'brown' }, nose: 12, jaw: 0.5, smile: 0.9, brow: { t: 8, c: '#3a2a24' } },
    hair: { style: 'short', color: '#3a2a24' },
    hat: { type: 'hero', color: '#8cc63a', trim: '#3a404c', lens: '#ff9a2e' },
    wear: {
      hero: { color: '#8cc63a', second: '#3a404c', trim: '#ff9a2e', style: 'scales' },
      gloves: '#3a404c',
      belt: '#ff9a2e',
      tail: { type: 'cat', color: '#8cc63a', tip: '#3a404c' },
    },
    shoes: { style: 'boot', color: '#3a404c' },
  };
});
