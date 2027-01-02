/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickbuilder', look: 'v2', body: { height: 1.58, head: 1.32, legs: 0.86, neck: 0.8 }, motion: { weight: 0.45, energy: 0.6, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.8, blush: 0.8, lashes: true }, hair: { style: 'ponytail', color: '#7a4422', tie: '#e8503a' }, hat: { type: 'hardhat', color: '#ffc52e' },
    wear: { top: { color: '#ef7a2f', sleeves: 0.6, stripes: '#ffe98a' }, legs: { type: 'trousers', color: '#3f5f9a' } }, shoes: { style: 'boot', color: '#7a5230' } };
});
