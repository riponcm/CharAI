# Case: snake slithers in, coils, rears, flicks its tongue

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-snake-slither.webp)

[Watch the clip](../../../website/media/cases/animal-snake-slither.mp4) · [Film](../../../stories/films/case-animal-snake-slither/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A snake slides in, gathers itself into a coil, raises its head and neck in an S and tastes the air.

## What to look for

The bands slide along a wavy track that stays still on the ground: the body travels through its own bends instead of waving in place.

## Recipe

- The head lays down a track and every body point sits on it at a fixed distance behind the head, so each point passes where the one before it passed.
- Lateral undulation is seen slightly from above: far bends sit a little higher and are drawn behind near ones, and the near bends rest on the ground line. The track never moves, so no ground point slides sideways.
- The coil is more track. The head spirals inward and climbs onto its own outer loop, and the body follows it round.
- The rear lifts the front 42% into an S standing on the track. The tongue flicks three times; snakes do not blink.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-snake-slither
node tools/render.cjs stories/films/case-animal-snake-slither out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-snake-slither/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Snake: slither, coil, rear, flick" 5s
stage width=1280 ground=560 scale=68
puppet Sable = classic-snake at 300

0.0  cam: cut(to=640, zoom=1.9)
0.0  Sable: slither(to=690, speed=250)
+0   Sable: coil()
+0   Sable: rear()
+0   Sable: flick()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-snake-slither` and printed `OK`. Copy the folder first if you want to keep the original.

1. Slower: change `speed=250` to `speed=200`.
2. No coil: delete the line `+0   Sable: coil()`; the S rises from the outstretched body.
3. A strike instead of the flick: change `flick()` to `strike(at=900)`.

## Not right yet

Seen from the side only. The coil is a flat spiral with the inner loop laid on top, not a full stacked pile. When the head turns straight away from the camera inside the coil, it is drawn shorter rather than turned. There is no swallow bulge yet.
