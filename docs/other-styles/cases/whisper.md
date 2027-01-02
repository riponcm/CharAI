# Case: whisper

Classic case, made with the v1 characters. New scenes: [docs/other-styles/SCENES.md](../SCENES.md)

![preview](../../../website/media/cases/whisper.webp)

[Watch the clip](../../../website/media/cases/whisper.mp4) · [Film](../../../stories/films/case-whisper/film.char) · [All cases](README.md) · [Motion library page](../../../website/gallery/cases.html)

## What to look for

The hand rises beside the mouth, the speaker leans in, the eyes dart.

## Recipe

- The elbow folds first and the shoulder follows, so the hand rises close to the body. On the way down, the shoulder drops while the elbow stays folded.
- The hand stands beside the mouth on the listener's side, fingers up. It stays there through the pause after "Psst."
- The lean and the forward neck close the gap, and the mouth opens about half as wide.
- The eyes dart. The Captain's eyes go wide, then he smiles and nods.

## Script

Run these from the engine folder (the check needs only Node; the render needs `puppeteer-core`, Chrome or Edge, and ffmpeg):

```
node tools/check.cjs stories/films/case-whisper
node tools/render.cjs stories/films/case-whisper out.mp4 --fps=30 --bg=warm
```

The check prints `OK` and writes the film page; the render writes `out.mp4`. The file is `stories/films/case-whisper/film.char`, and the skins it uses sit next to it in `characters/modern/`.

```
film "A whisper" 5s
stage width=1280 ground=600 scale=60
actor Skye = skin classic-skye at 610
actor Captain = skin classic-captain at 790 facing left
0 cam: frame(on=Skye, top=head, bottom=waist, x=0.25, pad=0.2, over=0)
0 Skye: idle(), look(at=Captain), face(neutral)
0 Captain: idle(), look(at=Skye), face(neutral)
0.3 Skye: face(determined, strength=0.5)
0.6 Skye: say("Psst. The cake is in the cupboard.", for=2.8, style=whisper)
1.4 Captain: face(surprised, strength=0.6)
2.6 Captain: look(at=front)
3.2 Captain: face(happy, strength=0.8)
3.5 Captain: look(at=Skye)
3.9 Skye: face(happy, strength=0.6)
4.0 Captain: nod()
```

## Adapt it

Each change below was run through `node tools/check.cjs stories/films/case-whisper` and printed `OK`. Copy the folder first if you want to keep the original.

1. Another line of speech: replace the text with `"Psst. The door is open."`.
2. Another style: change `style=whisper` to `style=firm`.
3. Another skin: change `actor Captain = skin classic-captain at 790 facing left` to `skin classic-kai` (a shared skin in `characters/modern/`).

## Not right yet

On its way up, the hand passes forward at waist height for about 0.15 s, which reads as a small reach. The Captain does not lean in to listen.
