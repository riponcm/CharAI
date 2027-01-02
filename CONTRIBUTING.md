# Contributing to CharAI

Thank you for being here. CharAI is small and young, and the best things in it so far came from someone trying to make one more person move. You do not need to be an animator, or an engineer. If you can draw a character, write a short film, or notice that a step in a document does not work, you can help.

First, get it running: [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md).

## Ways to contribute

**Draw a character.** The characters are a library of examples, free to reuse and customise, under CC BY 4.0 (`docs/CHARACTERS.md`). A new one should add something the existing ones do not (age, build, clothes, culture). New people are drawn in the Cartoon style: read [docs/DRAW-A-PERSON.md](docs/DRAW-A-PERSON.md), copy `characters/lena.js` to `characters/cartoon/<name>.js`, and put your name in a comment in the first line. Check: `node tools/cartoon.cjs check characters/cartoon/<name>.js`. Show: `node tools/cartoon.cjs look <name>.png characters/cartoon/<name>.js`, and put the picture in your pull request. We add it to the gallery.

**Draw an object.** A car, a lamp, a rocket: write a `design { }` ([how](docs/CARTOON.md#draw-your-own-thing)) in a short script in `stories/`, and attach a picture.

**No time to draw?** [Suggest a character](https://github.com/riponcm/CharAI/issues/new) in a few words.

**Add an action.** Read `docs/other-styles/ACTIONS.md`. Make `src/actions/<name>.js`, a few key poses. Check: `node tools/actioncheck.cjs src/actions/<name>.js`. Show: `node tools/action.cjs <name> strip.png` on two or three different bodies, and attach the strip.

**Write a story.** Read [docs/SCRIPT.md](docs/SCRIPT.md) and make `stories/<name>.char`, ideally showing something the others do not. Check: `node tools/cartoon.cjs check stories/<name>.char`. Show: `node tools/cartoon.cjs shot story.png stories/<name>.char 1 4 8 12`, and attach the picture.

**Fix a known issue.** Pick one from `docs/KNOWN-ISSUES.md` and say in an issue that you are on it. Add a test if the fix can be tested. Show a before and after picture.

**Improve a document.** Follow a document step by step as a newcomer would and fix where it fails. Say what you ran and what you saw.

**Try a host.** The Remotion, HyperFrames and GSAP snippets in `docs/HOSTS.md` are untested, and so are Linux and macOS. A report that says "this worked" or "this broke, here is the output" is a real contribution. A fixed snippet is better.

## The rules

1. **Tests pass:** `node --test tests/*.cjs`.
2. **Checks pass** for what you made (the commands above), with no errors.
3. **Look at the picture.** Open the cast sheet, strip or contact sheet and look at every pose before you ask for review. Attach it.
4. **Original designs only.** No copies of existing characters, brands or artwork, and no tracing. Inspired by is fine; the same as is not.
5. **Licences.** By opening a pull request you say that the work is your own and you agree to this:
   - **Characters and objects** go into the library under CC BY 4.0. Creators may use them in their videos without credit, as `NOTICE` says. Your name stands in the file.
   - **Everything else** is under the Apache License 2.0.
6. Keep changes small, one idea at a time. Add no runtime dependencies. No scenery.

Be kind in discussions: see [CODE_OF_CONDUCT.md](.github/CODE_OF_CONDUCT.md). If an AI agent helped you make your contribution, that is welcome (this project was made that way); you are still responsible for looking at the result.

## Show what you made

Made a film, a character or a strange experiment? Share it in [GitHub Discussions](https://github.com/riponcm/CharAI/discussions) with a clip or a picture and one line about what you tried. It does not have to be polished. Seeing what people make is what keeps the project going.
