# Case: disagreeing

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/disagree.webp)

[Watch the clip](../../../website/media/cases/disagree.mp4) · [Film](../../../stories/films/case-disagree/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

Gramps offers, Baker refuses.

## What to look for

A head shake that shrinks, then a dismissing flick of the hand on "bread".

## Recipe

- The head shake starts with a small turn toward the listener, then swings with shrinking amplitude. The shoulders counter-twist and the chin stays down, on "No.".
- The dismiss gathers the hand loose at the chest with the fingers curled. It flicks out and open exactly on the stressed "bread" (2.74 s) as the chin lifts and the face turns away, then drops slack.
- The firm style knits the brows and narrows the lids on stress.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-disagree
node tools/render.cjs stories/films/case-disagree out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-disagree/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "Disagreeing" 5s
stage width=1280 ground=600 scale=60
actor Gramps = skin classic-gramps at 560
actor Baker = skin classic-baker at 730 facing left
0 cam: frame(on=Baker, top=head, bottom=waist, x=0.68, pad=0.2, over=0)
0 Gramps: idle(), look(at=Baker), face(happy, strength=0.5)
0 Baker: idle(), look(at=Gramps), face(neutral)
0.15 Gramps: say("A little more salt?", for=1.1)
1.0 Baker: face(angry, strength=0.7)
1.05 Baker: shakehead()
1.4 Baker: say("No. Not in MY bread.", for=1.7, style=firm)
2.3 Baker: dismiss()
3.0 Gramps: face(sad, strength=0.6)
3.8 Gramps: look(at=down)
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-disagree` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another line of speech: replace the text with `"Never. Not in MY house."`.
2. Another style: change `style=firm` to `style=excited`.

## Not right yet

In side view only the swing toward the camera shows, so the swing away looks like plain profile. There are no firm chop beats, because both gestures block them. "MY" gets no stress.
