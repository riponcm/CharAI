/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickgraduate', look: 'v2', body: { height: 1.52, head: 1.34, legs: 0.86, neck: 0.8 }, motion: { weight: 0.25, energy: 0.6, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big' }, face: { smile: 0.9, lashes: true, blush: 0.8 }, hair: { style: 'bob', color: '#241a1c' }, hat: { type: 'gradcap', color: '#2c3a6a', trim: '#f2b632' },
    wear: { top: { color: '#2c3a6a', sleeves: 1.4, under: '#ffffff' }, legs: { type: 'skirt', color: '#2c3a6a', length: 1.3, wide: 0.9 } } };
});
