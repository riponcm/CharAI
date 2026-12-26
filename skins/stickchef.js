/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickchef', look: 'v2', body: { height: 1.6, head: 1.34, legs: 0.86, neck: 0.8 }, motion: { weight: 0.5, energy: 0.5, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'dots', nose: true }, face: { smile: 0.8, moustache: '#5a3020', blush: 1 }, hair: { style: 'bald' }, hat: { type: 'chef', color: '#ffffff' },
    wear: { top: { color: '#ffffff', sleeves: 1.5, buttons: true, length: 0.1 }, legs: { type: 'trousers', color: '#5c6478' }, scarf: '#e0483e' }, shoes: { style: 'plain', color: '#39343f' } };
});
