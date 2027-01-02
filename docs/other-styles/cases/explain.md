# Case: explaining with both hands

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/explain.webp)

[Watch the clip](../../../website/media/cases/explain.mp4) · [Film](../../../stories/films/case-explain/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

## What to look for

Palms up on the offer, then a size shown vertically, then the flat hands press down.

## Recipe

- Palms up on the offer: the cupped hands show their palms.
- The size is shown vertically ("about this big"), one flat hand above and one cupped below, so it reads in profile. A side-to-side spread hides in side view.
- The flat hands press down with a nod to set the idea on the table, then the near hand turns over.
- Reach scales with body height, and the two hands move out of phase, not mirrored.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-explain
node tools/render.cjs stories/films/case-explain out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-explain/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "Explaining with both hands" 5s
stage width=1280 ground=600 scale=60
actor Duchess = skin classic-duchess at 420
actor Baker = skin classic-baker at 820 facing left
0 cam: frame(on=Duchess, top=head, bottom=waist, x=0.35, over=0)
0 Duchess: look(at=Baker)
0.1 Duchess: explain(for=2.2), say("It's about this big, and it goes here.", for=2.2)
2.45 cam: frame(on=Baker, top=head, bottom=waist, x=0.65, over=0)
2.45 Baker: explain(for=2.2), look(at=Duchess)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-explain` and printed `OK`. Copy the folder first if you want to keep the original.

1. A longer explanation: change every `for=2.2` to `for=3`.
2. Another skin: change `actor Duchess = skin classic-duchess at 420` to `skin classic-tess` (a shared skin in `characters/modern/`).
3. Another line of speech: replace the text with `"It is this wide, and it goes on the shelf."`.

## Not right yet

The Duchess's long gloves end in dark cuffs that crowd her hands. The far hand is partly hidden behind the near one. A toddler (tot) cannot do it: its arms lock straight even at reduced reach. Somewhat better than the old hands.
