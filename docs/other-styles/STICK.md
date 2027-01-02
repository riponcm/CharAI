# Make a stick figure

A stick figure is a normal CharAI person drawn with simple lines. It uses the same bones, so every action, mood, voice line, held thing and two-person contact already works. Add `stick: {}` to a new-look skin and use the simple parts below. Sizes and scripts are the same as in [PEOPLE.md](PEOPLE.md).

```js
(function (root, factory) { const s = factory(); if (typeof module === 'object' && module.exports) module.exports = s; else (root.CharSkins = root.CharSkins || {})[s.name] = s; })(typeof self !== 'undefined' ? self : this, function () {
  return {
    name: 'pip', look: 'v2', skin: '#f6c9a4',
    body: { height: 1.56, head: 1.4, legs: 0.88, neck: 0.8 }, motion: { weight: 0.3, energy: 0.7, age: 'adult' },
    stick: { body: 'line', eyeStyle: 'huge', fill: '#f6c9a4', iris: '#3a8fc4' },
    face: { smile: 0.8 }, hair: { style: 'quiff', color: '#4a2c1e' },
    wear: { top: { color: '#2fa8c8', sleeves: 0 } },
  };
});
```

![Two big-eyed stick figures play cards at a cafe table](../../website/media/stick-card-table.webp)

## Four looks

| Look | Write |
| --- | --- |
| Classic line, white head | `stick: { body: 'line', eyeStyle: 'big' }` |
| Oval belly | `stick: { body: 'oval', eyeStyle: 'dots' }` |
| Solid figure | `stick: { body: 'solid', eyeStyle: 'big', ink: '#1d1b26' }`; a colour: also `fill` and `limbs` |
| Cartoon with huge eyes | `stick: { body: 'line', eyeStyle: 'huge', fill: '#f6c9a4', iris: '#3a8fc4' }` and `top: { sleeves: 0 }` |

A strong one: `body: { head: 1, muscle: 1 }`. A child: `height: 1.15, head: 1.45`. Heads look best from 1.25 to 1.45.

## Parts

| Field | Values |
| --- | --- |
| `stick.eyeStyle` | `dots lines big huge glow`; `eyeSize`, `eyeGap`, `pupil`, `iris`, `eyeColor` |
| `stick.hands` | `mitt` (default), `glove`, `round`; `glove` is also the glove colour |
| `stick` colours | `ink` (all lines), `fill` (head), `limbs`, `edge` (thin line that separates dark limbs), `faceLine`, `browColor`, `lips` |
| `stick` switches | `nose`, `ears`, `grin` (always shows teeth), `brows: false`, `line` and `outline` (thickness) |
| `face` | `smile`, `brow: { tilt }` (below 0 is angry), `blush`, `lashes`, `wrinkles`, `beard: '#colour'`, `moustache: '#colour'`, `glasses: 'round'` or `'shades'` |
| `hair.style` | `bald strands short side spiky quiff mohawk bob long ponytail pigtails bun curly` |
| `hat` | `cap capback beanie headband bow crown headphones tophat chef hardhat gradcap party` |
| `wear.top` | `color`, `sleeves` 0 to 1.9, `length`, `loose`, `stripes`, `buttons`, `open`, `under`, `hood`, `mark: { type: 'star', color }` |
| `wear.legs` | `type: 'trousers'`, `'shorts'` or `'skirt'`, `color`, `length`, `wide`, `trim`, `dots`. A skirt in the colour of the top becomes one dress |
| more `wear` | `tie`, `belt`, `scarf`, `cape`, `apron`, `cane`, `hold: { type: 'cards' }` or any thing in PEOPLE.md |
| `shoes` | `plain`, `sneaker` or `boot`, with a `color` |

## Thirty examples

![Stick people: man, woman, dad, cool guy, boy, girl, grandpa, grandma, gamer and skater](../img/stick/people.webp)

![Jobs and heroes: boss, doctor, chef, builder, graduate, rocker, hero, queen, muscle man and strong woman](../img/stick/jobs-and-heroes.webp)

![Solid figures and big-eyed cartoons: ninja, fighter, shadow, blue one, Max, Gus, Rita, a kid, Nana and Zed](../img/stick/solid-and-big-eyes.webp)

All thirty are in the [character library](../CHARACTERS.md). Use one by the name under it, such as `actor Max = skin toonmax at 300`, or start your own from one with `extends`.

## Keep it readable

- **Use a light or colourful place.** Black arms and legs disappear on a dark one. For a night scene set `ink`, `limbs` and `faceLine` to light colours.
- One strong hair shape or hat and one bright colour are enough. Small details get lost.
- Draw your own design. Do not copy a character that belongs to someone else.
- Check it: `node tools/skincheck.cjs characters/modern/pip.js`, then `node tools/look.cjs pip.png pip stand:0,run:1.2,wave:50%,tantrum:50%`.
