/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'toonmax', look: 'v2', body: { height: 1.56, head: 1.4, legs: 0.88, neck: 0.8 }, motion: { weight: 0.3, energy: 0.7, age: 'adult' },
    skin: '#f6c9a4', stick: { body: 'line', eyeStyle: 'huge', fill: '#f6c9a4', iris: '#3a8fc4' }, face: { smile: 0.9 }, hair: { style: 'side', color: '#4a2c1e' }, hat: { type: 'headband', color: '#e8503a' },
    wear: { top: { color: '#2fa8c8', sleeves: 0, length: 0.04 } } };
});
