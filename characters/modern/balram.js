/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Balaram, the elder brother of Krishna: very fair and broad, blue dhoti, coral shoulder cloth, a crown, and his plough on his shoulder.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'balram', look: 'v2',
    body: {"height": 1.9, "weight": 0.45, "belly": 0.15, "muscle": 0.8, "shoulders": 1.14},
    motion: {"weight": 0.8, "energy": 0.45, "age": "adult"},
    skin: "#f7d6bc",
    face: {"eyes": {"color": "blue", "w": 0.2, "h": 0.235}, "nose": 0, "jaw": 0.66, "cheek": 0.98, "smile": 0.45, "brow": {"t": 11, "c": "#2a1c1a"}, "earrings": "#f0b42a", "bindi": "#d8332c"},
    hair: {"style": "wavy", "color": "#2a1c1a", "length": 1.2, "fringe": "none"},
    hat: {"type": "mukut", "color": "#f0b42a", "gem": "#2a62c8", "trim": "#d8332c", "tall": 0.9},
    wear: {"legs": {"type": "dhoti", "color": "#2f5fc0", "length": 1.8, "wide": 1.1}, "stole": {"color": "#f26a5a", "trim": "#f6cf5a"}, "necklace": "#f0b42a", "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "anklets": {"color": "#f0b42a"}, "hold": {"type": "plough", "hand": "far", "color": "#9a5a2a", "gem": "#f0b42a"}},
    shoes: "bare",
  };
});
