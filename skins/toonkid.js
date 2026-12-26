/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'toonkid', look: 'v2', body: { height: 1.16, head: 1.46, legs: 0.9, neck: 0.8 }, motion: { weight: 0.2, energy: 0.95, age: 'child' },
    skin: '#f8d4b0', stick: { body: 'line', eyeStyle: 'huge', fill: '#f8d4b0', iris: '#4f9a4a' }, face: { smile: 1, blush: 1 }, hair: { style: 'spiky', color: '#e8862f' },
    wear: { top: { color: '#7ac043', sleeves: 0, stripes: '#ffffff' } }, shoes: { style: 'sneaker', color: '#3f6fd0' } };
});
