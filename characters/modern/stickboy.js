/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickboy', look: 'v2', body: { height: 1.2, head: 1.42, legs: 0.9, neck: 0.8 }, motion: { weight: 0.2, energy: 0.9, age: 'child' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.8, blush: 1 }, hair: { style: 'spiky', color: '#8a5228' },
    wear: { top: { color: '#3f8fd6', sleeves: 0.45, stripes: '#ffffff' }, legs: { type: 'shorts', color: '#39415c', length: 0.7 } }, shoes: { style: 'sneaker', color: '#e8503a' } };
});
