/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Hanuman: the strong and devoted monkey god, broad bare chest, gold crown, red waist cloth, long tail and mace.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'hanuman', look: 'v2',
    body: {"height": 1.84, "weight": 0.34, "belly": 0, "muscle": 1, "shoulders": 1.15, "arms": 1.04, "neck": 0.9},
    motion: {"weight": 0.7, "energy": 0.6, "age": "adult"},
    skin: "#e0924a",
    face: {"vanara": "#f8d6a6", "eyes": {"color": "amber", "w": 0.2, "h": 0.22}, "nose": 15, "jaw": 0.66, "chin": 1.03, "cheek": 0.96, "smile": 0.55, "brow": {"t": 13, "c": "#5a2c18"}, "paint": {"type": "tilak", "color": "#d8332c"}, "earrings": "#f0b42a", "blush": 0.6},
    hair: {"style": "wavy", "color": "#5a2c18", "fringe": "none"},
    hat: {"type": "mukut", "color": "#f0b42a", "gem": "#d8332c", "tall": 0.75},
    wear: {"legs": {"type": "dhoti", "color": "#f4a52a", "length": 1.15, "wide": 0.6}, "waistcloth": {"color": "#d0302a", "trim": "#f6cf5a"}, "necklace": "#f0b42a", "beads": "#8a2a22", "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "anklets": {"color": "#f0b42a"}, "tail": {"type": "monkey", "color": "#e0924a"}, "hold": {"type": "mace", "hand": "far"}},
    shoes: "bare",
  };
});
