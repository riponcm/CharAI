// films/case-pinch/props/pebble.js - a small speckled stone. Grip = its middle; it rests on the table
// (base 185 px top + its half height), so a 'prop pebble at X' sits on a table placed around X.
(function (g) {
  'use strict';
  (g.CharProps = g.CharProps || {}).pebble = {
    name: 'pebble', base: [0, 189.5], size: [12, 9], weight: 0, hang: false,
    draw() {
      return '<ellipse cx="0" cy="0" rx="6.5" ry="4.6" fill="#5f87a8" stroke="#24384a" stroke-width="1.6"/>' +
        '<ellipse cx="-1.8" cy="-1.6" rx="2.2" ry="1.1" fill="#b9d3e6"/>' +
        '<circle cx="2.6" cy="1.2" r="0.8" fill="#24384a"/>';
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
