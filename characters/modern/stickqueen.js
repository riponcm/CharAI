/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickqueen', look: 'v2', body: { height: 1.56, head: 1.32, legs: 0.86, neck: 0.8 }, motion: { weight: 0.35, energy: 0.4, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big', eyeSize: 0.92, lips: '#b8325a' }, face: { smile: 0.7, lashes: true, blush: 0.9 }, hair: { style: 'curly', color: '#7a3b1e' }, hat: { type: 'crown', color: '#f6c23a', gem: '#c8346a' },
    wear: { top: { color: '#8a3aa8', sleeves: 1.2 }, legs: { type: 'skirt', color: '#8a3aa8', length: 1.6, wide: 1.6, trim: '#f6c23a' }, cape: '#c8346a' } };
});
