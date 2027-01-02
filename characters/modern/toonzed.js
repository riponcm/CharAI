/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'toonzed', look: 'v2', body: { height: 1.62, head: 1.38, legs: 0.9, neck: 0.8 }, motion: { weight: 0.3, energy: 0.5, age: 'teen' },
    skin: '#8a5a3c', stick: { body: 'line', eyeStyle: 'huge', fill: '#8a5a3c', iris: '#3a2418' }, face: { smile: 0.5 }, hair: { style: 'curly', color: '#1f1719' },
    wear: { top: { color: '#8a5ad0', sleeves: 0, mark: { type: 'bolt', color: '#ffd24a' } }, hold: { type: 'phone', color: '#2f2a3c' } }, shoes: { style: 'sneaker', color: '#ffffff' } };
});
