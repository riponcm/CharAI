/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A round, furious chef with steaming red cheeks, a black moustache, a tall white hat and a wooden spoon.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'angrychef', look: 'v2',
    body: { height: 1.74, weight: 0.85, head: 1.04, neck: 0.85 },
    motion: { weight: 0.8, energy: 0.85, age: 'adult' },
    skin: '#ee9a7e',
    face: {
      eyes: { color: 'brown', w: 0.175, h: 0.18 },
      nose: 28, jaw: 0.66, cheek: 1.03, smile: -0.85,
      wrinkles: true, moustache: 'curl', beardColor: '#2a1a16', blush: 1, cheekLines: true,
      brow: { t: 14, c: '#2a1a16', tilt: -0.9 },
    },
    hair: { style: 'balding', color: '#2a1a16' },
    hat: { type: 'chef', color: '#fbfaf5', band: '#e4e0d8' },
    wear: {
      top: { color: '#fbfaf5', sleeves: 1.35, length: 0.6, collar: 'round', double: true, lapel: true, under: '#fbfaf5', trim: '#2b2f3a', cuff: true },
      scarf: { color: '#d8332c', length: 0.6 },
      legs: { color: '#3a4152', length: 1.85, wide: 0.6, pattern: 'check', trim: '#c9d0dc' },
    },
    shoes: { style: 'shoe', color: '#241c20' },
  };
});
