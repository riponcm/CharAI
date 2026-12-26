/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickdoctor', look: 'v2', body: { height: 1.56, head: 1.34, legs: 0.86, neck: 0.8 }, motion: { weight: 0.3, energy: 0.5, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big', lips: '#c4506a' }, face: { smile: 0.8, lashes: true, blush: 0.8 }, hair: { style: 'bun', color: '#3a2420', tie: '#38b0a0' },
    wear: { top: { color: '#ffffff', sleeves: 1.8, open: true, under: '#7fd0c8', length: 0.42, loose: 0.6, mark: { type: 'cross', color: '#e0483e' } }, legs: { type: 'trousers', color: '#4fa8a0' } }, shoes: { style: 'plain', color: '#ffffff' } };
});
