/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Sita: gentle, in a leaf-green and gold sari, flowers round her low knot, a jewel in her parting and gold bangles.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'sita', look: 'v2',
    body: {"height": 1.68, "weight": 0.14, "bust": 0.3, "hips": 1.04},
    motion: {"weight": 0.3, "energy": 0.35, "age": "adult"},
    skin: "#e2a374",
    face: {"eyes": {"color": "brown", "w": 0.225, "h": 0.275}, "nose": 0, "jaw": 0.49, "smile": 0.5, "brow": {"t": 6, "c": "#22141a"}, "lashes": true, "lips": "#c4405a", "earrings": "#f0b42a", "bindi": "#c8242f", "tikka": "#d8304a", "nosering": "#ffcf5a"},
    hair: {"style": "chignon", "color": "#241418", "tie": "#f0b42a", "flowers": "#fff2e4"},
    wear: {"top": {"color": "#2f8a45", "sleeves": 0.6, "length": 0.1, "collar": "round", "trim": "#f0b42a"}, "legs": {"type": "skirt", "color": "#4aa24c", "length": 1.9, "wide": 0.5, "hem": "#f0b42a"}, "sari": {"color": "#4aa24c", "trim": "#f0b42a"}, "necklace": "#f0b42a", "bangles": {"color": "#f0b42a", "trim": "#2f8a45"}},
    shoes: {"style": "slipper", "color": "#f0b42a"},
  };
});
