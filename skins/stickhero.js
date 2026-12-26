/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { name: 'stickhero', look: 'v2', body: { height: 1.66, head: 1.26, legs: 0.9, neck: 0.8 }, motion: { weight: 0.4, energy: 0.8, age: 'adult' },
    skin: '#ffffff', stick: { body: 'line', eyeStyle: 'big' }, face: { smile: 0.7 }, hair: { style: 'quiff', color: '#23304f' },
    wear: { top: { color: '#2f9e6e', sleeves: 1.85, length: 0.02, mark: { type: 'star', color: '#ffd24a' } }, legs: { type: 'trousers', color: '#2f9e6e' }, belt: '#ffd24a', cape: '#ef7a2f' }, shoes: { style: 'boot', color: '#ef7a2f' } };
});
