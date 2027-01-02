# Case: relaxed stroll

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/stroll.webp)

[Watch the clip](../../../website/media/cases/stroll.mp4) · [Film](../../../stories/films/case-stroll/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Skye and Tess (adult, child) stroll side by side.

## What to look for

Unhurried walking with loose arms that trail the shoulders.

## Recipe

- Slow cadence (0.84x) with a near-normal stride: unhurried, not short-stepped.
- Loose, longer arm swing (1.25x) with straighter elbows and a 0.1-cycle lag, so hands trail the shoulders.
- Upright, slightly back (-3 deg), chin up: nothing to get to.
- Extra shoulder counter-rotation (twist 2.2) and a soft knee give at heel strike.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-stroll
node tools/render.cjs stories/films/case-stroll out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-stroll/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "A relaxed stroll" 5s
stage width=2900 ground=600 scale=60
actor Tess = skin classic-tess at 500
actor Skye = skin classic-skye at 800
0 Skye: walk(to=2200, gait=stroll), face(happy)
0 Tess: walk(to=2200, gait=stroll), face(happy)
0 cam: frame(on=Skye+Tess, top=head, bottom=feet, over=0)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-stroll` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another skin: on the Skye line change `skin classic-skye` to `skin classic-kai` (a shared skin in `characters/modern/`).
2. Another gait: change `gait=stroll` to `gait=hurry` on both walk lines.
3. Another gait number: write `walk(to=2200, gait=stroll, cadence=0.7, lean=-6)` on both walk lines (per-call `stride`, `cadence`, `swing`, `bounce` multiply, `lean` adds degrees).

## Not right yet

Arms still swing as rigid pendulums from one shoulder angle; no weight shift side to side (side view hides it anyway); the child's stroll is barely distinct from her plain walk because the toddler/child arm rules dominate. Versus plain `walk()`: somewhat better; the difference is mostly tempo and arm looseness, and a casual viewer may not name it.
