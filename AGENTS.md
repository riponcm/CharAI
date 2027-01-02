# AGENTS.md

CharAI is a 2D character animation engine and agent skill. A person is one small data file, a film is a short script, and the engine supplies body, motion, faces, camera, cars and fire. **Using it? Read `SKILL.md` first.** This page is for working on the repository.

## Where things are
| Folder | What is in it |
| --- | --- |
| `characters/` | every ready person and animal, one file each: `cartoon/` `modern/` `painted/` `classic/` `animals/`, and `lena.js`, the file to copy |
| `scenery/` `objects/` | backgrounds and objects that every script can use, one `.char` file each. They are built into `dist/` |
| `stories/` | scripts to copy; `scenes/` `films/` `examples/` use the first script language |
| `src/` | the engine: `cartoon/` is the style and the script language of today; `core/` `modern/` `painted/` `extra/` are the other styles |
| `dist/` | the finished engine files, built from `src/` and `characters/`. Never edit them by hand |
| `docs/` | `SCRIPT.md`, `FILM-CRAFT.md`, `DRAW-A-PERSON.md`, `DRAW-SCENERY.md` and `CARTOON.md` first; `other-styles/` for the rest |
| `tools/` | the commands. `paths.cjs` knows where every website address is in the repository |
| `tests/` | `npm test` |
| `website/` | charai.dev. Most pages are made by `tools/site.cjs` and say so in their first lines |

## Commands
```
npm test                                         # every test
npm run build                                    # dist/ again, after a change in src/, characters/, scenery/ or objects/
node tools/cartoon.cjs check x.char              # check a script, a background, an object, or a person: x.js
node tools/cartoon.cjs times x.char              # when every line begins and ends
node tools/cartoon.cjs look x.png x.js           # the character sheet of a person
node tools/cartoon.cjs shot x.png x.char 1 4 8   # pictures of a film
node tools/cartoon.cjs shot x.png scenery/x.char 1 --light=night --zoom=0.5   # a background with two people in it
npm run site                                     # home page, guide, playground, films
npm run characters                               # gallery pages and tables
npm run scenes                                   # the scene index and its page
npm run llms                                     # llms.txt and llms-full.txt
npm run pages                                    # makes website/ complete, to open it on your computer
```
`tools/body-lab.html` is a workshop page for the body: any person, any action, any side, with joints and a fault finder.

## Rules
- Run the checks and the tests before you say a job is done, and **look at the picture**: hands, feet, faces.
- Films: let the user choose Cartoon, Modern, Painted or Classic ([`SKILL.md`](SKILL.md#let-the-user-choose-the-style)); Cartoon is the normal one.
- New characters and new actions go into the Cartoon style. The other styles keep working as they are; change them only when asked.
- Old scripts must keep working. `rig=old` must draw exactly as before.
- No sound in the engine, no runtime dependencies. Do not claim host support that nobody tested.
- The engine is Apache 2.0; the character files are CC BY 4.0. Credit is optional for creators. A company's video with a library character needs the credit line in its description, and an app must keep `LICENSE`, `LICENSE-CHARACTERS` and `NOTICE` (`docs/HOSTS.md`).
