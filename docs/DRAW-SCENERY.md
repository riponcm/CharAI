# Draw a background or an object

Is the place or the thing you need not there? Draw it. A background and an object are a few lines of text in the script, with simple shapes and ready trees, hills and water. You need no picture file, and the evening light, the camera and the depth work by themselves.

First look what is ready:

| Ready places | `beach` `grove` (forest) `courtyard` (village) `river` `kailash` (snow mountain) `svarga` (heaven) `ocean` `sea` `deep` (under water) `street` (city) `room` (indoors) |
| --- | --- |
| Ready things | `car` `taxi` `van` `fire` `smoke` `lamp` `bench` |

Every place can be `day`, `evening` or `night`: `place street night`.

## The numbers
- **y = 0 is the line under the feet.** Up is negative: `-500` is half a person high. `y = 100` is nearer to the camera than the feet.
- **x = 0 is the middle.** The picture is 1920 wide at normal zoom.
- **571 is one metre.** A grown-up is about 1000 tall, a child 700. A door is 1150 high, a table 430, a house with one floor about 1800, a street lamp 1800.

## A background
```
film "The farm"
place farm day

design mill {
  colors(main=#F4EBDD, second=#B5533C)
  path("M-190 0 L-120 -900 L120 -900 L190 0 Z", fill=main)
  path("M-150 -890 L0 -1080 L150 -890 Z", fill=second)
  box(-50, -260, 100, 260, fill=second)
}

scenery farm {
  sky(#8CC8EA, #D9EEF0, #FFF4D6)
  sky(#8A6FA8, #F2A08A, #FFD48A, at=evening)

  layer(0.1)
  cloud(-1100, -1050, 520, 120, times=4, gap=700, mix=0.7)

  layer(0.25)
  mountains(-300, 480, fill=#C6D3EA, second=#9AAAD0)

  layer(0.5)
  hills(-270, 170, fill=#A9C98B, trees=#6F9F68)
  use(mill, 560, -330, size=0.5)

  layer(1)
  ground(-230, fill=#9CBF63, edge=#C6D98A)
  tree(-860, -170)
  tree(1500, -180, size=0.9)
  bush(-1250, -150, size=0.6)
  grass(-190, 500)
  flowers(-150, 500, second=#F2A7B8)

  layer(front)
  grass(70, 190, many=50, size=1.3)
}

actor Nila { who = cartoon nila, x = -250 }
actor Gus  { who = cartoon gus,  x = 250, facing = left }

scene "Morning" {
  0.3  Nila: wave(at=Gus), say("Good morning, Gus!")
  then Gus: nod(emotion=happy)
}
```
Write it from the back to the front, as a painter does.

**1. The sky.** Two or three colours, from the top to the bottom. One line for the day, one with `at=evening` and one with `at=night` if you want them; without them the engine has good ones. The sun, the moon and the stars come by themselves. For a room: `sky(cream, cream, sun=no, stars=no)`.

**2. The layers.** `layer(0.3)` begins a layer, and everything after it belongs to it. The number says how far away it is and how fast it moves with the camera:

| `layer(...)` | What belongs there | Size of a house |
| --- | --- | --- |
| `0.1` | clouds | |
| `0.25` | mountains, the far city | 0.25 |
| `0.5` | hills, the far side of the water, boats | 0.4 |
| `0.75` | the other side of a square | 0.7 |
| `1` | the ground, houses behind the people, trees, lamps | 1 |
| `front` | grass and stones close to the camera, in front of the people. Only the strip from `y = 40` to `y = 110` is in the picture at normal zoom, down to 200 from far away; what stands lower is never seen | 1.5 |

This is what gives depth. Three or four layers are enough.

**3. Things in a layer.**

| Word | What it draws |
| --- | --- |
| `ground(-200, fill=#9CBF63)` | the floor, from this height down to the bottom of the picture. `edge=` colour of its far edge, `bumps=0` quite flat, `spots=0` without spots |
| `water(-300, fill=#5FA3C0)` | water with moving light |
| `hills(-270, 170, fill=..., trees=...)` | soft hills: where they stand, how high, and with a colour in `trees=` a forest on them |
| `mountains(-300, 500, fill=..., second=...)` | mountains with a light and a dark side |
| `tree(x, y)` `pine(x, y)` `bush(x, y)` | `size=`, for a tree also `fill=` and `trunk=` |
| `rock(x, y, width, height)` `cloud(x, y, width, height)` | |
| `grass(from, to)` `flowers(from, to)` | between these two heights; `many=` how many, `size=`, `fill=` and `second=` |
| `snow(1)` `rain(1)` `leaves(1)` | fall from the sky; 0.5 is little, 2 is much |
| `light(x, y, radius, fill=#FFD58A)` | the glow of a lamp. It shines only in the evening and at night, and behind the people |
| `use(mill, x, y)` | one of your designs, or a ready thing (`lamp`, `bench`). `size=`, `main=` `second=` `third=` its colours, `flip=yes` turned round |
| `box(...)` `path(...)` `circle(...)` `oval(...)` `text(...)` | your own shapes, as in a [design](#an-object). In a scenery they have no dark line; write `line=#2A2030` if you want one |

Many of one thing: `times=8, gap=900, mix=0.4` puts eight in a row, 900 apart, and `mix` makes them different in place and size. It works for `use`, `tree`, `pine`, `bush`, `rock`, `cloud`, `light` and every shape.

**4. Look at it.** `check` names every mistake with its line. `shot` shows it:
```
node tools/cartoon.cjs check farm.char
node tools/cartoon.cjs shot farm.png farm.char 1
```
Look at it by day and at night, and once from far away with `0 camera: all(zoom=0.5)`.

## An object
```
design boat {
  colors(main=#3F7D86, second=#F4EBDD)
  path("M-420 -130 L440 -130 Q380 10 260 30 L-300 30 Q-400 0 -420 -130 Z", fill=main)
  box(-430, -156, 880, 34, fill=second, round=14)
  box(-20, -900, 24, 750, fill=#8A5A3C)
  path("M20 -880 Q330 -560 340 -220 L20 -220 Z", fill=second)
}
```
- **In a background:** `use(boat, 300, -240, size=0.4)`. It stands still.
- **In the story:** `thing Boat = boat at 300`. Now it can act: `Boat: move(to=900, for=4)`, `spin(by=40)`, `burn()`, `throw(...)`, `hide()`. People can look at it and point at it. Nobody can push it or sit in it: let it move by itself at the same moment.
- **In a hand:** `Pia: hold(item=jar)` or `holdup(item=jar)`. It lies in the open hand and stays there while she walks and talks. Draw it in its real size: a letter is about 140 wide, a jar 170 high, a small lantern 200. `give()` cannot take it. To hand it over, let both do it at the same moment, in one line each:
```
then Pia: stand()
with Gus: hold(item=jar)
```
- **From the floor into the hand:** `Jar: hide()` and `with Pia: hold(item=jar)`, while she kneels or bends.

How to draw one:
1. The middle of the bottom is `0, 0`, and the object looks to the right.
2. Think of it as three to eight simple shapes. First the big one, then what lies on top of it.
3. Shapes: `path("M0 0 L100 0 L50 -80 Z")` is a line in the language of SVG (`M` start, `L` line, `Q` curve, `Z` close), `circle(x, y, radius)`, `oval(x, y, half width, half height)`, `box(x, y, width, height, round=10)` from the corner at the top left, `text("CAFE", x, y, size=60)`, `wheel(x, y, radius)`.
4. Use `fill=main`, `second` and `third` for the colours that others may want to change, and say your own with `colors(main=..., second=...)`.
5. A thing throws a shadow on the floor under it, also when it flies or swims. For something in the water use `use(...)` in the background if it need not act.
6. `spin=0.1` turns a shape round, `swing=10` swings it: a windmill, a clock, a sign in the wind. `px=` and `py=` are the point it turns around.

## How our backgrounds look
Follow this and your place looks as if it always belonged here.
- **The people come first.** Keep it calm behind their heads and hands: large quiet shapes, no small pattern.
- **Far means pale.** The further away, the lighter and bluer the colour, and the fewer details. Strong colours only in layer 1.
- **Warm and a little soft.** No pure black and no pure white. Dark is `#2A2030`, light is `#FBF6EA`.
- **Three main colours** and one strong one, for example a red roof.
- **Dark lines only near.** Objects in layer 1 have them; hills and clouds do not.
- **Nothing grows out of a head.** Move a lamp or a tree to the side if it stands behind somebody.
- **Ground between -180 and -260.** Then the feet stand well on it, and the houses begin where the ground begins.
- **The same size rules for everything.** Put a person beside it and compare.

## For an AI agent
When the user's story needs a place that is not in the list, do this without asking:
1. Say in one sentence what the place must tell: poor or rich, warm or cold, safe or dangerous.
2. List what stands in it, at most seven things, and give each a layer.
3. Draw the objects first, each as a `design`. Then the `scenery`.
4. Look at the picture by day, in the light of the scene, and from far away. Compare it with "How our backgrounds look", and change what does not fit. Two or three rounds are normal.

`stories/her-first-book.char` is a whole film with a harbour of its own, a boat, houses and a postbox. `scenery/street.char` and `scenery/room.char` show a city and a room.

## Share it
Your background and your objects belong to you. If everybody should be able to use them, [open a pull request](../CONTRIBUTING.md):
- A background: one file `scenery/<name>.char` with `scenery <name> { ... }` and the designs it uses.
- An object: one file `objects/<name>.char` with `design <name> { ... }`.
- The first lines say what it is and who made it, with `CC BY 4.0`.
- See it with two people in it, and attach the pictures:
```
node tools/cartoon.cjs shot day.png scenery/harbour.char 1
node tools/cartoon.cjs shot night.png scenery/harbour.char 1 --light=night --zoom=0.5
```
After that, `place harbour` and `thing X = boat` work in everybody's script.
