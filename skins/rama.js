/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Rama: deep blue skin, a high knot of hair, saffron dhoti and shoulder cloth, with his bow in hand and a quiver on his back.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'rama', look: 'v2',
    body: {"height": 1.86, "weight": 0.2, "belly": 0, "muscle": 0.6, "shoulders": 1.1},
    motion: {"weight": 0.55, "energy": 0.45, "age": "adult"},
    skin: "#4f86c6",
    face: {"eyes": {"color": "brown", "w": 0.205, "h": 0.245}, "nose": 0, "jaw": 0.6, "smile": 0.35, "brow": {"t": 9, "c": "#161426"}, "earrings": "#f0b42a", "paint": {"type": "naam", "color": "#fff3e0", "dot": "#d8332c"}},
    hair: {"style": "sage", "length": 1.15, "color": "#1a1628", "tie": "#f0b42a", "fringe": "none"},
    wear: {"legs": {"type": "dhoti", "color": "#f28c1c", "length": 1.8, "wide": 0.8}, "drape": "#f6a21e", "beads": "#7a3b22", "necklace": "#f0b42a", "bangles": {"color": "#f0b42a", "trim": "#b5761a"}, "hold": {"type": "bow", "hand": "far", "color": "#8a4a22"}, "back": {"type": "quiver", "color": "#8a3a26", "gem": "#f6cf5a"}},
    shoes: "bare",
  };
});
