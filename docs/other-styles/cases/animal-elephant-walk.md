# Case: elephant walks in, flaps its ears, trumpets

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-elephant-walk.webp)

[Watch the clip](../../../website/media/cases/animal-elephant-walk.mp4) · [Film](../../../stories/films/case-animal-elephant-walk/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

An elephant walks in, stops, flaps its ears, raises its trunk and trumpets.

## What to look for

The weight: the legs stay nearly straight, the feet lift only a little and stay planted, the back hardly bobs, and the head nods once for each front step.

## Recipe

- The elephant is `src/core/trunk.js` on the four-legged rig: the same footfall simulation as the dog, with column legs (long upper bones, a short foot, knees almost straight) and only the walk gait, so there is never a moment with all four feet off the ground.
- The shoulders sink and the head nods just after each forefoot lands; the body bob is half the dog's.
- The ears hang on two springs (hinge and rim): the flap overshoots and the rim lags.
- The trumpet: a short dip, then the head goes up, the trunk curls up with the tip arriving last, the mouth opens, the ears spread and a forefoot lifts and stamps.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-elephant-walk
node tools/render.cjs stories/films/case-animal-elephant-walk out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-elephant-walk/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Elephant: walk in, flap, trumpet" 5s
stage width=1280 ground=600 scale=68
puppet Tembo = classic-elephant at 40

0.0  cam: cut(to=480, zoom=1.33)
0.0  Tembo: walk(to=250, speed=130)
+0   Tembo: flap(times=1, for=0.85)
+0   Tembo: trumpet()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-elephant-walk` and printed `OK`. Copy the folder first if you want to keep the original.

1. Slower and heavier: change `speed=130` to `speed=100`.
2. Two calls: change `trumpet()` to `trumpet(times=2)`.
3. Smell the air instead: change `trumpet()` to `lift()`.

## Not right yet

The ears are a flat 2D cheat: spreading lifts and narrows the near ear and shows its pink inside, it does not turn toward the camera. The trunk has no side-to-side swing (side view only). The far legs are a flat darker copy.
