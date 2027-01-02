# Case: hurrying, late

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/hurry.webp)

[Watch the clip](../../../website/media/cases/hurry.mp4) · [Film](../../../stories/films/case-hurry/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Skye and Baker (slim, heavy) hurry.

## What to look for

Quick, pumping steps with a forward lean and eyes on the goal.

## Recipe

- Higher cadence (1.32x) and longer stride (1.18x): speed from both, as people really do.
- Elbows bent about 40 deg more, arms pumping; shorter stance share (duty -0.05).
- Forward lean (7 deg) with the neck pushed forward and the head held level (stab 0.8): eyes on the goal.
- Strong heel strike and toe push-off, higher knee drive.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-hurry
node tools/render.cjs stories/films/case-hurry out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-hurry/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "Hurrying, late" 5s
stage width=3900 ground=600 scale=60
actor Skye = skin classic-skye at 500
actor Baker = skin classic-baker at 1020
0 Skye: walk(to=3500, gait=hurry), face(determined)
0 Baker: walk(to=3500, gait=hurry), face(scared)
0 cam: frame(on=Skye+Baker, top=head, bottom=feet, over=0)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-hurry` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another skin: change `actor Baker = skin classic-baker at 1020` to `skin classic-mannequin` (a shared skin in `characters/modern/`).
2. Another gait number: write `walk(to=3500, gait=hurry, cadence=1.5)` on both walk lines.
3. Another face: change Baker's `face(scared)` to `face(happy)`.

## Not right yet

The forward hand rises to chest height, which edges toward a power-walk cartoon; the push-off foot goes nearly vertical in early swing; Baker's apron hides his knees. Versus plain `walk()`: clearly better, it reads as a person with somewhere to be, not just a faster walk.
