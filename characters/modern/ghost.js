/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A friendly little ghost: a pale mint sheet with rosy cheeks and a pink bow.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ghost', look: 'v2',
    body: { height: 1.55, weight: 0.35, belly: 0, head: 1.08 },
    motion: { weight: 0.05, energy: 0.6, age: 'child' },
    skin: '#dcf5ec',
    face: { kind: 'ghost', color: '#dcf5ec', eyes: { color: 'violet', w: 0.24, h: 0.3 }, smile: 0.7, blush: 1 },
    hat: { type: 'bow', color: '#f0679a' },
    hair: { style: 'bald' },
    wear: { lower: 'ghost', lowerColor: '#dcf5ec', lowerTrim: '#a9ddd2' },
  };
});
