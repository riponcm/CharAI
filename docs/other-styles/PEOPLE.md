# Make a new-look person

One small data file is one person. You choose sizes, colours, face, hair and clothes by name; the engine draws the
body, the hands and the feet, and moves them. The same file works in every film. The line `look: 'v2'` in the file
is what selects the new look; the classic format (hand-drawn SVG paths) is in [CHARACTER.md](CHARACTER.md).

```bash
node tools/skincheck.cjs characters/modern/ada.js                                   # errors tell you what to write
node tools/look.cjs ada.png ada stand:0,walk:1.45,run:1.6 --px=400       # a picture: look at it, then fix
```

In the picture command, `walk:1.45` means "walking, seen at second 1.45", and `--px` is the size in pixels per metre.

Copy the code below into a new file `characters/modern/ada.js`, change `name` to match the file name, and edit the values. Leave out anything you do not need.

```js
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ada', look: 'v2',
    body: { height: 1.68, weight: 0.2 },
    motion: { weight: 0.3, energy: 0.5, age: 'adult' },
    skin: '#d99a72',
    face: { eyes: { color: 'green' } },
    hair: { style: 'ponytail', color: '#5a2f1c' },
    wear: { top: { color: '#d8433f', sleeves: 1.8 }, legs: { color: '#46558a' } },
    shoes: { style: 'sneaker', color: '#f2b63c' },
  };
});
```

To vary someone who exists, write only the differences: `{ name: 'ada2', extends: 'ada', hair: { color: '#222038' } }`.

Want a simple line figure instead? See [STICK.md](STICK.md).

## body: real sizes

| Field | Range | Meaning |
| --- | --- | --- |
| `height` | 0.7 to 2.2 | metres. Below about 1.45 the head grows and the legs shorten, as in a child: 1.0 is about 4 years, 1.2 about 7, 1.4 about 11 |
| `weight` | 0 to 1 | 0 slim, 0.2 average, 0.5 stout, 1 very heavy with a big belly. For stout without a paunch add `belly: 0` |
| `head` `legs` `arms` `neck` `shoulders` `hips` `hands` `feet` | about 0.85 to 1.15 | multipliers, 1 = normal. Change one or two, not all: `legs`, `neck` and `head` share the same height |
| `muscle` `belly` `bust` `hunch` | 0 to 1 | extra on top; `belly` follows `weight` if you leave it out; `hunch` rounds the back and pushes the head forward. Leave it at 0 for most people; 0.2 old, 0.4 very old, 1 a hunched monster. Everyone stands upright by default: ear, shoulder, hip, knee and ankle on one line |

`motion` changes how they move: `weight` 0 to 1 (light or heavy steps), `energy` 0 to 1, `age` `child`, `adult` or `elder` (for a teenager write `adult` with `energy: 0.8`).

## face, hair, hat

| Field | Write |
| --- | --- |
| `skin` | one colour; shade, light and nails follow from it |
| `face.eyes` | `{ color, w, h }`: `brown blue green grey amber violet black`; `w` 0.215, `h` 0.265 normal; 0.235 and 0.285 for a child; 0.175 and 0.215 for small eyes |
| `face.nose` | 0 = a small shadow, 12 to 28 = a round nose of that size, or `{ bridge: true }` |
| `face.jaw` `chin` `cheek` | `jaw` 0.46 pointed, 0.54 normal, 0.70 square. `chin` 0.90 short, 0.985 normal, 1.08 long. `cheek` 0.84 hollow, 0.92 normal, 1.03 round |
| `face.smile` | the resting mouth: -1 sour, 0 calm, 0.8 cheerful. `face(happy)` and other moods in a script still work on top |
| `face.brow` | `{ t, c, tilt }`: thickness 5 thin to 13 bushy, colour, and slant: -0.9 cross, 0.6 worried |
| `face` extras | `lips: '#b8433f'`, `glasses: '#2fb3a4'`, `earrings: '#f2b63c'`, `beardColor: '#e4e2dc'`; `beard: 'full'`, `'goatee'` or `'stubble'`; `blush` (0 none, 1 normal); write `true` for `lashes`, `freckles`, `cheekLines` (small blush strokes), `wrinkles`, `moustache` |
| `face.mask` | `{ type, color }`: `domino` (hero eye mask), `ninja` (cloth over nose and mouth, forehead band), `cowl` (smooth hood with a crescent ridge on the brow in `trim`; hides the hair), `bandana`, `half` (one side), `visorband`. The eyes stay visible |
| `face.ears` `horns` | `ears`: `elf long goblin` (instead of the human ears), `cat wolf fox bunny` (on top, in `earColor`, default the hair colour). `horns`: `small curved ram oni antennae`, with `hornColor` |
| `face` marks | `true` for `fangs`, `tusks`, `scar`, `stitches`, `bags` (tired eyes); `paint: { type, color }` with `stripes bar dots star`, or a forehead mark: `tilak` (three lines, `dot` adds a round mark) and `naam` (a U, `dot` is the line inside); a colour or `true` for `eyepatch`, `sunglasses`, `monocle`, `pipe` (unlit), `halo`, `gem` (on the forehead), `bindi`, `tikka` (a jewel in the parting), `nosering` |
| `face.eyes` extras | `white` (colour of the eye white), `slit` 0.2 to 1 (narrow pupil), `glow` `true` or a colour (bright, no pupil) |
| more beards | `beard: 'long'` (to the chest) or `'braided'`; `moustache: 'curl'` or `'big'` |
| `face.kind` | another head: `skull pumpkin robot sack alien mummy ghost`, with `color`, `glow`; robot also `screen`, `shape: 'dome'`. They blink, look and talk; hair is not drawn. Give `skin` the head's colour so neck and hands match |
| `face.beast` | an animal's head: the `head` fields of [ANIMALS-V2.md](ANIMALS-V2.md) (`ears muzzle nose eyes patches`...) plus `palette: { coat, cream, inner, mark }` and `size` |
| `hair.style` | `bald`, `balding` (bare on top, hair round the sides), `short` (tousled), `spiky` (stiff points), `curly` (a big cloud), `bob` (chin length), `long`, `ponytail`, `bun`, `afro`, `pigtails`, `highpony` (a bunch high on the crown), `braid` (one plait over the shoulder), `wavy` (long loose waves), `locs`, `buzz`, `wisp` (a baby's curl), `quiff`, `chignon` (swept up, low knot), `snakes` (little friendly ones), `bowl`, `topknot`, `sidecut`, `flame` (`tie` is the second colour), `drill` (ringlets), `heroic` (big swept-back spikes), `twintails` (`length` 1.1 to 2.6), `odango` (two buns), `mohawk`, `sage` (a high bun with a ring of beads, loose hair behind), `jata` (matted ropes swept into a coiled knot); with `color`, `fringe` (`full side short none`), `cowlick` (`true`: one unruly tuft; on `short` the whole head is tousled), `length` (`long`, `wavy`, `braid`, `locs`: 1.1 to 2.6), `tie` (colour of the bands and beads) |
| `hat` | `{ type, color, band }`: `beanie cap sunhat headband chef peaked` (captain's cap; `peak` is the colour of its shade) `beret flatcap widehat` (a lady's wide hat; add `feather: '#f2c14e'`) `headphones bow`. One per person |

Costume hats (`hat: { type, ... }`; every one has a default `color`):

| `type` | Extra fields |
| --- | --- |
| `wizard` (also a witch's hat) | `band`, `trim` (buckle), `stars: '#f2c14e'` |
| `hood` (covers the hair) | `trim` (edge), `shadow: true` darkens the face, `point` 0 to 1 |
| `horned`, `kabuto`, `fire` | `trim` (horns, crest, badge); `band` on `horned` |
| `knight`, `galea` | `plume` |
| `cowboy`, `fedora`, `tophat`, `tricorn` | `band`, `trim`; `badge: true` puts a skull on the `tricorn` |
| `robin`, `deerstalker`, `santa`, `gnome`, `police` | `feather` (`robin`), `band` (check lines, fur, cap band), `trim` |
| `crown`, `tiara`, `circlet`, `laurel` | `gem`; `trim` (side stones of the `crown`) |
| `nemes`, `turban` | `stripe` and `cobra: true` (`nemes`); `gem`, `band`, `trim`, `feather`, `plain: true` for no jewel (`turban`) |
| `goggles`, `visor`, `bubble`, `jet` | `on: true` (goggles over the eyes), `lens`, `band`, `trim` |

## wear and shoes

Lengths run down the limb, for tops as well: 0 is the hip (or shoulder), 1 the knee (or elbow), 2 the ankle (or wrist).
Where only a name is given below (`belt`, `scarf`, `apron`...), write a colour: `belt: '#6b3b2c'`.

| Garment | Fields |
| --- | --- |
| `top` | `color`, `sleeves` (0 none, 0.6 T-shirt, 1.35 rolled up, 1.8 long), `length` (0.1 tucked in, for slim people only; 0.35 jumper or T-shirt worn loose, 0.6 coat, 1.2 long coat or dress), `loose` (0 to 3), `flare` (0 to 4, widens the hem), `collar` (`round flat turtle hood none`), `trim` (collar and cuff colour), `cuff` (`true` or a colour: a folded sleeve end), `buttons` (2 to 4), `pockets`, `stripes: '#264270'`, `pattern` (`dots check flowers`, drawn in `trim`), `hem` (a coloured band round the bottom of a coat or dress), `number: '7'` (on the chest). A coat: `length: 0.6` or more with `lapel: true`, `under: '#f4f0e4'` (the shirt showing at the neck) and `double: true` (two rows of brass buttons) or `buttons` |
| `legs` | `type` (`trousers`, the default, or `skirt`), `color`, `length` (0.6 shorts, 1.2 breeches, 1.85 full, 1.95 the longest), `wide` (0 slim to 2 baggy), `cuff` (`true` or a colour: turned-up ends), `pattern` (`check flowers`, drawn in `trim`) |
| over the top | `vest` (a waistcoat over the `top`, which becomes the shirt), `shawl`, `apron`, `cape`, `scarf`, `tie`, `bowtie`, `necklace`, `gloves`, `backpack`: a colour each. A scarf can be `{ color, length, stripe }`: `length` 1 to the chest, 1.7 to the belt; `stripe` is the colour of its end bands |
| carried | `cane: true` or a wood colour (walks with the opposite foot by itself), `sword: true` (a wooden toy sword on the back) |
| in the hand | `hold: 'staff'` or `{ type, color, hand, gem, blade }`: `staff pole trident spear scythe crook broom` (stand on the ground and walk along), `wand sword katana hammer axe torch bolt magnifier book mic clipboard coffee flask cards phone bow guitar lantern kettle shield skateboard`. `hand` is `far` (the default, best) or `near`; `gem` is the second colour (gem, star, sword guard, torch bowl, hammer handle, bristles), `blade` the metal. A busy hand passes it to the other one; when both are busy it is put away for a moment |
| on the back | `back: 'sword'` or `{ type, color, gem }`: `sword katana shield axe bow guitar surfboard jetpack quiver`; `wings: { type, color, size }`: `angel bat fairy mech`, `size` 0.5 to 1.6; `tail: { type, color, tip }`: `cat wolf fox devil dragon monkey` |
| other bodies | `lower`: `legs` (default), `fish` (mermaid), `smoke` (genie) or `ghost`, with `lowerColor` and `lowerTrim` (leave out `legs` and `shoes`; a `ghost` with no `top` is one sheet). `machine: { color, joint, trim }` is a robot body, `{ color, trim, light: true }` a smooth android with glowing seams. `scales: '#3f8f5a'` puts a scale pattern on bare skin or the fish tail |
| more | `socks: '#f4f1e6'` or `{ color, length }` (0.62 up to the calf, 0.9 to the knee), `bib` (dungarees; same colour as `legs`), `belt`, `braces`, `cape: { color, length }` (0.5 to the waist, 0.9 to the calf), `strap: { color, bag: '#c98a4b' }` (a shoulder bag; `bag` is its colour) |
| `shoes` | `'bare'` or `{ style, color, sole, cuff }`: `sneaker shoe slipper boot sandal chappal cowboy tall curl plated wrap` (`chappal` an open sandal that shows the foot, `cowboy` heel and stitching, `tall` knee boot, `curl` curled toe with a bell, `plated` armour boot, `wrap` cloth wraps) |

A dress is one long `top`, not a top and a skirt: `length` 1.1 to the knee or 1.75 for a gown to the floor, `flare` 1 to 2, with
`legs: { color, length: 0.4 }` in the same colour underneath. A `belt` marks the waist.

**Shoulders join by themselves.** The engine draws the arm as part of the body in every garment: a shirt runs into its sleeve, a bare arm comes out of an armhole, and scarves, lapels, hoods and fur lie on top. Nothing to set. If you add a new garment to the engine, use `joinedSleeve`, `armhole` or `overShoulders` in `src/modern/6-joint.js`; never lay an outlined tube over the body. Look at the shoulders up close, front and side, with the arms down and raised.

## Costume clothes

| Field | Write |
| --- | --- |
| `top` extras | `bell: 0..2` (sleeves widen like robe sleeves), `ragged: true` (torn hem), `emblem: { type, color, back }` on the chest: `star bolt heart moon sun flame paw gear cross shield skull diamond ankh`; `back`: `disc` or `shield` behind it |
| `armor` | `{ color, trim, style, parts }`; `style`: `plate lamellar leather scifi gold`; `parts` (all by default): `chest shoulders bracers belt tassets greaves` |
| `suit` | `{ color, trim, pack }`: space suit rings, chest box, backpack; give `top` and `legs` the same colour and add `gloves` |
| `robe` | `{ color, trim, open, length, ragged, bell }`: long coat or robe over the top; `open: false` closes it; `length: 1` is a lab coat (no wide sleeves) |
| `kimono`, `toga` | `kimono: { color, trim, belt }` (replaces the `top`); `toga: '#f4f0e6'` over one shoulder (add a sleeveless `top`) |
| Indian dress | `legs: { type: 'dhoti', color, length, wide }` (bare chest, or a shirt with `length` 0.6 or more over it); `drape: '#e8722a'` over one shoulder of a bare chest, knotted at the hip; `sari: { color, trim }` with a short `top` (`length: 0.1`, `sleeves: 0.6`) and `legs: { type: 'skirt', color, length: 1.9, hem }` in the same colours; `dupatta: { color, trim }` a long scarf across the chest, both ends behind; `bangles: { color, trim }`; `beads: '#7a3b22'` (neck, arm and wrist; `neck`, `arms`, `wrists: false` leaves some out). They greet with the action `namaste` |
| collars | `ruff`, `highcollar` (stands behind the head), `furcollar`: a colour |
| worn on top | `sash`, `bandolier`, `lanyard`: a colour; `pendant: { color, shape }`; `medal: true`; `badge: 'star'` or `'shield'`; `stethoscope: true` |
| whole body | `bones: '#f4f0e4'` (on dark clothes), `wraps: '#e8dcc0'` (mummy bandages), `patches`, `fur` (tufts at neck, wrists and shins): a colour |

## Crowns, many arms, gods and epic heroes

| Field | Write |
| --- | --- |
| `hat` | `{ type: 'mukut', color, gem, trim, tall: 0.6..1.6, feather: true, rays: true }`: a tall tiered crown; `feather` is a peacock feather, `rays` a sunburst |
| `hair` | `style: 'curls'` (soft shoulder-length curls); on any style `feather: true`, `moon: true`, `stream: true` (water from the knot), `flowers: '#c22f3a'` (round a bun) |
| `face` | `thirdeye: true`; `heads: 2` (two more faces beside the first); `aura: { color, rays: true }` (a disc of light behind the head); `vanara: '#f8d6a6'` (the pale mouth area of a monkey hero on a human face) |
| `face.beast` | an elephant head: `trunk: { side: 'far', len: 1 }`, `tusks: { color, broken: 'near' }`, `ears: { type: 'fan' }`, `palette: { coat, inner }` |
| `wear.arms` | `4`, `6`, `8` or `10`, or `{ back: ['discus', { hold: { type: 'lotus', color }, side: 'far' }, { pose: 'bless' }] }`: more arms from behind the shoulders, in pairs. `pose`: `soft bless give low` |
| `hold` (and in the extra hands) | `mace discus conch lotus flute veena rosary scripture sweets goldpot drum plough sabre`, and everything above |
| `wear` | `garland: { color, second, length }` (0.5 chest, 1 hips, 2 knees), `snake: { color }`, `stole: { color, trim }`, `waistcloth: { color, trim }` (over a dhoti), `anklets: { color }`; `drape: { color, pattern: 'tiger' }`; `legs.pattern`: `tiger` or `leopard` |

Actions: `namaste`, `bless` (a raised open hand), `meditate` (sits down cross-legged and stays), `playflute`. They are drawn for the new look; on classic characters they look wrong. People pray to many of these figures: keep them calm and dignified, no blood, and design your own from the traditional signs instead of tracing a picture.

## Hats, coats and things from American stories

Any person can wear these. Working examples: `characters/modern/unclesam.js`, `characters/modern/ladyliberty.js`, `characters/modern/tinwoodman.js`, `characters/modern/quarterback.js`, `characters/modern/starshield.js`.

| Field | Write |
| --- | --- |
| `hat.type` | `tophat` (`stripe`, `stars: true`, `tall: 0.8..1.4`), `liberty` (rayed crown), `straw` (`ragged: true`), `bonnet`, `funnel`, `pot`, `football` (`stripe`), `aviator`, `bandana` (`pattern: 'dots'`, `knot: 'front'`), `headwrap`, `diner`, `sailor`, `hero` (`fins: true` or `'wings'`, `lens: '#ff9a2e'` for goggles), `powered` (a helmet with a raised visor) |
| `face` | `beard: 'chin'` (no moustache) or `'point'`; `beardLength: 1..2.6` makes a `'long'` beard longer; `kind: 'none'` (no head: `collar`, `mist`, `embers`), `'tin'`, `'sack'` (with `painted: true, straw: true`); `beast: { type: 'ape' }` or `'moth'` |
| `hair.style` | `queue` (rolled and tied), `twinbraids`, `balding` with a `length` |
| cloth | `top.pattern` or `legs.pattern`: `stripes pinstripes gingham plaid` (the second colour is `trim`); `top.chevron`: a colour; `legs.pleats: true` on a skirt |
| `legs.waist: true` | a straight waist at the belt. Use it when the shirt is tucked in (`top.length` 0.15 or less) or the chest is bare; without it the trousers rise in a dome |
| coats and extras | `tailcoat: { color, under, facings, cuffs, buttons, frock }`, `cravat`, `jabot`, `fringe`, `chaps`, `pads: true` (sports shoulders), `straw: true` (at the hems), `pouch: { color }`, `medals: 3`, `watchchain`, `tattoo: { color, type: 'anchor' }` or `'star'` |
| whole body | `hero: { color, second, style }` (`panels scales plates`), `flightarmor: { color, trim, glow }`, `machine: { tin: true, heart }`, `cracks: '#ff9a2e'` (glowing), `fur: { color, full: true }`, `wings: { type: 'moth' }` |
| `hold` | `tablet pumpkin lasso basket umbrella paintbrush fishingrod kite sack football basketball baseball bat ballglove pompoms coffeepot tray trumpet wrench starshield spyglass parchment handkerchief longaxe steelhammer`; `umbrella` takes `open: true`, `tray` takes `load: 'burger'`, `'milkshake'` or `'both'` |
| `hold.raise: true` | the thing is held high, like a torch: `hold: { type: 'torch', hand: 'far', raise: true }` |
| `hold2` | a second thing for the other hand |

Actions: `dribble(for=3)` with a `basketball`, `throwball()` with a football, baseball or basketball, `playtrumpet(for=3)` with a `trumpet`. Real people from history deserve care: draw them warm and dignified, not as caricatures, and do not invent quotes for them.

## In a script

Size on screen: a person is about `height` x `scale` x 3 pixels tall (hat extra), so someone 1.7 m tall at `stage ... scale=80` is about 410 px. `stage width=1280 ground=610 scale=80` suits most adults, `scale=95` a child.

These people understand the whole script language, and a few things the classic characters do not:

- `turn(to=front)` faces the camera, `turn(to=threequarter)` goes half way, `turn(to=side)` comes back. Clapping, folded arms, hands on hips, singing and waving read best from the front. Bowing, pointing and looking around read best from the side.
- `turn(to=back)` shows the back, `turn(to=backquarter)` the back at an angle. See "Seen from behind" below.
- `walk(to=1300)` followed by `+0 ... run(to=3000)` speeds up in mid-stride.
- Hair, capes, aprons and skirts swing by themselves.

### Seen from behind

```
1.0  Nora: turn(to=back)                  # the back of the head, the back of the clothes, heels, no face
+1.5 Nora: walk(view=back, far=4)         # walks straight away from the camera, 4 metres
+0.5 Nora: turn(to=front)                 # far away, she turns round to us
+1   Nora: run(view=front, far=4)         # and comes back
+0.5 Nora: walk(to=1400, view=backquarter)  # away at an angle, to a place
```

| Write | What happens |
| --- | --- |
| `turn(to=back)`, `turn(to=backquarter)` | she shows her back and stays like that until the next `turn`, walk, run or action with a partner. `turn(to=front)`, `threequarter` and `side` come back |
| `turn()` or `turn(to=round)` | face the other way, as always. Classic characters also do this for `turn(to=back)` |
| `walk(view=back, far=4)`, `run(view=back, far=8)` | straight away from the camera. `far` is the distance in metres (left out: 3 for a walk, 6 for a run). `to` is not needed; with it she also drifts sideways to that place |
| `walk(view=front, far=4)`, `run(view=front)` | toward the camera: back to the line where people stand, or up to 4.5 metres in front of it |
| `walk(to=900, view=backquarter)` | away and to the side at once; `to` is needed |

The speed is the usual one (a walk about 1.3 metres a second), the steps are the usual steps, and the feet do not slide. She gets smaller with the distance and her feet rise toward the horizon. Whatever she does next happens at that distance, until she walks back with `view=front`. A person farther away is drawn behind the others.

The body moves as in life: each hand swings against the leg of its side, the forward hand is higher, the hip over the standing foot goes up, the shoulders tilt the other way, and the weight moves a little over that foot. A hand that is busy (it waves, carries something or leans on a stick) does not join in; the other one still swings.

**The horizon must fit your picture.** Without help it is 0.9 metres above the floor. If your scenery has its own, give it in pixels from the top: `stage ground=600 scale=100 horizon=430`, or `horizon` in a set file. If people seem to climb into the air, the horizon is too high for the scenery.

Holding the view also works with the other actions: `wave`, `sit`, `clap` and so on are drawn from behind too. What the hands do in front of the body is then hidden by the body, as in life.

**Your own people need nothing new.** Hair styles, hats, collars, hoods, capes, bags, robes, skirts, aprons, numbers on shirts and tails all have a back. If a costume has a part with no back of its own, the plain cloth shows there instead. To look at someone: `node tools/look.cjs out.png nora idle:1 --view=back`.

An action file in `src/actions/` can say where its hands go in depth with `depth: { ... }`, each 0 to 1: `cross` (folded arms), `hips`, `in` (hands meet in the middle), `out` (spread), `face` (hands on the cheeks), `top` (the crown of the head), `palms` (hands pressed flat together, fingers up), `off` (a raised hand stays beside the face instead of covering it).

## Clapping, and holding with both hands

`clap(times=4, beat=0.34)`: the palms open and meet. Give each person in a crowd another `beat` (0.28 to 0.42) and start, or they
clap like one machine. Someone who carries a thing puts it away first and takes it back afterwards.

Whatever is in `wear.hold` sits inside the closed fist, in every view. Three actions take it in both hands:

| Action | What happens |
| --- | --- |
| `ready(for=2)` | the sword, axe, staff or broom held ready across the body |
| `swing(times=1, hands=2)` | up over the shoulder, then a blow; it lands 0.7 s after the start for someone small and quick, 0.8 to 0.9 s for most, up to 1.2 s for the heavy and the old. `hands=1` for one hand |
| `sweep(for=3)` | sweeps the floor; needs a broom or another long stick |

They work with `staff pole trident spear scythe crook broom sword katana sabre hammer axe mace`. With empty hands the person mimes it;
a kettle, a book or a shield stays where it was. In your own action ask for it in `depth`, as `src/actions/ready.js` does:
`depth: { two: 1, rod: { x, y, a, gap, butt, hands } }`. `x`, `y`: the middle between the hands, forward of and above the shoulders, in
body heights; `a`: the tilt in degrees, 0 upright, 90 pointing forward; `gap`: between the hands; `butt`: how much sticks out below.
The arms never stretch, and the stick keeps clear of the face by itself.

## Make someone people remember

- **A clear silhouette.** Decide one strong shape first: round, tall and thin, tiny with a huge hat.
- **Three or four colours**, one of them bright and used twice (shoes and strap, scarf and hat). Keep the skin, the top
  and the legs clearly different from each other in lightness.
- **One signature item**: a yellow coat, a headband, a striped jersey.
- **Look at the picture you made** before you say it is done: can you see both eyes, both hands and both feet, does anything
  poke through, do neighbouring colours separate?

Hands and feet are the same for everybody on purpose; only their size changes. Do not try to draw them.
