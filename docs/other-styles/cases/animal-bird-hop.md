# Case: bird hops, pecks, flutters up and lands

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-bird-hop.webp)

[Watch the clip](../../../website/media/cases/animal-bird-hop.mp4) · [Film](../../../stories/films/case-animal-bird-hop/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A bird hops, pecks, flutters up and lands.

## What to look for

Crouch, spring and arc on each hop; fast pecks; a hover and a landing squash.

## Recipe

- Each hop has a crouch (squash), a spring (stretch) and an arc with the wings half open for balance.
- It lands with a squash while the tail dips.
- The bird moves forward only while it is in the air, so its feet never slide.
- Each peck is a fast dart until the beak meets the ground, a short hold.
- The flutter is a quick beat straight up, a hover, then a drop and a landing squash.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-bird-hop
node tools/render.cjs stories/films/case-animal-bird-hop out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-bird-hop/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Bird: hop, peck, flutter" 5s
stage width=1280 ground=560 scale=24
puppet Pip = classic-bird at 520

0.0  cam: cut(to=640, zoom=4)
0.3  Pip: hop(to=650)
+0.2 Pip: peck()
+0.2 Pip: flutter()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-bird-hop` and printed `OK`. Copy the folder first if you want to keep the original.

1. A longer hop: change the film length `5s` to `8s` and `hop(to=650)` to `hop(to=900)`.
2. A second peck: change the film length to `8s` and add the line `+0.3 Pip: peck()` after the first peck.

## Not right yet

The squash scales the legs as well. The wings are one flat fan, with no feathers opening. The flutter beats at a fixed rate.
