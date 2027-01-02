/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickgirl', look: 'v2', body: { height: 1.14, head: 1.44, legs: 0.9, neck: 0.8 }, motion: { weight: 0.2, energy: 0.9, age: 'child' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.9, blush: 1, lashes: true }, hair: { style: 'pigtails', color: '#e2a03a', tie: '#e8497a' },
    wear: { top: { color: '#ef6f9a', sleeves: 0.35 }, legs: { type: 'skirt', color: '#ef6f9a', length: 0.8, wide: 1.2, dots: '#ffffff' } }, shoes: { style: 'plain', color: '#7a4fc0' } };
});
