# Case: dog walks, trots, sits

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/animal-dog-trot.webp)

[Watch the clip](../../../website/media/cases/animal-dog-trot.mp4) · [Film](../../../stories/films/case-animal-dog-trot/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

A dog walks, speeds up into a trot and sits.

## What to look for

The walk speeds up into a trot with no stop, and the paws stay planted.

## Recipe

- The walk is a four-beat lateral sequence (left hind, left fore, right hind, right fore).
- The trot moves diagonal pairs with a moment when all four paws are off the ground.
- The gait comes from the real speed, so the walk speeds up into the trot without stopping. Planted paws hold their spot on the ground.
- The shoulders and hips rise over the stance legs, the head bobs against the forelegs, and the tail and ears lag behind.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-animal-dog-trot
node tools/render.cjs stories/films/case-animal-dog-trot out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-animal-dog-trot/film.char`. Animals need no skin: they are the `classic-` puppets in `characters/animals/`.

```
film "Dog: walk, trot, sit" 5s
stage width=1280 ground=560 scale=68
puppet Rex = classic-dog at 40

0.0  cam: cut(to=600, zoom=1.35)
0.0  Rex: walk(to=330)
+0   Rex: trot(to=930)
+0   Rex: sit(wag=1)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-animal-dog-trot` and printed `OK`. Copy the folder first if you want to keep the original.

1. Faster: change `trot(to=930)` to `gallop(to=930)`.
2. Another animal: change `puppet Rex = classic-dog at 40` to `puppet Rex = classic-cat at 40`.
3. A longer first walk: change `walk(to=330)` to `walk(to=500)`.

## Not right yet

The side-to-side wag is drawn as the tail shortening and swinging in front of and behind the body, which reads at a glance but not as a true sweep. The far legs are a flat darker copy of the near legs.
