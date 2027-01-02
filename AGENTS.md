# AGENTS.md

CharAI is a 2D character animation engine and agent skill. A person or an animal is one small data file, you direct them with a `.char` script, and the engine supplies skeleton, motion, physics, lip sync and contact. Characters only: no scenery. New-look people turn between side, three-quarter, front and back; animals are side view. **Read `SKILL.md` first**: it holds the procedures, a complete example film, the grammar and the fixes for common check failures.

## Four jobs (all in `SKILL.md`)

| Job | Deeper reference |
| --- | --- |
| Write a film (`.char` script); copy a ready scene first | `docs/other-styles/SCENES.md`, `docs/other-styles/AUTHORING.md` |
| Draw a person or animal (data file) | `docs/other-styles/PEOPLE.md`, `docs/other-styles/ANIMALS-V2.md` (classic format: `docs/other-styles/CHARACTER.md`, `docs/other-styles/RIG.md`) |
| Add an action | `docs/other-styles/ACTIONS.md` |
| Embed or export | `docs/HOSTS.md` |

Characters to reuse or customise (204 people, 31 animals and creatures) `docs/CHARACTERS.md`, the classic ones `docs/other-styles/CLASSIC.md`; speech `docs/other-styles/SPEECH.md`; pairs `docs/other-styles/PAIRS.md`; props `docs/other-styles/PROPS.md`; animals `docs/other-styles/ANIMALS.md`, `docs/other-styles/ANIMALS-OTHER.md`, `docs/other-styles/ANIMALS-MORE.md`; motion cases `docs/other-styles/cases/README.md`.

## Commands

```
node --test tests/*.cjs                 # test suite
node tools/check.cjs stories/films/x            # check a film (or a .char file)
node tools/sheet.cjs stories/films/x s.png      # contact sheet to look at
node tools/skincheck.cjs characters/modern/x.js     # check a skin
node tools/cast.cjs characters/modern/x.js x.png    # six-pose picture of a skin
node tools/look.cjs x.png x stand:0,walk:1.45 --px=300   # chosen moments of a person, close up
node tools/actioncheck.cjs src/actions/x.js # check an action
npm run build                           # rebuild dist/char.js after editing src/
npm run llms                            # regenerate llms.txt and llms-full.txt
npm run characters                      # regenerate the character pages and tables
npm run scenes                          # regenerate the scene index and pages from stories/scenes/*.char
node tools/readme.cjs                   # refresh the scene grids in README.md
node tools/site.cjs                     # rebuild the website: home, guide, films (watch/films.json), sitemap
```

Sheet, cast, render and export need puppeteer-core (`npm install` only if missing).

## Rules

- Run the check and the tests before saying a job is done; look at the picture.
- No scenery; do not claim untested host support.
- A skin is plain data (`look: 'v2'`); never copy helper code.
- The engine is Apache 2.0; the character files are CC BY 4.0. Credit is optional for creators. A company's video with a library character needs the credit line in its description, and an app must keep `LICENSE`, `LICENSE-CHARACTERS` and `NOTICE` (`docs/HOSTS.md`).
- A new library character starts with the comment `MARK` from `tools/credit.cjs`; a test checks it.
- Characters are a library: use one by name, or make a new skin that `extends` it. Add a character to `characters/modern/` or `characters/animals/`, then run `npm run characters`.
