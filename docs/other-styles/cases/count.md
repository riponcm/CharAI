# Case: counting on the fingers

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/count.webp)

[Watch the clip](../../../website/media/cases/count.mp4) · [Film](../../../stories/films/case-count/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

## What to look for

Each finger unfolds on a beat, with a small nod.

## Recipe

- Each count has a beat: the fist cocks back a touch, then pops forward and up as one more finger flicks out, with a small nod.
- Fingers blend open over ~0.2 s instead of snapping, so the new finger visibly unfolds.
- The far index comes in to tap each new finger.
- Raw arm angles (not landmarks) bend Baker's short arm, so both bodies hold the hand upright beside the face.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-count
node tools/render.cjs stories/films/case-count out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-count/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "Counting on the fingers" 5s
stage width=1280 ground=600 scale=60
actor Vera = skin classic-vera at 480
actor Baker = skin classic-baker at 840 facing left
0 cam: frame(on=Vera, top=head, bottom=waist, x=0.4, over=0)
0 Vera: idle(), look(at=Baker)
0.1 Vera: count(n=3)
2.5 cam: frame(on=Baker, top=head, bottom=waist, x=0.6, over=0)
2.5 Baker: count(n=3), look(at=Vera)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-count` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another number: change `count(n=3)` to `count(n=5)` on both lines.
2. Another skin: change `actor Vera = skin classic-vera at 480` to `skin classic-tess` (a shared skin in `characters/modern/`).
3. A different count for Baker: change his line to `count(n=2), look(at=Vera)`.

## Not right yet

The far hand is mostly hidden behind the near arm, so the tap barely shows. At this size the third finger only half separates from the second. Clearly better than the old 4-shape hands, which had no way to show two or three fingers at all.
