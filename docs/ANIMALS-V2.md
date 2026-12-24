# Make a new-look animal

One small data file is one animal. The engine already knows how it moves; you choose its sizes, colours and face.

```bash
node tools/beast.cjs fox.png fox "stand:0.6,walk(to=900):1.2" --zoom=-5,55,260 --cols=2 --w=520 --h=420
node --test tests/animals-v2.test.cjs
```

## The look

- Big eyes in three colours (dark at the top, bright at the bottom), with a white glint.
- A dark outline, one soft shade, a warm rim of light.
- A few bold colours, flat.
- One signature detail: a neckerchief, a bell, a blanket, a mane, spots.
- Real paws with toes, or real hooves.

## How it fits together

`body` numbers say how the animal **moves** (`src/quad.js` and the other motion files). `v2` says how it **looks** (`src-human/8-beast.js` for four legs, `src-human/9-wild.js` for the rest). A new animal is one file in `extras/puppets/`. Do not edit the engine for it.

Body numbers, states and gaits are not repeated here: [ANIMALS.md](ANIMALS.md) (four legs), [ANIMALS-OTHER.md](ANIMALS-OTHER.md) (snake, frog), [ANIMALS-MORE.md](ANIMALS-MORE.md) (elephant, monkey, eagle). Their "draw the head yourself" steps are for the classic look (`classic-<name>`); `v2` replaces them.

Shortest path: copy the closest finished animal to `extras/puppets/<name>.js` (or `films/<film>/puppets/<name>.js`), change the name in both places (`name:` and the last line), then numbers and colours, then check and look:

| Your animal | Copy | Drawn by |
| --- | --- | --- |
| dog, fox, wolf | `dog.js` | `8-beast.js` |
| cat, small hunter | `cat.js` | `8-beast.js` |
| big cat: striped, or maned | `tiger.js`, `lion.js` | `8-beast.js` |
| heavy: bear, badger, pig | `bear.js` | `8-beast.js` |
| hoofed with antlers | `deer.js` | `8-beast.js` |
| horse, donkey, striped or with a brush mane | `zebra.js` | `8-beast.js` |
| long neck, pacing gait, hump | `camel.js` | `8-beast.js` |
| small and woolly | `lamb.js` | `8-beast.js` |
| elephant | `elephant.js` (`src/trunk.js`) | `9-wild.js` |
| ape or monkey | `monkey.js` (`src/primate.js`) | `9-wild.js` |
| large flying bird | `eagle.js` (`src/wing.js`) | `9-wild.js` |
| songbird | `bird.js` (complete: its motion is inside) | `9-wild.js` |
| frog, toad | `frog.js` (`src/hopper.js`) | `9-wild.js` |
| snake | `snake.js` (`src/serpent.js`) | `9-wild.js` |

## A complete four-legged animal

Save as `extras/puppets/fox.js`.

```js
// puppets/fox.js - a small red fox: white socks, a white-tipped brush and green-gold eyes.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).fox = Q.make({
    name: 'fox', seed: 3, voice: 'bark',
    body: { length: 90, chest: 36, leg: 48, head: 36, neck: 26, tail: 72, tailCarry: 8, neckAngle: 46, headAngle: -6, mass: 7, gallop: 'rotary', hunter: true },
    look: 'v2',
    v2: {
      palette: { coat: '#e2702f', cream: '#fff2e0', mark: '#4a2430', inner: '#f3b8a0' },
      R: 0.30,
      socks: { front: 0.30, hind: 0.26, color: '#4a2430' }, bib: { w: 0.62 }, under: { w: 0.28 },
      tail: { r: [0.14, 0.19, 0.22, 0.21, 0.17, 0.09], tip: '#fff2e0' },
      head: {
        yaw: 34, seat: [0.22, 0.20],
        ears: { type: 'prick', lon: 58, lat: 52, len: 0.86, w: 0.40, fur: '#fff2e0', tip: 0.35 },
        muzzle: { len: 1.6, w0: 0.44, w1: 0.22, color: '#fff2e0' },
        nose: { w: 0.15, h: 0.13 },
        eyes: { lon: 30, lat: 7, w: 21, h: 24, c: ['#3a2410', '#b8761c', '#f6e06a'] },
        cheek: { n: 3, from: 6, to: -60, color: 'cream' },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

In a script: `puppet Red = fox at 250`.

Three things must be there or the drawing stops with an error: `v2.palette` (with `coat`), `v2.head`, and `v2.head.eyes.c` (the three eye colours). There is no default for any of them.

## Fields of `v2` (four legs)

Units: **chests** = times `body.chest`; **height** = `body.leg + body.chest`; **R** = the radius of the skull. A colour is a CSS colour unless the table says "name or colour", where a palette key also works.

`palette` keys: `coat` (needed), `cream` (belly, bib, socks, muzzle), `mark` (stripes, spots, face lines), `inner` (inside the ears), `ear`, `paw`, `hoof`, `claw`, `horn`, `muzzle`, `mane`, `brush` (tail brush). Add your own keys for `patches`. The classic `spec.palette` and `spec.head` are not used.

| Field | Unit | Default | Effect |
| --- | --- | --- | --- |
| `R` | height | 0.25 | head size |
| `line` | factor | from height, 0.62 to 1.15 | outline thickness |
| `lineC` | colour | dark coat | thin inner lines on paws and creases |
| `tint`, `tintFar` | `{ shade, shade2, rim }` | from `coat` | shade and light colours of the coat; of the far legs |
| `shadeOver`, `shadeOver2` | colour | `#bf8fb0`, `#dcb2c0` | soft shade laid over the body (set them for white or very dark coats) |
| `fat` | factor | 1 | trunk thickness |
| `width` | factor | 1 | how far apart the legs stand in depth |
| `stance` | factor | 1 | the same, for the feet only |
| `legs` | factor | 1 | leg thickness (`body.thick` counts too) |
| `neck0`, `neck1` | factor; R | 1; 0.62 | neck thickness at the body; at the head |
| `paw`, `toe`, `ankle` | height; factor; paw radii | 0.074; 1; 0.86 | paw size (times `body.paw`), toe length, ankle thickness |
| `claw` | factor | none | `1` shows claws; above 1 makes them longer |
| `hoof` | height | 0.044 | hoof size, with `body.foot: 'hoof'` |
| `cloven`, `hoofHigh`, `hoofWide` | flag; factor | off; 1.25; 1 | split hoof, its height and width |
| `socks` | `{ front, hind, color }`, part of the leg from the foot, 0 to 1 | none; colour `cream` | coloured lower legs. All paws take this colour |
| `legColor` | colour | coat | lower legs in another colour |
| `under` | `{ w, up, color, legs }`, chests | w 0.36, up 0, `cream` | pale belly; `legs: true` runs it down the legs |
| `bib` | `{ w, color }`, chests | w 0.50, `cream` | pale throat and chest |
| `saddle` | `{ from, to, deg, color }` | all needed | a patch on the back: `from`, `to` 0 hip to 1 shoulder, `deg` how far down the side |
| `crescent` | colour | none | a curved band low on the neck |
| `pattern` | `{ type: 'stripes', n, w, from, to, lean, full, fork, neck, neckFrom, wn, legs, tail }` | n 9, w 0.09 chests, 0.05 to 0.92, lean 0.03, neckFrom 0.34, wn 0.075 | stripes in `mark`; `neck` is a count; `full` runs them to the belly |
| `pattern` | `{ type: 'spots', size, rows: [[degrees down, count]] }` | size 0.055, `[[22,7],[48,6],[74,5]]` | spots in `mark` |
| `tail` | `{ r: [six radii], tip, under, brush, fluff }`, chests | r `[0.10, 0.085, 0.075, 0.07, 0.065, 0.05]` | tail shape, tip colour, colour under it, a tuft (`brush`), a feathery edge (`fluff`). Length is `body.tail` |
| `wool` | `{ n, r, neck: [places], line }` | 15, 0.20 chests, `[0.35, 0.5]` | scalloped outline with curls |
| `shaggy` | flag | off | no crease line at the thigh |
| `crest` | `{ n, h, from, color, bars, barC }` | 9, 0.26 chests, 0.22, `mane` or `mark` | upright mane on the neck; `bars` stripes it |
| `maneRings` | list of `{ u, r, n, spike, long, wide, seed, color }` | n 13, spike 0.26, long 0, wide 0.92 | rings of locks round the neck: `u` 0 to 1 along it, `r` in R |
| `collar` | `{ color, at, w, fit, bell, bellC }` | at 0.62, w 0.16 R, bell 0.26 R, gold | collar and bell; `bell: 0` for none |
| `scarf` | `{ color, at, dots }` | at 0.50 | neckerchief |
| `blanket` | `{ color, trim, dot, tassel, from, to, deg }` | from 0.26, to 0.74, deg 96 | a woven cloth over the back |

For a one-off shape there are functions: `behind(X)`, `fur(X)` (returns extra outline paths), `paint(X)` (clipped to the body), `collarUnder(X)`, `mane(X, inHead, state)`. Read `drawQuad` in `src-human/8-beast.js` before using them.

**Body numbers that change the drawing:** sizes, angles, `thick`, `neckThick`, `neckBend`, `tuck`, `paw`, `foot`, `hump`. **Ignored in `v2`:** `ear`, `mane`, `antlers`, `horns`, `pattern`, `tailWidth`. Use the `v2` fields instead.

## The head: `v2.head`

The head has its own axes: **f** forward, **u** up, **s** to the far side, with 1 = R. A point on the skull is `[lon, lat]` in degrees: `lon` 0 is straight ahead, positive goes to the far side, negative to the near side; `lat` is up.

| Field | Unit | Default | Effect |
| --- | --- | --- | --- |
| `yaw` | degrees | 44 | turn of the head: 90 is profile, 0 faces us. It stays between -20 and 80 |
| `seat` | `[f, u]`, R | `[0.30, 0.22]` | where the skull sits, measured from the end of the neck |
| `pitch`, `pitchK` | degrees; factor | 0; 1 | tilt added; how much the motion's head angle counts |
| `down` | degrees | 34 | below this the head tips down only partly (grazing) |
| `lookX` | -1 to 1 | 0.22 | where the pupils rest |
| `smile` | 0 to 1 | 0.5 | corners of the mouth |
| `lid` | 0 to 1 | 0 | eyes always partly closed |
| `coat` | colour | palette `coat` | a head in another colour |
| `skull` | list of balls `[f, u, s, r]` | `[[0, 0, 0, 1]]` | head shape; add two balls low and wide for cheeks |
| `ears` | see below | prick | |
| `muzzle` | see below | | |
| `nose` | `{ type, w, h, color, rim, f, up }` | `pad`, 0.24, 0.20, `#33202e`, f -0.03, up 0.62 | any other `type` (the files use `'hoof'`) draws two nostrils |
| `eyes` | see below | `c` needed | |
| `patches` | list of `{ color, pts: [[lon, lat, r, corner]] }` | none | face markings (name or colour), clipped to the head. Not mirrored: write both sides. `r` above 1 pushes a point outwards; `corner` 1 is sharp |
| `lines` | list of `{ pts: [[lon, lat, r]], w, color, one }` | w 0.09 R, `mark` | face stripes, mirrored unless `one: 1` |
| `cheek` | `{ n, r, spike, from, to, f, u, wide, color }` | 4, 1.02, 0.16, 24, -68, 0.05, 0, 1, coat | pointed fur down the jaw; `from`, `to` in degrees (name or colour) |
| `ruff` | one or a list of `{ r, f, u, n, spike, long, wide, seed, color, front }` | `r` needed; n 13, spike 0.26 | locks all round the head, in R; `front` draws over the skull |
| `tuft` | `{ n, len, w, f, color }` | 3, 0.25, 0.62, 0.12, coat | hair on the crown |
| `horns` | `{ size, points, lon, lat }` | 1, 3, 58, 58 | antlers (`points` 1 to 3 side tines), colour `palette.horn`. Curved or straight horns are not drawn |
| `crownWool` | colour | none | a woolly top-knot |
| `chin` | `true` or colour | | lower jaw colour (`true` = `cream`) |
| `end` | `{ color, size, back, drop }` | 1, 0, 0.55 | coloured tip of a long muzzle (name or colour) |
| `whiskers` | `1` or colour | none | |
| `teeth` | size | none | fangs, seen when the mouth opens |
| `freckles` | colour | none | whisker dots |
| `lip` | `{ w }` | 4 | mouth line thickness |
| `back`, `paint`, `front` | functions `(H, state, C)` | | your own drawing behind, on, or in front of the head |

`ears`: `{ type, lon, lat, out, len, w, dir: [f, u, s], face, color, inner, fur, tip, tipC, fold, shut }`. `type` is `prick` (default), `round`, `leaf`, `flop` or `none`. Defaults: `lon` 50, `lat` 48, `out` 0.92 (R from the centre), `len` 0.7 R, `w` 0.32 R, `dir` `[-0.1, 0.9, 0.42]` (where the ear points). `fur` draws three strokes inside, `tip` colours that part of the end (0 to 1), `fold` bends it over at that point, `shut` hides the inside. For two different ears write `{ near: {...}, far: {...} }`, and give both.

`muzzle`: `len` 1.2 (tip, in f), `w0` 0.46 and `w1` 0.34 (radius at root and tip), `u0` -0.28 and `u1` -0.30 (height at root and tip), `wide` 0.10 (half the gap between its two sides), `gape` 30 (degrees the jaw opens), `short` 0.75 (jaw length).
- Short muzzle (dog, cat, bear), the default: `color`, `bridge` (a band of colour up the nose), `pads` (`0` for no whisker pads).
- Long muzzle (`long: 1`, grazers): one form with the skull. Colour its tip with `head.end`; `color` and `bridge` have no effect.

`eyes`: `{ c: [dark, mid, bright], lon, lat, w, h, r, min, iris, pupil, slit, patch, mark, liner, brow }`. Defaults: `lon` 31, `lat` 8, `w` 21, `h` 24 (100 = R), `iris` 1.15, `pupil` 0.55, `min` 0.10 (an eye turned further away than this is hidden). `slit` below 1 makes a narrow pupil. `patch`, `mark` (a pale stroke under the eye) and `liner` take a name or colour. `brow`: `{ up, tilt, w, color }` (24, 0, 8) or `{ fur: colour, up }`; leave it out for none.

## The six other bodies

These read only the fields below. `palette`, `tint` and `line` work in all of them. Colours in `palette` are all needed unless marked optional.

| Body | `palette` | `v2` fields (default) |
| --- | --- | --- |
| elephant | `coat inner tusk nail tuft mouth`, `eye: [3]` | `line` (1.15), `ear` size in head sizes (1.5), `tusk` size (1; `0` also gives 1), `freckle` colour, `blanket`, `head: { R: 0.50, yaw: 50, pitch: 10 }` (here `R` is times `body.head`) |
| monkey | `coat belly skin fruit vine`, optional `tip`, plus names your head uses | `line` (0.78), `head`: all the head fields above, with `R` 0.62 times `body.head`, `yaw` 38, `seat` `[0.34, 0.62]` |
| eagle | `coat flight second band head tail beak`, optional `browC` | `line` (0.80), bird head: `R` 0.62 times `body.head`, `yaw` 40 |
| songbird | `coat wing flight bar breast belly head beak leg` | `line` (0.60), bird head: `R` 12.6 px, `yaw` 36 |
| frog | `coat mark belly web tongue`, `eye: [3]`, optional `stripe` | `line` (0.62), `spots: [[x, y, r]]` in body lengths. No head object; sizes come from `body` |
| snake | `coat mark edge belly tongue` | `line` (0.72), `fat` (1.25), `headLen` (1.35 times `body.head`), `pattern: { every, width, from }` (**needed**: gap between saddles and first one as parts of the length; width as a part of the gap), `head`: the head fields above, `yaw` 52 (`pitch` is ignored) |

**Bird head** (eagle, songbird) is its own, smaller set: `R`, `yaw`, `pitch`, `coat` (default `palette.head`), `skull` (extra balls added to the round skull), `beak: { len: 0.9, w: 0.36, h: 0.34, u: -0.12, hook }`, `crest: { n: 3, len: 0.5, a0: 66, a1: 138, color }`, `ruff`, `patches`, `lines`, `blush` (a colour), `eyes: { c, lon: 38, lat: 8, w: 19, h: 22, min: 0.12, iris: 1.2, pupil: 0.6, brow }` where `brow` is a line thickness.

`bird.js` is built differently: the motion is in the same file. In your copy, change the name everywhere it is `'bird'` (the spec `name`, the `name` in the object and the key on the last line).

## Check it

**1. Draw it** and look.

```bash
node tools/beast.cjs out.png fox "stand:0.6,walk(to=900):1.2" --zoom=-5,55,260 --cols=2 --w=520 --h=420
```

`beast.cjs` loads `extras/puppets/` only; for a puppet in a film's folder use `check` and `sheet` (step 3). `state:seconds` is one picture. `--zoom=dx,dy,size` crops a window `size` stage px wide, centred `dx` right of the animal and `dy` above the ground; it follows a moving animal. Raise `dy` and `size` for big animals. `--left` faces it the other way. Several lines for one picture: `"sit;+0.5 bark:2.2"`.

Then draw the fast gaits and the postures: `"trot(to=900):1.0,gallop(to=2000):0.9,sit:2,lie:2,bark:0.5"` (only states this animal has; a bird flies, a snake slithers).

Look for:
- Paws or hooves: all there, toes forward, the right colour.
- Both eyes: visible, not cut by the muzzle or an ear.
- Muzzle: long enough, nose on its tip, mouth line under it.
- Feet on the ground line, not sunk or floating; the planted ones stay put from frame to frame.
- Walk and run: no gap where a leg or the neck joins, no coat colour poking through.

**2. Test it.**

```bash
node --test tests/animals-v2.test.cjs
```

It draws every state of each animal it selects, at four moments, and fails on broken numbers or a nearly empty picture. It selects every puppet that reports `look: 'v2'`; any animal with a `v2` block does that by itself.

**3. Film it.**

```bash
node tools/check.cjs films/<folder>        # or a single file.char
node tools/sheet.cjs films/<folder> s.png --n=14 --from=2 --to=2.7
```

```
film "fox check" 6s
stage width=1280 ground=610 scale=80
puppet Red = fox at 250
0.2 Red: walk(to=600)
+0  Red: trot(to=950)
+0  Red: sit()
```

After adding an animal to the library, add its line to the roster in `tools/characters.cjs` and run `npm run characters`.

## Common faults

| You see | Change |
| --- | --- |
| Error about `eyes`, `c`, `palette` or `pitchK` | add `v2.head.eyes.c`, `v2.palette`, `v2.head` |
| Head too big or small | `v2.R` |
| Head floats off the neck, or is buried in it | `head.seat` |
| Neck too thick or too thin at the head | `neck1`; at the body `neck0` or `body.neckThick` |
| Face too side-on, far eye missing | lower `head.yaw`, or raise `eyes.lon` a little and check again |
| Face too frontal, muzzle looks short | raise `head.yaw` or `muzzle.len` |
| Muzzle covers an eye | raise `eyes.lat`, or lower `muzzle.u0` |
| Ears sit wrong, or lie inside the head | `ears.lon`, `ears.lat`, `ears.out`, `ears.dir` |
| Antlers or ears set in `body` do not appear | use `head.horns` and `head.ears` |
| Paws too big or small | `v2.paw` (hooves: `v2.hoof`) |
| Legs like sticks, or like logs | `v2.legs` or `body.thick` |
| Legs hidden behind each other | `width` or `stance` |
| Outline too heavy or faint | `line` |
| Coat looks grey or muddy in shade | `tint.shade`, `shadeOver`, `shadeOver2` |
| White or dark animal loses its form | `tint`, `tintFar`, `lineC` |
| Paws are cream when only the front has socks | set `socks.color`, or leave `socks` out and use `palette.paw` |
| A marking is missing | `color` names a key that is not in `palette`, or the points are on the far side (positive `lon`) |
| Test does not list your animal | it needs `look: 'v2'` and a `v2` block, and its file in `extras/puppets/` |
| A field does nothing | check the spelling against the tables: unknown fields are ignored in silence. Some files carry `muzzle.chin`, `head.blush` (four legs) and `lip.color`, which also do nothing |

## Make it memorable

One strong silhouette, three or four colours, one signature detail. Then look at the picture before you say it is done.
