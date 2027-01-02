# Case: eagle takes off, flies, glides and lands

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-bird-flight.webp)

[Watch the clip](../../../website/media/cases/animal-bird-flight.mp4) · [Film](../../../stories/films/case-animal-bird-flight/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

An eagle crouches and takes off, climbs with full wing beats, glides with its wings held and lands with a flare.

## What to look for

Each beat has a real downstroke (wing extended and sweeping down, body rising) and upstroke (wing folded at the wrist, hand swept back, body sinking). The landing flare: body rears back, wings spread forward and cup, tail fans, legs reach forward, then two settling beats and the wings fold.

## Recipe

- The bird is `src/core/wing.js`: shoulder, humerus, forearm, hand, six fingered primaries and the secondaries, posed in 3D and drawn from slightly in front and above, so a wing held out toward the camera still shows.
- Height comes from the bird's own timeline: takeoff rises about one body height, fly climbs to `height=`, glide loses a fifth of the distance, land comes down with a flat end (a soft touchdown).
- Climbing uses deeper, faster power strokes and a nose-up body; level flight is slower. The glide makes small wrist and tail corrections and banks (a tilt of the wings).
- The perch after a landing plays settling beats, then folds the wings.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-bird-flight
node tools/render.cjs stories/films/case-animal-bird-flight out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-bird-flight/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Eagle: take off, fly, glide, land" 5s
stage width=1280 ground=600 scale=68
puppet Aru = classic-eagle at 250 scale=1.3

0.0  cam: cut(to=585, zoom=1.55)
0.1  Aru: takeoff(for=0.9)
+0   Aru: fly(to=560, height=220, speed=380)
+0   Aru: glide(to=750, speed=320)
+0   Aru: land(to=920, speed=260)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-bird-flight` and printed `OK`. Copy the folder first if you want to keep the original.

1. Fly higher: change `height=220` to `height=300`.
2. A longer glide: change `glide(to=750, speed=320)` to `glide(to=820, speed=320)`.
3. No glide: delete the glide line; the bird beats on to the landing.

## Not right yet

The bank is shown only as a tilt of the wings, never a turn. The beat is the same on both wings. The takeoff push is quick and the legs tuck a little late. Feather detail is coarse at this size.
