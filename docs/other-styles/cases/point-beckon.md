# Case: point, then beckon

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/point-beckon.webp)

[Watch the clip](../../../website/media/cases/point-beckon.mp4) · [Film](../../../stories/films/case-point-beckon/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

## What to look for

A fist cocks back and the index shoots out; then the fingers curl hard toward the palm.

## Recipe

- Anticipation: a fist cocks back before the index shoots out, and the point holds still.
- The arm stays up while the hand rolls from pointing to palm up.
- On the beckon the fingers curl hard toward the palm as the wrist flexes back, then fall open. Without the curl the hand does not say "come here".
- Gramps (elder tempo) does the same thing slower and smaller than Skye.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-point-beckon
node tools/render.cjs stories/films/case-point-beckon out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-point-beckon/film.char`, and the skins it uses sit next to it in `characters/modern/`.

`pointbeckon` is a new action; `beckon` alone now uses `cup` and `curl` too.

```
film "Point, then come here" 5s
stage width=1280 ground=600 scale=60
actor Gramps = skin classic-gramps at 420
actor Skye = skin classic-skye at 860 facing left
0 cam: frame(on=Gramps, top=head, bottom=waist, x=0.35, over=0)
0 Gramps: look(at=Skye)
0.1 Gramps: pointbeckon(times=2)
2.4 cam: frame(on=Skye, top=head, bottom=waist, x=0.65, over=0)
2.4 Skye: pointbeckon(times=2), look(at=Gramps)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-point-beckon` and printed `OK`. Copy the folder first if you want to keep the original.

1. More beckons: change `pointbeckon(times=2)` to `pointbeckon(times=3)` on both lines.
2. Another skin: change `actor Skye = skin classic-skye at 860 facing left` to `skin classic-tess` (a shared skin in `characters/modern/`).

## Not right yet

A separate `point` followed by `beckon` drops the arm to the side between them, because a new arms line blends in from rest. The finger curl is small at this framing. Clearly better than the old beckon, which swapped a grip mitten.
