<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/header-dark.webp"><img src="https://charai.dev/docs/img/header-light.webp" alt="CharAI: draw a character once, direct it with a script. A girl in a yellow raincoat runs in with her dog, turns to the camera and waves." width="1280"></picture>
</p>

<p align="center"><a href="#get-started"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/btn-quick-start-dark.svg"><img src="https://charai.dev/docs/img/btn-quick-start-light.svg" alt="Quick start"></picture></a><a href="#films"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/btn-gallery-dark.svg"><img src="https://charai.dev/docs/img/btn-gallery-light.svg" alt="Gallery"></picture></a><a href="#what-it-saves"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/btn-evidence-dark.svg"><img src="https://charai.dev/docs/img/btn-evidence-light.svg" alt="Evidence"></picture></a><a href="docs/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/btn-docs-dark.svg"><img src="https://charai.dev/docs/img/btn-docs-light.svg" alt="Docs"></picture></a><a href="SKILL.md"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/btn-agent-skill-dark.svg"><img src="https://charai.dev/docs/img/btn-agent-skill-light.svg" alt="Agent skill"></picture></a></p>

<p align="center">
  <a href="LICENSE"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/badge-apache-2-dark.svg"><img src="https://charai.dev/docs/img/badge-apache-2-light.svg" alt="Apache 2.0"></picture></a>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/badge-views-dark.svg"><img src="https://charai.dev/docs/img/badge-views-light.svg" alt="Turns to the camera"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/badge-no-dependencies-dark.svg"><img src="https://charai.dev/docs/img/badge-no-dependencies-light.svg" alt="No dependencies"></picture>
</p>

# CharAI: 2D character animation engine and AI agent skill

Your AI agent describes a person or an animal in one small file. You direct it with a short text script. CharAI does the acting: walking, running, talking, hugging, carrying, moods, and hair and clothes that swing and settle. It is open source, runs in any browser, and works as a Claude Code skill.

**[Try it in your browser](https://charai.dev/playground/)** · **[Watch the films](https://charai.dev/watch/)** · **[Read the guide](https://charai.dev/guide/)** · **[Get started](#get-started)**

<a href="https://charai.dev/media/this-is-charai.mp4"><img src="https://charai.dev/docs/img/readme/this-is-charai.webp" width="100%" alt="This is CharAI, a 25-second promo of the 2D animation engine with the code under every shot: a walk with a drone camera, a turn to every side, a chase at full speed, a sword fight, a taxi crash with fire, close-ups of feelings and a dance"></a>

**Every shot above is a few lines of text.** This is the whole chase:

```
film "The Chase"
place grove day

actor Nila { who = cartoon nila     x = 0 }
actor Zed  { who = cartoon builder  x = -640   look = zombie }
actor Zoe  { who = cartoon nurse    x = -1060  look = zombie }

scene "Run" 3s {
  0  camera: follow(Nila)
  0  Nila: run(to=20000, speed=sprint, emotion=afraid, start=go, end=go)
  0  Zed:  run(to=20000, speed=6.45, start=go, end=go)
  0  Zoe:  run(to=20000, speed=6.5, start=go, end=go)
}
```

Change `nila` to `dani`, `grove` to `beach` or `afraid` to `laugh`, and you have a new shot.

<details>
<summary><b>The complete script of this film: 7 shots, 25 seconds</b></summary>
<br>

```
film "This is CharAI"

# ---- who
actor Juno  { who = cartoon juno, colors { top = red, trousers = navy } }
actor Dani  { who = cartoon dani }
actor Leo   { who = cartoon leo }
actor Theo  { who = cartoon theo }
actor Nila  { who = cartoon nila }
actor Amara { who = cartoon amara }
actor Indra { who = cartoon indra }
actor King  { who = cartoon asuraking }
actor Zed   { who = cartoon builder, look = zombie }
actor Zoe   { who = cartoon nurse, look = zombie }
# ---- a thing of our own: the flash of a hit
design flash {
  path("M0 -150 L34 -46 L140 -60 L58 10 L96 120 L0 54 L-96 120 L-58 10 L-140 -60 L-34 -46 Z", fill=main)
  path("M0 -84 L18 -24 L78 -30 L32 8 L52 66 L0 32 L-52 66 L-32 8 L-78 -30 L-18 -24 Z", fill=white)
}
thing Hit = flash at 90 color=yellow
thing Cab = taxi at -4300 far=1.5
thing Van = van at 1150 facing left far=1.5

scene "Drone" 3.4s {
  place beach evening
  put Juno at -1050 facing right
  put Leo at 330 facing left
  put Dani at 720 facing left
  0    camera: drone(down, to=170, zoom=0.86, from=-500, for=3)
  0    Juno: walk(to=-70, emotion=happy, start=go)
  1.3  Leo: jump(emotion=excited)
  1.7  Dani: wave(emotion=happy)
}

scene "Every side" 3.2s {
  place courtyard day
  put Dani at 0 facing right
  0    camera: at(0, zoom=0.9, cut=1)
  0    Dani: turn(to=back)
  then Dani: turn(to=front)
  then Dani: hips(emotion=proud)
}

scene "Chase" 3s {
  place grove day
  put Nila at 0 facing right
  put Zed at -640 facing right
  put Zoe at -1060 facing right
  0    camera: follow(Nila, cut=1)
  0    Nila: run(to=20000, speed=sprint, emotion=afraid, start=go, end=go)
  0    Zed: run(to=20000, speed=6.45, start=go, end=go)
  0    Zoe: run(to=20000, speed=6.5, start=go, end=go)
}

scene "Fight" 4s {
  place kailash evening
  put Indra at -325 facing right
  put King at 305 facing left
  0    camera: at(0, zoom=0.73, cut=1)
  put Hit at 70
  0    Hit: hide()
  0    Hit: move(up=640, for=0.1)
  0.75 Hit: show()
  0.95 Hit: hide()
  1.5  Hit: move(to=-140, up=730, for=0.1)
  2.5  Hit: show()
  2.7  Hit: hide()
  2.9  Hit: move(to=70, up=600, for=0.1)
  3.2  Hit: show()
  3.4  Hit: hide()
  0    Indra: windup(item=sword, for=0.4, emotion=angry)
  0    King: guard(item=mace, hand=both, emotion=angry)
  0.5  Indra: strike(item=sword)
  0.6  King: block(item=mace, hand=both)
  0.8  camera: shake(power=0.6, for=0.4)
  1.4  King: windup(item=mace, hand=both, for=0.5)
  2.0  King: strike(item=mace, hand=both)
  2.0  Indra: block(item=sword)
  2.5  camera: shake(power=1, for=0.5)
  2.9  Indra: strike(item=sword)
  3.0  King: stagger()
}

scene "Crash" 3.4s {
  place courtyard evening
  put Leo at 620 facing left
  put Amara at 980 facing left
  0    camera: at(380, zoom=0.66, cut=1)
  0    Cab: drive(to=Van, speed=14, start=go, end=crash)
  0.3  Leo, Amara: startle(at=Cab)
  then camera: shake(power=1)
  then Cab: burn()
}

scene "Feelings" 3.8s {
  place beach day
  put Leo at -900 facing right
  put Amara at 900 facing left
  0    camera: closeup(Leo, zoom=2.5, cut=1)
  0    Leo: emotion(afraid)
  0.9  Leo: emotion(laugh)
  1.0  Amara: emotion(cry)
  1.9  camera: closeup(Amara, zoom=2.5, cut=1)
  2.6  Amara: emotion(happy)
}

scene "Together" 4.6s {
  place courtyard day
  put Leo at -860 facing right
  put Dani at -430 facing right
  put Juno at 0 facing right
  put Theo at 430 facing left
  put Nila at 830 facing left
  0    camera: at(0, zoom=0.86, cut=1)
  0    Juno: turn(to=front)
  0.5  Juno: dance()
  0    Leo: loop { jump(emotion=excited) }
  0    Dani: wave(emotion=happy, for=2)
  then Dani: clap(emotion=happy, for=3)
  0    Theo: clap(emotion=happy, for=2)
  then Theo: cheer()
  0    Nila: cheer()
  1.5  camera: drone(up, to=0, for=3)
}
```

</details>

<br>

| CharAI in short | |
| --- | --- |
| **Draw once** | 336 ready characters in [four styles](#styles), or [your own](#make-your-own) in one small file |
| **Direct with text** | `Juno: walk(to=300, emotion=happy)` and the engine plans every step. [The script](#script) |
| **The engine acts** | Footsteps, weight, hands, faces, lip sync, hair and cloth, camera, cars, fire and smoke |
| **You get** | A web page, MP4, transparent WebM and ProRes, or a PNG sequence |
| **For** | Film makers, teachers, game makers, and AI agents that read [`SKILL.md`](SKILL.md) |

<br>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/readme/chapter-watch-dark.svg"><img src="https://charai.dev/docs/img/readme/chapter-watch-light.svg" width="100%" alt="Chapter 1, Watch: the films, the four styles and the characters"></picture></p>

<a id="films"></a>

## <img src="https://charai.dev/docs/img/readme/icon-film.svg" width="28" height="28" align="top" alt=""> Films made with CharAI

<a href="https://youtu.be/wxyQ1k1nRzw"><img src="https://charai.dev/docs/img/readme/the-last-shutter.webp" width="100%" alt="The Last Shutter, a 2D animated zombie short film: a city street at sunset, people running, a taxi crash, a boy and a courier on a bike, and a shop shutter held open"></a>

**[The Last Shutter, Part 1](https://youtu.be/wxyQ1k1nRzw)** · 2 minutes 36 seconds, with voices, in 4K on YouTube. A city locks its doors, and a boy knows a secret knock. Dani, Leo, Amara and Yusuf are in the library, so you can direct them yourself. The city, its lighting and its camera were drawn in code for this film only.

Every picture below plays by itself. Click one to watch the whole film with sound.

<table>
<tr>
<td width="33%" valign="top"><a href="https://charai.dev/watch/why-is-shivas-throat-blue.html"><img src="https://charai.dev/docs/img/readme/film-throat.webp" width="100%" alt="Moving preview of Why Is Shiva's Throat Blue: gods and asuras pull a great snake to churn the sea"></a><br><b><a href="https://charai.dev/watch/why-is-shivas-throat-blue.html">Why Is Shiva's Throat Blue?</a></b><br>98 seconds, with voices</td>
<td width="33%" valign="top"><a href="https://charai.dev/watch/the-butter-pot.html"><img src="https://charai.dev/docs/img/readme/film-butter.webp" width="100%" alt="Moving preview of The Butter Pot: little Krishna climbs up to a pot of butter and Radha catches him"></a><br><b><a href="https://charai.dev/watch/the-butter-pot.html">The Butter Pot</a></b><br>48 seconds, no words needed</td>
<td width="33%" valign="top"><a href="https://charai.dev/watch/the-shy-calf.html"><img src="https://charai.dev/docs/img/readme/film-calf.webp" width="100%" alt="Moving preview of The Shy Calf: Krishna plays the flute and a calf runs off with it"></a><br><b><a href="https://charai.dev/watch/the-shy-calf.html">The Shy Calf</a></b><br>50 seconds, no words needed</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://charai.dev/watch/how-people-walk.html"><img src="https://charai.dev/docs/img/readme/film-walk.webp" width="100%" alt="Moving preview of How people walk: Juno walks calm, angry, and a family walks together"></a><br><b><a href="https://charai.dev/watch/how-people-walk.html">How people walk</a></b><br>One walk, five moods</td>
<td width="33%" valign="top"><a href="https://charai.dev/watch/juno-goes-dancing.html"><img src="https://charai.dev/docs/img/readme/film-juno.webp" width="100%" alt="Moving preview of Juno goes dancing: a run, then disco moves under a mirror ball"></a><br><b><a href="https://charai.dev/watch/juno-goes-dancing.html">Juno goes dancing</a></b><br>A walk, a run and a disco</td>
<td width="33%" valign="top"><a href="https://charai.dev/watch/the-firefly.html"><img src="https://charai.dev/docs/img/readme/film-firefly.webp" width="100%" alt="Moving preview of The Firefly: a girl above a city at dusk reaches for a firefly while a cat watches"></a><br><b><a href="https://charai.dev/watch/the-firefly.html">The Firefly</a></b><br>The film where Mia began</td>
</tr>
</table>

<table>
<tr>
<td width="25%" valign="top"><a href="https://charai.dev/watch/dhuk-dhuk.html"><img src="https://charai.dev/docs/img/readme/film-dhuk.webp" width="100%" alt="Moving preview of Dhuk Dhuk: two students meet under red flowers, at a tea stall and in the rain"></a><br><b><a href="https://charai.dev/watch/dhuk-dhuk.html">Dhuk Dhuk</a></b><br>A love story, 90 seconds</td>
<td width="25%" valign="top"><a href="https://charai.dev/watch/the-last-bit-of-pencil.html"><img src="https://charai.dev/docs/img/readme/film-pencil.webp" width="100%" alt="Moving preview of The Last Bit of Pencil: a stick figure draws himself a friend"></a><br><b><a href="https://charai.dev/watch/the-last-bit-of-pencil.html">The Last Bit of Pencil</a></b><br>Stick figures, part 1</td>
<td width="25%" valign="top"><a href="https://charai.dev/watch/the-wrong-end.html"><img src="https://charai.dev/docs/img/readme/film-wrong.webp" width="100%" alt="Moving preview of The Wrong End: Max and Rita find out what an eraser does"></a><br><b><a href="https://charai.dev/watch/the-wrong-end.html">The Wrong End</a></b><br>Stick figures, part 2</td>
<td width="25%" valign="top"><a href="https://charai.dev/watch/the-universe-in-his-mouth.html"><img src="https://charai.dev/docs/img/readme/film-universe.webp" width="100%" alt="Moving preview of The Universe in His Mouth: a mother looks into her son's mouth and sees the sky"></a><br><b><a href="https://charai.dev/watch/the-universe-in-his-mouth.html">The Universe in His Mouth</a></b><br>A mother and little Krishna</td>
</tr>
</table>

**[All films](https://charai.dev/watch/)** · **[The YouTube channel](https://www.youtube.com/@CharAIFilms)** · **[Show your own film](https://github.com/riponcm/CharAI/discussions)**

<details>
<summary><b>The films that set the look: The Firefly, Natural walk and Rooftop party</b></summary>
<br>

<table>
<tr>
<td width="50%"><a href="https://charai.dev/watch/the-firefly.html"><img src="https://charai.dev/media/the-firefly.webp" width="100%" alt="The Firefly: a girl above a city at dusk reaches for a firefly, a cat springs onto her head, and the firefly lands on her nose"></a></td>
<td width="50%"><a href="https://charai.dev/playground/"><img src="https://charai.dev/media/rooftop-party.webp" width="100%" alt="Rooftop party: Mia, Kai, Gran, the knight and a robot dance under string lights on a rooftop at dusk while a cat watches from the wall"></a></td>
</tr>
<tr>
<td align="center"><b>The Firefly</b>: the film where Mia began</td>
<td align="center"><b>Rooftop party</b>: same roof, now with friends. <a href="https://charai.dev/playground/">Make them dance yourself</a></td>
</tr>
</table>

<table>
<tr>
<td width="56%"><a href="https://charai.dev/watch/natural-walk.html"><img src="https://charai.dev/media/natural-walk.webp" width="100%" alt="Natural walk: bare feet on sand, then a man walking and breaking into a run along a beach"></a></td>
<td>

Claude Opus 5.6 drew The Firefly and Natural walk in code, with no image or video model.

**[The Firefly](https://charai.dev/watch/the-firefly.html)** gave every character its style, and its girl became `mia`. **[Natural walk](https://charai.dev/watch/natural-walk.html)** gave every person their feet, hands and walk.

In **Rooftop party**, five characters from the library do the engine's own dances: `dance()`, `disco()`, `twist()` and `armsup()`. They keep the same beat, and each one moves a little differently.

The scenery and lighting were drawn for these films only. CharAI animates the characters; the scenery is yours.

</td>
</tr>
</table>

</details>

<a id="styles"></a>

## <img src="https://charai.dev/docs/img/readme/icon-styles.svg" width="28" height="28" align="top" alt=""> Four styles, one engine and one script

CharAI has four looks: the cartoon style, the modern style, [painted people](docs/other-styles/PAINTED.md) and the [classic characters](docs/other-styles/CLASSIC.md) from version 1. All four take the same script, and they can play in the same film.

<table>
<tr>
<td width="50%" valign="top"><a href="https://charai.dev/cartoon/"><img src="https://charai.dev/docs/img/readme/style-cartoon.webp" width="100%" alt="The cartoon style in motion: Juno walks up to Dani, Leo and Theo, and they wave, clap and cheer"></a><br><b>1. Cartoon</b> · 45 people, 5 animals<br>Big faces, lively hands and planned footsteps. You write who does what, and they walk, talk, laugh, fight and dance. New characters are drawn in this style.<br><a href="https://charai.dev/cartoon/">Try it live</a> · <a href="docs/CARTOON.md">How to use it</a></td>
<td width="50%" valign="top"><a href="https://charai.dev/playground/"><img src="https://charai.dev/docs/img/readme/style-modern.webp" width="100%" alt="The modern style in motion: Gran, a knight, Mia, Kai and a robot dance on a rooftop at dusk"></a><br><b>2. Modern</b> · 204 people<br>Soft shading and round shapes: heroes, legends, jobs and stick figures.<br><a href="https://charai.dev/playground/">Try it live</a> · <a href="docs/other-styles/PEOPLE.md">How to use it</a></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://charai.dev/painted/"><img src="https://charai.dev/docs/img/readme/style-painted.webp" width="100%" alt="The painted style in motion: a postwoman walks up to a tea seller, he waves, and they talk"></a><br><b>3. Painted</b> · 16 people<br>Natural proportions, painted light and folded cloth.<br><a href="https://charai.dev/painted/">Try it live</a> · <a href="docs/other-styles/PAINTED.md">How to use it</a></td>
<td width="50%" valign="top"><a href="docs/other-styles/CLASSIC.md"><img src="https://charai.dev/docs/img/readme/style-classic.webp" width="100%" alt="The classic style in motion: a toddler, an old man, a baker, a tall woman, a basketball player and a student move side by side"></a><br><b>4. Classic</b> · 20 people<br>The flat, simple characters of version 1. Their names start with <code>classic-</code>.<br><a href="docs/other-styles/CLASSIC.md">See them all</a></td>
</tr>
</table>

Another 46 animals and creatures, from tigers to dragons, play with people of every style.

<details>
<summary><b>More about the painted people</b></summary>
<br>

<a href="https://charai.dev/painted/"><img src="https://charai.dev/painted/lineup.webp" width="100%" alt="Sixteen painted people standing on a country path: a baker, a ship captain, a lighthouse keeper, a musician, a postwoman, children and more"></a>

A style with natural proportions, painted light and folded cloth. Every person is still one small text file, and the same scripts make them walk, talk and dance.

**[Try them live](https://charai.dev/painted/)**: pick one, click an action, change the clothes or the whole file, and save a picture or a video.

<img src="https://charai.dev/painted/painted-people.webp" width="100%" alt="Painted people in motion: a postwoman walks up to a tea seller, he waves, and they talk">

An AI agent can write a new one from a sentence. How, and what they cannot do yet (hugs, holding things, a back view): [`docs/other-styles/PAINTED.md`](docs/other-styles/PAINTED.md).

</details>

<a id="characters"></a>

## <img src="https://charai.dev/docs/img/readme/icon-cast.svg" width="28" height="28" align="top" alt=""> 336 characters, ready to use

Write a name in your script and the character walks, runs, talks and gestures. They are free to use in your own films. Click a picture to find each one in the **[character library](https://charai.dev/gallery/characters.html)**, with its script line and a ready prompt for your agent.

### Cartoon: everyday people

<a href="https://charai.dev/gallery/characters.html#cartoon"><img src="https://charai.dev/docs/img/readme/cast-cartoon-a.webp" width="100%" alt="Cartoon people: Theo, Nila, Leo, Bashir, Ines, Pia, Juno, Gus, Amara, Tomo, Dani, Ada and Yusuf"></a>

### Cartoon: people of the city

<a href="https://charai.dev/gallery/characters.html#cartoon"><img src="https://charai.dev/docs/img/readme/cast-cartoon-b.webp" width="100%" alt="Cartoon city people: police officer, office worker, Priya, cab driver, jogger, food seller, nurse, Jun, subway worker, chef, girl with headphones, builder, tourist, businessman, grandmother and old man"></a>

### Cartoon: gods and legends of India

<a href="https://charai.dev/gallery/characters.html#cartoon"><img src="https://charai.dev/docs/img/readme/cast-cartoon-c.webp" width="100%" alt="Cartoon gods and legends: asuras, Indra, devas, Yashoda, Balram, Krishna, Radha, Shiva, Parvati, Ganesha, Kartikeya and the asura king"></a>

<details>
<summary><b>See the 193 popular characters of the modern style: heroes, anime, fairy tales, space, legends, jobs, stick figures and creatures</b></summary>
<br>

204 people and 31 animals and creatures, free to use in your own films. Write a name in your script and the character walks, runs, talks and gestures. The 193 below are the popular types, from knights and Uncle Sam to Hindu gods, stick figures and dragons; the other 42 star in the scenes further down. Click a picture to find each one in the **[character library](https://charai.dev/gallery/characters.html)**, with its script line and a ready prompt for your agent.

```
actor Merlin = skin wizard at 300
puppet Ember = dragon at 900
```

Every hat, wing, sword and suit of armour is a part you can put on a person of your own: [`docs/other-styles/PEOPLE.md`](docs/other-styles/PEOPLE.md). They are original designs of well-known types, not copies of anyone's characters.

<!-- characters:groups -->
### Heroes and adventure

<a href="https://charai.dev/gallery/characters.html#heroes"><img src="https://charai.dev/docs/img/cast/heroes.webp" width="100%" alt="Heroes and adventure: Superhero, Superheroine, Night hero, Ninja, Samurai, Knight, Pirate, Viking, Treasure hunter, Cowboy, Gladiator, Secret agent"></a>

### Anime and games

<a href="https://charai.dev/gallery/characters.html#games"><img src="https://charai.dev/docs/img/cast/games.webp" width="100%" alt="Anime and games: Spiky fighter, Magical girl, Sword hero, Robot pilot, Cat-eared streamer, Elf mage, Dwarf blacksmith, Orc warrior, Healer, Hooded thief, Demon hunter, Gamer"></a>

### Fairy tales

<a href="https://charai.dev/gallery/characters.html#fairytale"><img src="https://charai.dev/docs/img/cast/fairytale.webp" width="100%" alt="Fairy tales: Wizard, Witch, Princess, Prince, Fairy, Mermaid, Genie, Elf king, Ogre, Goblin, Gnome, Angel"></a>

### Spooky

<a href="https://charai.dev/gallery/characters.html#spooky"><img src="https://charai.dev/docs/img/cast/spooky.webp" width="100%" alt="Spooky: Vampire, Werewolf, Zombie, Skeleton, Ghost, Mummy, Grim reaper, Pumpkin-head, Little devil, Mad scientist"></a>

### Space and future

<a href="https://charai.dev/gallery/characters.html#space"><img src="https://charai.dev/docs/img/cast/space.webp" width="100%" alt="Space and future: Astronaut, Green alien, Friendly robot, Android, Cyberpunk hacker, Bounty hunter, Time traveller, Starship commander"></a>

### Old legends

<a href="https://charai.dev/gallery/characters.html#legends"><img src="https://charai.dev/docs/img/cast/legends.webp" width="100%" alt="Old legends: Sherlock Holmes, Zeus, Robin Hood, King Arthur, Santa, Monkey King, Red Riding Hood, Alice, Cleopatra, Medusa, Thor, Anubis"></a>

### Everyday people

<a href="https://charai.dev/gallery/characters.html#everyday"><img src="https://charai.dev/docs/img/cast/everyday.webp" width="100%" alt="Everyday people: Angry chef, Firefighter, Doctor, Police officer, Teacher, Rock star, DJ, Skateboarder, Tired worker, Grumpy boss"></a>

### People of India

<a href="https://charai.dev/gallery/characters.html#india"><img src="https://charai.dev/docs/img/cast/india.webp" width="100%" alt="People of India: Forest sage, Wandering sadhu, Jolly baba, Maharaja, Maharani, Indian grandmother, Tea seller, Farmer, Schoolgirl, Bride, Groom, Archer king"></a>

### Hindu gods and epic heroes

<a href="https://charai.dev/gallery/characters.html#hindu"><img src="https://charai.dev/docs/img/cast/hindu.webp" width="100%" alt="Hindu gods and epic heroes: Krishna, Little Krishna, Balaram, Rama, Sita, Lakshman, Hanuman, Little Hanuman, Shiva, Parvati, Ganesha, Kartikeya, Vishnu, Lakshmi, Brahma, Saraswati, Durga, Kali, Surya, Kubera, Narasimha"></a>

### American legends

<a href="https://charai.dev/gallery/characters.html#usalegends"><img src="https://charai.dev/docs/img/cast/usalegends.webp" width="100%" alt="American legends: Uncle Sam, Lady Liberty, Paul Bunyan, Headless Horseman, John Henry, Johnny Appleseed, Pecos Bill, Rip Van Winkle"></a>

### American storybooks

<a href="https://charai.dev/gallery/characters.html#storybook"><img src="https://charai.dev/docs/img/cast/storybook.webp" width="100%" alt="American storybooks: Dorothy, Scarecrow, Tin Woodman, Cowardly Lion, Wicked Witch of the West, Tom Sawyer, Huckleberry Finn"></a>

### People from American history

<a href="https://charai.dev/gallery/characters.html#history"><img src="https://charai.dev/docs/img/cast/history.webp" width="100%" alt="People from American history: Abraham Lincoln, George Washington, Benjamin Franklin, Harriet Tubman, Annie Oakley, Amelia Earhart"></a>

### Everyday America

<a href="https://charai.dev/gallery/characters.html#america"><img src="https://charai.dev/docs/img/cast/america.webp" width="100%" alt="Everyday America: Quarterback, Cheerleader, Basketball star, Baseball player, Cowgirl, Diner waitress, Biker, Jazz trumpeter, Factory woman"></a>

### Heroes and mysteries

<a href="https://charai.dev/gallery/characters.html#viral"><img src="https://charai.dev/docs/img/cast/viral.webp" width="100%" alt="Heroes and mysteries: Star-shield hero, Flying-armour inventor, Gecko hero, Lava giant, 1930s cartoon sailor, Bigfoot, Grey alien, Mothman"></a>

### Stick people

<a href="https://charai.dev/gallery/characters.html#stick"><img src="https://charai.dev/docs/img/cast/stick.webp" width="100%" alt="Stick people: Stick man, Stick woman, Stick dad, Cool stick man, Stick boy, Stick girl, Stick grandpa, Stick grandma, Stick gamer, Stick skater"></a>

### Stick jobs and heroes

<a href="https://charai.dev/gallery/characters.html#stickjobs"><img src="https://charai.dev/docs/img/cast/stickjobs.webp" width="100%" alt="Stick jobs and heroes: Stick boss, Stick doctor, Stick chef, Stick builder, Stick graduate, Stick rocker, Stick hero, Stick queen, Stick muscle man, Stick champion"></a>

### Solid figures and big-eyed cartoons

<a href="https://charai.dev/gallery/characters.html#toon"><img src="https://charai.dev/docs/img/cast/toon.webp" width="100%" alt="Solid figures and big-eyed cartoons: Stick ninja, Stick fighter, Grinning shadow, Blue stick man, Max, Gus, Rita, Cartoon kid, Nana, Zed"></a>

### Creatures

<a href="https://charai.dev/gallery/characters.html#creatures"><img src="https://charai.dev/docs/img/cast/creatures.webp" width="100%" alt="Creatures: Dragon, Baby dragon, Unicorn, T. rex, Panda, Fox, Wolf, Penguin, Capybara, Axolotl, Shiba dog, Fat orange cat, Duck, Phoenix, Bison, Turkey"></a>
<!-- /characters:groups -->

</details>

<details>
<summary><b>Stick figures: how they work</b></summary>
<br>

<p align="center">
  <a href="https://charai.dev/media/stick-card-table.mp4"><img src="https://charai.dev/media/stick-card-table.webp" width="100%" alt="Two big-eyed stick figures play cards at a cafe table; one laughs and the other jumps up in a rage"></a>
</p>

Add `stick: {}` to a person's file and the engine draws them with simple lines: classic white heads, solid black fighters or cartoons with huge eyes. They keep the same bones, so they walk, run, talk, gesture and hug like everyone else. Thirty are ready in the library (the three stick groups above), and **[this guide](docs/other-styles/STICK.md)** shows how to make your own.

```
actor Max = skin toonmax at 300
actor Hero = skin stickman at 700
```

</details>

<a id="scenes"></a>

## <img src="https://charai.dev/docs/img/readme/icon-scenes.svg" width="28" height="28" align="top" alt=""> All 206 scenes

<p align="center">
  <a href="website/media/trailer.mp4"><img src="https://charai.dev/media/trailer.webp" width="100%" alt="The trailer: a wall of all 206 scenes, with the text 235 characters, 206 scenes, every one free to use"></a>
</p>

These scenes star 42 of the 235 characters: 27 people and 15 animals. Every clip is 5 seconds or less and comes with the script that made it. Click a clip to watch it, or open the **[scene library](https://charai.dev/gallery/scenes.html)** to search, filter, and copy a script or a ready prompt for your agent.

<details>
<summary><b>See all 206 scenes here</b></summary>
<br>

### When characters meet

<!-- scenes:together -->
**Together** · [scripts](docs/other-styles/SCENES.md#together)

<p>
<a href="website/media/scenes/pair-block.mp4"><img src="https://charai.dev/media/scenes/pair-block.webp" width="158" alt="Nice try, Captain" title="Nice try, Captain"></a>
<a href="website/media/scenes/pair-box.mp4"><img src="https://charai.dev/media/scenes/pair-box.webp" width="158" alt="Hand over the box" title="Hand over the box"></a>
<a href="website/media/scenes/pair-catch.mp4"><img src="https://charai.dev/media/scenes/pair-catch.webp" width="158" alt="Catch!" title="Catch!"></a>
<a href="website/media/scenes/pair-comfort.mp4"><img src="https://charai.dev/media/scenes/pair-comfort.webp" width="158" alt="Mia cheers up Gigi" title="Mia cheers up Gigi"></a>
<a href="website/media/scenes/pair-elders.mp4"><img src="https://charai.dev/media/scenes/pair-elders.webp" width="158" alt="Gramps hugs Gran" title="Gramps hugs Gran"></a>
<a href="website/media/scenes/pair-fall.mp4"><img src="https://charai.dev/media/scenes/pair-fall.webp" width="158" alt="Play boxing: the big tumble" title="Play boxing: the big tumble"></a>
<a href="website/media/scenes/pair-handshake.mp4"><img src="https://charai.dev/media/scenes/pair-handshake.webp" width="158" alt="Otto and Rosa shake hands" title="Otto and Rosa shake hands"></a>
<a href="website/media/scenes/pair-highfive.mp4"><img src="https://charai.dev/media/scenes/pair-highfive.webp" width="158" alt="High five!" title="High five!"></a>
<a href="website/media/scenes/pair-hug.mp4"><img src="https://charai.dev/media/scenes/pair-hug.webp" width="158" alt="Two friends hug" title="Two friends hug"></a>
<a href="website/media/scenes/pair-kneel.mp4"><img src="https://charai.dev/media/scenes/pair-kneel.webp" width="158" alt="Bram kneels to hug Mia" title="Bram kneels to hug Mia"></a>
<a href="website/media/scenes/pair-loaf.mp4"><img src="https://charai.dev/media/scenes/pair-loaf.webp" width="158" alt="A loaf for the neighbour" title="A loaf for the neighbour"></a>
<a href="website/media/scenes/pair-pat.mp4"><img src="https://charai.dev/media/scenes/pair-pat.webp" width="158" alt="Well done, Ren" title="Well done, Ren"></a>
<a href="website/media/scenes/pair-shove.mp4"><img src="https://charai.dev/media/scenes/pair-shove.webp" width="158" alt="Hey, stop that" title="Hey, stop that"></a>
</p>

**Carrying, stumbling, listening** · [scripts](docs/other-styles/SCENES.md#carrying-stumbling-listening)

<p>
<a href="website/media/scenes/carry-bigman.mp4"><img src="https://charai.dev/media/scenes/carry-bigman.webp" width="158" alt="Bram carries a heavy box" title="Bram carries a heavy box"></a>
<a href="website/media/scenes/carry-kai.mp4"><img src="https://charai.dev/media/scenes/carry-kai.webp" width="158" alt="Kai carries a heavy box" title="Kai carries a heavy box"></a>
<a href="website/media/scenes/carry-mia.mp4"><img src="https://charai.dev/media/scenes/carry-mia.webp" width="158" alt="Mia carries a heavy box" title="Mia carries a heavy box"></a>
<a href="website/media/scenes/carry-pickup.mp4"><img src="https://charai.dev/media/scenes/carry-pickup.webp" width="158" alt="Tess picks up a heavy box" title="Tess picks up a heavy box"></a>
<a href="website/media/scenes/carry-putdown.mp4"><img src="https://charai.dev/media/scenes/carry-putdown.webp" width="158" alt="Zuri sets a box down" title="Zuri sets a box down"></a>
<a href="website/media/scenes/listen-three.mp4"><img src="https://charai.dev/media/scenes/listen-three.webp" width="158" alt="Two friends listen to Rosa" title="Two friends listen to Rosa"></a>
<a href="website/media/scenes/listen-two.mp4"><img src="https://charai.dev/media/scenes/listen-two.webp" width="158" alt="Nora listens to Otto" title="Nora listens to Otto"></a>
<a href="website/media/scenes/stumble-gran.mp4"><img src="https://charai.dev/media/scenes/stumble-gran.webp" width="158" alt="Gran trips and catches herself" title="Gran trips and catches herself"></a>
<a href="website/media/scenes/stumble-tallwoman.mp4"><img src="https://charai.dev/media/scenes/stumble-tallwoman.webp" width="158" alt="A tall woman catches her toe" title="A tall woman catches her toe"></a>
</p>

**Animals together** · [scripts](docs/other-styles/SCENES.md#animals-together)

<p>
<a href="website/media/scenes/wild-bear-monkey.mp4"><img src="https://charai.dev/media/scenes/wild-bear-monkey.webp" width="158" alt="Bear and monkey: whose fruit is it" title="Bear and monkey: whose fruit is it"></a>
<a href="website/media/scenes/wild-cat-bird.mp4"><img src="https://charai.dev/media/scenes/wild-cat-bird.webp" width="158" alt="Cat and bird: the pounce that comes too late" title="Cat and bird: the pounce that comes too late"></a>
<a href="website/media/scenes/wild-dog-child.mp4"><img src="https://charai.dev/media/scenes/wild-dog-child.webp" width="158" alt="Dog and child: nice to meet you" title="Dog and child: nice to meet you"></a>
<a href="website/media/scenes/wild-elephant-bird.mp4"><img src="https://charai.dev/media/scenes/wild-elephant-bird.webp" width="158" alt="Elephant and bird: a small visitor" title="Elephant and bird: a small visitor"></a>
<a href="website/media/scenes/wild-lion-elephant.mp4"><img src="https://charai.dev/media/scenes/wild-lion-elephant.webp" width="158" alt="Lion and elephant: a standoff" title="Lion and elephant: a standoff"></a>
<a href="website/media/scenes/wild-snake-frog.mp4"><img src="https://charai.dev/media/scenes/wild-snake-frog.webp" width="158" alt="Snake and frog: a miss" title="Snake and frog: a miss"></a>
<a href="website/media/scenes/wild-tiger-deer.mp4"><img src="https://charai.dev/media/scenes/wild-tiger-deer.webp" width="158" alt="Tiger and deer: stalk, startle, chase" title="Tiger and deer: stalk, startle, chase"></a>
<a href="website/media/scenes/wild-zebra-herd.mp4"><img src="https://charai.dev/media/scenes/wild-zebra-herd.webp" width="158" alt="Zebras: a family on the run" title="Zebras: a family on the run"></a>
</p>
<!-- /scenes:together -->

### People

<!-- scenes:people -->
<table>
<tr><td><b><a href="docs/CHARACTERS.md#athlete">athlete</a></b><br><sub><a href="docs/other-styles/SCENES.md#athlete">scripts</a></sub></td><td><a href="website/media/scenes/athlete-hurdle.mp4"><img src="https://charai.dev/media/scenes/athlete-hurdle.webp" width="124" alt="Clear the hurdle" title="Clear the hurdle"></a> <a href="website/media/scenes/athlete-ready.mp4"><img src="https://charai.dev/media/scenes/athlete-ready.webp" width="124" alt="Easy" title="Easy"></a> <a href="website/media/scenes/athlete-sprint.mp4"><img src="https://charai.dev/media/scenes/athlete-sprint.webp" width="124" alt="Personal best" title="Personal best"></a> <a href="website/media/scenes/athlete-winner.mp4"><img src="https://charai.dev/media/scenes/athlete-winner.webp" width="124" alt="First place" title="First place"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#baker">baker</a></b><br><sub><a href="docs/other-styles/SCENES.md#baker">scripts</a></sub></td><td><a href="website/media/scenes/baker-clap.mp4"><img src="https://charai.dev/media/scenes/baker-clap.webp" width="124" alt="The bread is ready" title="The bread is ready"></a> <a href="website/media/scenes/baker-laugh.mp4"><img src="https://charai.dev/media/scenes/baker-laugh.webp" width="124" alt="The Baker has a belly laugh" title="The Baker has a belly laugh"></a> <a href="website/media/scenes/baker-proud.mp4"><img src="https://charai.dev/media/scenes/baker-proud.webp" width="124" alt="The Baker shows off" title="The Baker shows off"></a> <a href="website/media/scenes/baker-yawn.mp4"><img src="https://charai.dev/media/scenes/baker-yawn.webp" width="124" alt="The Baker is up before the sun" title="The Baker is up before the sun"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#bigman">bigman</a></b><br><sub><a href="docs/other-styles/SCENES.md#bigman">scripts</a></sub></td><td><a href="website/media/scenes/bigman-hurry.mp4"><img src="https://charai.dev/media/scenes/bigman-hurry.webp" width="124" alt="Bigman hurries" title="Bigman hurries"></a> <a href="website/media/scenes/bigman-laugh.mp4"><img src="https://charai.dev/media/scenes/bigman-laugh.webp" width="124" alt="Bigman gets the joke" title="Bigman gets the joke"></a> <a href="website/media/scenes/bigman-shrug.mp4"><img src="https://charai.dev/media/scenes/bigman-shrug.webp" width="124" alt="Bigman does not mind" title="Bigman does not mind"></a> <a href="website/media/scenes/bigman-shy.mp4"><img src="https://charai.dev/media/scenes/bigman-shy.webp" width="124" alt="Bigman says hello, shyly" title="Bigman says hello, shyly"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#bram">bram</a></b><br><sub><a href="docs/other-styles/SCENES.md#bram">scripts</a></sub></td><td><a href="website/media/scenes/bram-angry.mp4"><img src="https://charai.dev/media/scenes/bram-angry.webp" width="124" alt="Bram is angry" title="Bram is angry"></a> <a href="website/media/scenes/bram-forgot.mp4"><img src="https://charai.dev/media/scenes/bram-forgot.webp" width="124" alt="Bram forgot his bait" title="Bram forgot his bait"></a> <a href="website/media/scenes/bram-laugh.mp4"><img src="https://charai.dev/media/scenes/bram-laugh.webp" width="124" alt="Bram laughs" title="Bram laughs"></a> <a href="website/media/scenes/bram-sit.mp4"><img src="https://charai.dev/media/scenes/bram-sit.webp" width="124" alt="Bram sits down" title="Bram sits down"></a> <a href="website/media/scenes/bram-yawn.mp4"><img src="https://charai.dev/media/scenes/bram-yawn.webp" width="124" alt="Bram yawns and stretches" title="Bram yawns and stretches"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#captain">captain</a></b><br><sub><a href="docs/other-styles/SCENES.md#captain">scripts</a></sub></td><td><a href="website/media/scenes/captain-angry.mp4"><img src="https://charai.dev/media/scenes/captain-angry.webp" width="124" alt="The Captain has had enough" title="The Captain has had enough"></a> <a href="website/media/scenes/captain-lookout.mp4"><img src="https://charai.dev/media/scenes/captain-lookout.webp" width="124" alt="The Captain looks out to sea" title="The Captain looks out to sea"></a> <a href="website/media/scenes/captain-salute.mp4"><img src="https://charai.dev/media/scenes/captain-salute.webp" width="124" alt="The Captain salutes" title="The Captain salutes"></a> <a href="website/media/scenes/captain-stroll.mp4"><img src="https://charai.dev/media/scenes/captain-stroll.webp" width="124" alt="The Captain takes his walk" title="The Captain takes his walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#duchess">duchess</a></b><br><sub><a href="docs/other-styles/SCENES.md#duchess">scripts</a></sub></td><td><a href="website/media/scenes/duchess-dismiss.mp4"><img src="https://charai.dev/media/scenes/duchess-dismiss.webp" width="124" alt="Her Grace is not amused" title="Her Grace is not amused"></a> <a href="website/media/scenes/duchess-entrance.mp4"><img src="https://charai.dev/media/scenes/duchess-entrance.webp" width="124" alt="Her Grace arrives" title="Her Grace arrives"></a> <a href="website/media/scenes/duchess-shock.mp4"><img src="https://charai.dev/media/scenes/duchess-shock.webp" width="124" alt="Well, I never" title="Well, I never"></a> <a href="website/media/scenes/duchess-wait.mp4"><img src="https://charai.dev/media/scenes/duchess-wait.webp" width="124" alt="Her Grace waits" title="Her Grace waits"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#finn">finn</a></b><br><sub><a href="docs/other-styles/SCENES.md#finn">scripts</a></sub></td><td><a href="website/media/scenes/finn-cold.mp4"><img src="https://charai.dev/media/scenes/finn-cold.webp" width="124" alt="Finn is cold" title="Finn is cold"></a> <a href="website/media/scenes/finn-scared.mp4"><img src="https://charai.dev/media/scenes/finn-scared.webp" width="124" alt="Finn is scared" title="Finn is scared"></a> <a href="website/media/scenes/finn-sneak.mp4"><img src="https://charai.dev/media/scenes/finn-sneak.webp" width="124" alt="Finn sneaks" title="Finn sneaks"></a> <a href="website/media/scenes/finn-trip.mp4"><img src="https://charai.dev/media/scenes/finn-trip.webp" width="124" alt="Finn trips" title="Finn trips"></a> <a href="website/media/scenes/finn-whisper.mp4"><img src="https://charai.dev/media/scenes/finn-whisper.webp" width="124" alt="Finn whispers a secret" title="Finn whispers a secret"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#gramps">gramps</a></b><br><sub><a href="docs/other-styles/SCENES.md#gramps">scripts</a></sub></td><td><a href="website/media/scenes/gramps-bus.mp4"><img src="https://charai.dev/media/scenes/gramps-bus.webp" width="124" alt="Gramps runs for the bus" title="Gramps runs for the bus"></a> <a href="website/media/scenes/gramps-clap.mp4"><img src="https://charai.dev/media/scenes/gramps-clap.webp" width="124" alt="Gramps is delighted" title="Gramps is delighted"></a> <a href="website/media/scenes/gramps-forgot.mp4"><img src="https://charai.dev/media/scenes/gramps-forgot.webp" width="124" alt="Where was I going" title="Where was I going"></a> <a href="website/media/scenes/gramps-watch.mp4"><img src="https://charai.dev/media/scenes/gramps-watch.webp" width="124" alt="Is that the time" title="Is that the time"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#gran">gran</a></b><br><sub><a href="docs/other-styles/SCENES.md#gran">scripts</a></sub></td><td><a href="website/media/scenes/gran-dance.mp4"><img src="https://charai.dev/media/scenes/gran-dance.webp" width="124" alt="Gran dances a little" title="Gran dances a little"></a> <a href="website/media/scenes/gran-laugh.mp4"><img src="https://charai.dev/media/scenes/gran-laugh.webp" width="124" alt="Gran has a good laugh" title="Gran has a good laugh"></a> <a href="website/media/scenes/gran-scold.mp4"><img src="https://charai.dev/media/scenes/gran-scold.webp" width="124" alt="Gran tells someone off" title="Gran tells someone off"></a> <a href="website/media/scenes/gran-walk.mp4"><img src="https://charai.dev/media/scenes/gran-walk.webp" width="124" alt="Gran takes a stroll" title="Gran takes a stroll"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#kai">kai</a></b><br><sub><a href="docs/other-styles/SCENES.md#kai">scripts</a></sub></td><td><a href="website/media/scenes/kai-hello.mp4"><img src="https://charai.dev/media/scenes/kai-hello.webp" width="124" alt="Kai waves hello" title="Kai waves hello"></a> <a href="website/media/scenes/kai-joy.mp4"><img src="https://charai.dev/media/scenes/kai-joy.webp" width="124" alt="Kai runs in and jumps for joy" title="Kai runs in and jumps for joy"></a> <a href="website/media/scenes/kai-proud.mp4"><img src="https://charai.dev/media/scenes/kai-proud.webp" width="124" alt="Kai draws himself up" title="Kai draws himself up"></a> <a href="website/media/scenes/kai-sneak.mp4"><img src="https://charai.dev/media/scenes/kai-sneak.webp" width="124" alt="Kai sneaks" title="Kai sneaks"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#mannequin">mannequin</a></b><br><sub><a href="docs/other-styles/SCENES.md#mannequin">scripts</a></sub></td><td><a href="website/media/scenes/mannequin-jump.mp4"><img src="https://charai.dev/media/scenes/mannequin-jump.webp" width="124" alt="Mannequin jumps" title="Mannequin jumps"></a> <a href="website/media/scenes/mannequin-run.mp4"><img src="https://charai.dev/media/scenes/mannequin-run.webp" width="124" alt="Mannequin runs" title="Mannequin runs"></a> <a href="website/media/scenes/mannequin-turn.mp4"><img src="https://charai.dev/media/scenes/mannequin-turn.webp" width="124" alt="Mannequin turns to camera" title="Mannequin turns to camera"></a> <a href="website/media/scenes/mannequin-walk.mp4"><img src="https://charai.dev/media/scenes/mannequin-walk.webp" width="124" alt="Mannequin walks" title="Mannequin walks"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#mia">mia</a></b><br><sub><a href="docs/other-styles/SCENES.md#mia">scripts</a></sub></td><td><a href="website/media/scenes/mia-fall.mp4"><img src="https://charai.dev/media/scenes/mia-fall.webp" width="124" alt="Mia falls on her bottom" title="Mia falls on her bottom"></a> <a href="website/media/scenes/mia-hello.mp4"><img src="https://charai.dev/media/scenes/mia-hello.webp" width="124" alt="Mia says hello" title="Mia says hello"></a> <a href="website/media/scenes/mia-shy.mp4"><img src="https://charai.dev/media/scenes/mia-shy.webp" width="124" alt="Mia is shy" title="Mia is shy"></a> <a href="website/media/scenes/mia-skip.mp4"><img src="https://charai.dev/media/scenes/mia-skip.webp" width="124" alt="Mia skips along" title="Mia skips along"></a> <a href="website/media/scenes/mia-tantrum.mp4"><img src="https://charai.dev/media/scenes/mia-tantrum.webp" width="124" alt="Mia has a tantrum" title="Mia has a tantrum"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#nora">nora</a></b><br><sub><a href="docs/other-styles/SCENES.md#nora">scripts</a></sub></td><td><a href="website/media/scenes/nora-check.mp4"><img src="https://charai.dev/media/scenes/nora-check.webp" width="124" alt="Nora checks the track" title="Nora checks the track"></a> <a href="website/media/scenes/nora-comeon.mp4"><img src="https://charai.dev/media/scenes/nora-comeon.webp" width="124" alt="Nora calls them over" title="Nora calls them over"></a> <a href="website/media/scenes/nora-hurry.mp4"><img src="https://charai.dev/media/scenes/nora-hurry.webp" width="124" alt="Nora has places to be" title="Nora has places to be"></a> <a href="website/media/scenes/nora-leap.mp4"><img src="https://charai.dev/media/scenes/nora-leap.webp" width="124" alt="Nora clears the gap" title="Nora clears the gap"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#oldman">oldman</a></b><br><sub><a href="docs/other-styles/SCENES.md#oldman">scripts</a></sub></td><td><a href="website/media/scenes/oldman-greet.mp4"><img src="https://charai.dev/media/scenes/oldman-greet.webp" width="124" alt="A slow greeting" title="A slow greeting"></a> <a href="website/media/scenes/oldman-no.mp4"><img src="https://charai.dev/media/scenes/oldman-no.webp" width="124" alt="Not so fast" title="Not so fast"></a> <a href="website/media/scenes/oldman-sky.mp4"><img src="https://charai.dev/media/scenes/oldman-sky.webp" width="124" alt="The Old Man reads the sky" title="The Old Man reads the sky"></a> <a href="website/media/scenes/oldman-think.mp4"><img src="https://charai.dev/media/scenes/oldman-think.webp" width="124" alt="The Old Man considers" title="The Old Man considers"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#otto">otto</a></b><br><sub><a href="docs/other-styles/SCENES.md#otto">scripts</a></sub></td><td><a href="website/media/scenes/otto-bow.mp4"><img src="https://charai.dev/media/scenes/otto-bow.webp" width="124" alt="Otto bows" title="Otto bows"></a> <a href="website/media/scenes/otto-explain.mp4"><img src="https://charai.dev/media/scenes/otto-explain.webp" width="124" alt="Otto explains" title="Otto explains"></a> <a href="website/media/scenes/otto-late.mp4"><img src="https://charai.dev/media/scenes/otto-late.webp" width="124" alt="Otto checks the time" title="Otto checks the time"></a> <a href="website/media/scenes/otto-think.mp4"><img src="https://charai.dev/media/scenes/otto-think.webp" width="124" alt="Otto has an idea" title="Otto has an idea"></a> <a href="website/media/scenes/otto-trudge.mp4"><img src="https://charai.dev/media/scenes/otto-trudge.webp" width="124" alt="Otto walks slowly" title="Otto walks slowly"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#pia">pia</a></b><br><sub><a href="docs/other-styles/SCENES.md#pia">scripts</a></sub></td><td><a href="website/media/scenes/pia-clap.mp4"><img src="https://charai.dev/media/scenes/pia-clap.webp" width="124" alt="Pia claps" title="Pia claps"></a> <a href="website/media/scenes/pia-dance.mp4"><img src="https://charai.dev/media/scenes/pia-dance.webp" width="124" alt="Pia dances" title="Pia dances"></a> <a href="website/media/scenes/pia-goal.mp4"><img src="https://charai.dev/media/scenes/pia-goal.webp" width="124" alt="Pia celebrates" title="Pia celebrates"></a> <a href="website/media/scenes/pia-shrug.mp4"><img src="https://charai.dev/media/scenes/pia-shrug.webp" width="124" alt="Pia does not know" title="Pia does not know"></a> <a href="website/media/scenes/pia-sprint.mp4"><img src="https://charai.dev/media/scenes/pia-sprint.webp" width="124" alt="Pia sprints and jumps" title="Pia sprints and jumps"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#ren">ren</a></b><br><sub><a href="docs/other-styles/SCENES.md#ren">scripts</a></sub></td><td><a href="website/media/scenes/ren-count.mp4"><img src="https://charai.dev/media/scenes/ren-count.webp" width="124" alt="Ren counts it out" title="Ren counts it out"></a> <a href="website/media/scenes/ren-dash.mp4"><img src="https://charai.dev/media/scenes/ren-dash.webp" width="124" alt="Ren dashes" title="Ren dashes"></a> <a href="website/media/scenes/ren-idea.mp4"><img src="https://charai.dev/media/scenes/ren-idea.webp" width="124" alt="Ren has an idea" title="Ren has an idea"></a> <a href="website/media/scenes/ren-sneak.mp4"><img src="https://charai.dev/media/scenes/ren-sneak.webp" width="124" alt="Ren sneaks up and peeps" title="Ren sneaks up and peeps"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#rosa">rosa</a></b><br><sub><a href="docs/other-styles/SCENES.md#rosa">scripts</a></sub></td><td><a href="website/media/scenes/rosa-cry.mp4"><img src="https://charai.dev/media/scenes/rosa-cry.webp" width="124" alt="Rosa cries" title="Rosa cries"></a> <a href="website/media/scenes/rosa-curtsy.mp4"><img src="https://charai.dev/media/scenes/rosa-curtsy.webp" width="124" alt="Rosa takes her bow" title="Rosa takes her bow"></a> <a href="website/media/scenes/rosa-gasp.mp4"><img src="https://charai.dev/media/scenes/rosa-gasp.webp" width="124" alt="Rosa is shocked" title="Rosa is shocked"></a> <a href="website/media/scenes/rosa-proud.mp4"><img src="https://charai.dev/media/scenes/rosa-proud.webp" width="124" alt="Rosa is proud" title="Rosa is proud"></a> <a href="website/media/scenes/rosa-sing.mp4"><img src="https://charai.dev/media/scenes/rosa-sing.webp" width="124" alt="Rosa sings" title="Rosa sings"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#skye">skye</a></b><br><sub><a href="docs/other-styles/SCENES.md#skye">scripts</a></sub></td><td><a href="website/media/scenes/skye-bus.mp4"><img src="https://charai.dev/media/scenes/skye-bus.webp" width="124" alt="Skye flags down the bus" title="Skye flags down the bus"></a> <a href="website/media/scenes/skye-dance.mp4"><img src="https://charai.dev/media/scenes/skye-dance.webp" width="124" alt="Skye dances to her song" title="Skye dances to her song"></a> <a href="website/media/scenes/skye-look.mp4"><img src="https://charai.dev/media/scenes/skye-look.webp" width="124" alt="Skye takes in the city" title="Skye takes in the city"></a> <a href="website/media/scenes/skye-stroll.mp4"><img src="https://charai.dev/media/scenes/skye-stroll.webp" width="124" alt="Skye strolls with music on" title="Skye strolls with music on"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#tallwoman">tallwoman</a></b><br><sub><a href="docs/other-styles/SCENES.md#tallwoman">scripts</a></sub></td><td><a href="website/media/scenes/tallwoman-daydream.mp4"><img src="https://charai.dev/media/scenes/tallwoman-daydream.webp" width="124" alt="Head in the clouds" title="Head in the clouds"></a> <a href="website/media/scenes/tallwoman-late.mp4"><img src="https://charai.dev/media/scenes/tallwoman-late.webp" width="124" alt="Iris remembers the time" title="Iris remembers the time"></a> <a href="website/media/scenes/tallwoman-trip.mp4"><img src="https://charai.dev/media/scenes/tallwoman-trip.webp" width="124" alt="Mind your feet" title="Mind your feet"></a> <a href="website/media/scenes/tallwoman-yawn.mp4"><img src="https://charai.dev/media/scenes/tallwoman-yawn.webp" width="124" alt="A very long stretch" title="A very long stretch"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#teen">teen</a></b><br><sub><a href="docs/other-styles/SCENES.md#teen">scripts</a></sub></td><td><a href="website/media/scenes/teen-late.mp4"><img src="https://charai.dev/media/scenes/teen-late.webp" width="124" alt="Too late" title="Too late"></a> <a href="website/media/scenes/teen-shrug.mp4"><img src="https://charai.dev/media/scenes/teen-shrug.webp" width="124" alt="Dunno" title="Dunno"></a> <a href="website/media/scenes/teen-slouch.mp4"><img src="https://charai.dev/media/scenes/teen-slouch.webp" width="124" alt="Waiting, again" title="Waiting, again"></a> <a href="website/media/scenes/teen-time.mp4"><img src="https://charai.dev/media/scenes/teen-time.webp" width="124" alt="Monday morning" title="Monday morning"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#tess">tess</a></b><br><sub><a href="docs/other-styles/SCENES.md#tess">scripts</a></sub></td><td><a href="website/media/scenes/tess-brave.mp4"><img src="https://charai.dev/media/scenes/tess-brave.webp" width="124" alt="Tess is scared, then brave" title="Tess is scared, then brave"></a> <a href="website/media/scenes/tess-clap.mp4"><img src="https://charai.dev/media/scenes/tess-clap.webp" width="124" alt="Tess runs up and claps" title="Tess runs up and claps"></a> <a href="website/media/scenes/tess-look.mp4"><img src="https://charai.dev/media/scenes/tess-look.webp" width="124" alt="Tess looks around" title="Tess looks around"></a> <a href="website/media/scenes/tess-skip.mp4"><img src="https://charai.dev/media/scenes/tess-skip.webp" width="124" alt="Tess goes skipping" title="Tess goes skipping"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#titan">titan</a></b><br><sub><a href="docs/other-styles/SCENES.md#titan">scripts</a></sub></td><td><a href="website/media/scenes/titan-score.mp4"><img src="https://charai.dev/media/scenes/titan-score.webp" width="124" alt="Number seven scores" title="Number seven scores"></a> <a href="website/media/scenes/titan-stomp.mp4"><img src="https://charai.dev/media/scenes/titan-stomp.webp" width="124" alt="Titan wants the ball" title="Titan wants the ball"></a> <a href="website/media/scenes/titan-throw.mp4"><img src="https://charai.dev/media/scenes/titan-throw.webp" width="124" alt="The long pass" title="The long pass"></a> <a href="website/media/scenes/titan-wall.mp4"><img src="https://charai.dev/media/scenes/titan-wall.webp" width="124" alt="Nobody gets past" title="Nobody gets past"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#toddler">toddler</a></b><br><sub><a href="docs/other-styles/SCENES.md#toddler">scripts</a></sub></td><td><a href="website/media/scenes/toddler-charge.mp4"><img src="https://charai.dev/media/scenes/toddler-charge.webp" width="124" alt="Full steam ahead" title="Full steam ahead"></a> <a href="website/media/scenes/toddler-curious.mp4"><img src="https://charai.dev/media/scenes/toddler-curious.webp" width="124" alt="What is that" title="What is that"></a> <a href="website/media/scenes/toddler-no.mp4"><img src="https://charai.dev/media/scenes/toddler-no.webp" width="124" alt="Stubborn" title="Stubborn"></a> <a href="website/media/scenes/toddler-tantrum.mp4"><img src="https://charai.dev/media/scenes/toddler-tantrum.webp" width="124" alt="No, and stamping" title="No, and stamping"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#tot">tot</a></b><br><sub><a href="docs/other-styles/SCENES.md#tot">scripts</a></sub></td><td><a href="website/media/scenes/tot-clap.mp4"><img src="https://charai.dev/media/scenes/tot-clap.webp" width="124" alt="Tot claps for everything" title="Tot claps for everything"></a> <a href="website/media/scenes/tot-run.mp4"><img src="https://charai.dev/media/scenes/tot-run.webp" width="124" alt="Tot runs for joy" title="Tot runs for joy"></a> <a href="website/media/scenes/tot-wobble.mp4"><img src="https://charai.dev/media/scenes/tot-wobble.webp" width="124" alt="Tot wobbles and sits down" title="Tot wobbles and sits down"></a> <a href="website/media/scenes/tot-wow.mp4"><img src="https://charai.dev/media/scenes/tot-wow.webp" width="124" alt="Tot sees something wonderful" title="Tot sees something wonderful"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#vera">vera</a></b><br><sub><a href="docs/other-styles/SCENES.md#vera">scripts</a></sub></td><td><a href="website/media/scenes/vera-bow.mp4"><img src="https://charai.dev/media/scenes/vera-bow.webp" width="124" alt="Vera takes her bow" title="Vera takes her bow"></a> <a href="website/media/scenes/vera-horizon.mp4"><img src="https://charai.dev/media/scenes/vera-horizon.webp" width="124" alt="Vera watches the horizon" title="Vera watches the horizon"></a> <a href="website/media/scenes/vera-story.mp4"><img src="https://charai.dev/media/scenes/vera-story.webp" width="124" alt="Vera explains" title="Vera explains"></a> <a href="website/media/scenes/vera-stroll.mp4"><img src="https://charai.dev/media/scenes/vera-stroll.webp" width="124" alt="Vera takes the evening air" title="Vera takes the evening air"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#zuri">zuri</a></b><br><sub><a href="docs/other-styles/SCENES.md#zuri">scripts</a></sub></td><td><a href="website/media/scenes/zuri-arms-crossed.mp4"><img src="https://charai.dev/media/scenes/zuri-arms-crossed.webp" width="124" alt="Zuri is not impressed" title="Zuri is not impressed"></a> <a href="website/media/scenes/zuri-lookout.mp4"><img src="https://charai.dev/media/scenes/zuri-lookout.webp" width="124" alt="Zuri spots something" title="Zuri spots something"></a> <a href="website/media/scenes/zuri-turn.mp4"><img src="https://charai.dev/media/scenes/zuri-turn.webp" width="124" alt="Zuri turns to the camera" title="Zuri turns to the camera"></a> <a href="website/media/scenes/zuri-turn-round.mp4"><img src="https://charai.dev/media/scenes/zuri-turn-round.webp" width="124" alt="Zuri turns right round" title="Zuri turns right round"></a> <a href="website/media/scenes/zuri-walk-run.mp4"><img src="https://charai.dev/media/scenes/zuri-walk-run.webp" width="124" alt="Zuri walks, then runs" title="Zuri walks, then runs"></a></td></tr>
</table>
<!-- /scenes:people -->

### Animals

<!-- scenes:animals -->
<table>
<tr><td><b><a href="docs/CHARACTERS.md#bear">bear</a></b><br><sub><a href="docs/other-styles/SCENES.md#bear">scripts</a></sub></td><td><a href="website/media/scenes/bear-run.mp4"><img src="https://charai.dev/media/scenes/bear-run.webp" width="124" alt="Bruno the bear: runs" title="Bruno the bear: runs"></a> <a href="website/media/scenes/bear-sit.mp4"><img src="https://charai.dev/media/scenes/bear-sit.webp" width="124" alt="Bruno the bear: sits down and looks round" title="Bruno the bear: sits down and looks round"></a> <a href="website/media/scenes/bear-sniff.mp4"><img src="https://charai.dev/media/scenes/bear-sniff.webp" width="124" alt="Bruno the bear: sniffs the ground" title="Bruno the bear: sniffs the ground"></a> <a href="website/media/scenes/bear-walk.mp4"><img src="https://charai.dev/media/scenes/bear-walk.webp" width="124" alt="Bruno the bear: a heavy walk" title="Bruno the bear: a heavy walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#bird">bird</a></b><br><sub><a href="docs/other-styles/SCENES.md#bird">scripts</a></sub></td><td><a href="website/media/scenes/bird-flutter.mp4"><img src="https://charai.dev/media/scenes/bird-flutter.webp" width="124" alt="Kiwi the bird: flutters up and down" title="Kiwi the bird: flutters up and down"></a> <a href="website/media/scenes/bird-fly.mp4"><img src="https://charai.dev/media/scenes/bird-fly.webp" width="124" alt="Kiwi the bird: flies across" title="Kiwi the bird: flies across"></a> <a href="website/media/scenes/bird-hop.mp4"><img src="https://charai.dev/media/scenes/bird-hop.webp" width="124" alt="Kiwi the bird: hops and pecks" title="Kiwi the bird: hops and pecks"></a> <a href="website/media/scenes/bird-sing.mp4"><img src="https://charai.dev/media/scenes/bird-sing.webp" width="124" alt="Kiwi the bird: sings" title="Kiwi the bird: sings"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#camel">camel</a></b><br><sub><a href="docs/other-styles/SCENES.md#camel">scripts</a></sub></td><td><a href="website/media/scenes/camel-lie.mp4"><img src="https://charai.dev/media/scenes/camel-lie.webp" width="124" alt="Kamal the camel: kneels down to rest" title="Kamal the camel: kneels down to rest"></a> <a href="website/media/scenes/camel-look.mp4"><img src="https://charai.dev/media/scenes/camel-look.webp" width="124" alt="Kamal the camel: looks around" title="Kamal the camel: looks around"></a> <a href="website/media/scenes/camel-pace.mp4"><img src="https://charai.dev/media/scenes/camel-pace.webp" width="124" alt="Kamal the camel: paces, both legs of one side together" title="Kamal the camel: paces, both legs of one side together"></a> <a href="website/media/scenes/camel-walk.mp4"><img src="https://charai.dev/media/scenes/camel-walk.webp" width="124" alt="Kamal the camel: a rocking walk" title="Kamal the camel: a rocking walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#cat">cat</a></b><br><sub><a href="docs/other-styles/SCENES.md#cat">scripts</a></sub></td><td><a href="website/media/scenes/cat-meow.mp4"><img src="https://charai.dev/media/scenes/cat-meow.webp" width="124" alt="Mimi the cat: sits and meows" title="Mimi the cat: sits and meows"></a> <a href="website/media/scenes/cat-pounce.mp4"><img src="https://charai.dev/media/scenes/cat-pounce.webp" width="124" alt="Mimi the cat: wiggles and pounces" title="Mimi the cat: wiggles and pounces"></a> <a href="website/media/scenes/cat-stretch.mp4"><img src="https://charai.dev/media/scenes/cat-stretch.webp" width="124" alt="Mimi the cat: stretches and sits" title="Mimi the cat: stretches and sits"></a> <a href="website/media/scenes/cat-walk.mp4"><img src="https://charai.dev/media/scenes/cat-walk.webp" width="124" alt="Mimi the cat: a neat walk" title="Mimi the cat: a neat walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#deer">deer</a></b><br><sub><a href="docs/other-styles/SCENES.md#deer">scripts</a></sub></td><td><a href="website/media/scenes/deer-bound.mp4"><img src="https://charai.dev/media/scenes/deer-bound.webp" width="124" alt="Dara the deer: bounds away" title="Dara the deer: bounds away"></a> <a href="website/media/scenes/deer-graze.mp4"><img src="https://charai.dev/media/scenes/deer-graze.webp" width="124" alt="Dara the deer: grazes, then looks up" title="Dara the deer: grazes, then looks up"></a> <a href="website/media/scenes/deer-trot.mp4"><img src="https://charai.dev/media/scenes/deer-trot.webp" width="124" alt="Dara the deer: trots" title="Dara the deer: trots"></a> <a href="website/media/scenes/deer-walk.mp4"><img src="https://charai.dev/media/scenes/deer-walk.webp" width="124" alt="Dara the deer: a light walk" title="Dara the deer: a light walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#dog">dog</a></b><br><sub><a href="docs/other-styles/SCENES.md#dog">scripts</a></sub></td><td><a href="website/media/scenes/dog-bark.mp4"><img src="https://charai.dev/media/scenes/dog-bark.webp" width="124" alt="Rex the dog: hears something and barks" title="Rex the dog: hears something and barks"></a> <a href="website/media/scenes/dog-run.mp4"><img src="https://charai.dev/media/scenes/dog-run.webp" width="124" alt="Rex the dog: runs flat out" title="Rex the dog: runs flat out"></a> <a href="website/media/scenes/dog-sniff.mp4"><img src="https://charai.dev/media/scenes/dog-sniff.webp" width="124" alt="Rex the dog: sniffs, then shakes" title="Rex the dog: sniffs, then shakes"></a> <a href="website/media/scenes/dog-trot.mp4"><img src="https://charai.dev/media/scenes/dog-trot.webp" width="124" alt="Rex the dog: trots in and sits" title="Rex the dog: trots in and sits"></a> <a href="website/media/scenes/dog-walk.mp4"><img src="https://charai.dev/media/scenes/dog-walk.webp" width="124" alt="Rex the dog: an easy walk" title="Rex the dog: an easy walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#eagle">eagle</a></b><br><sub><a href="docs/other-styles/SCENES.md#eagle">scripts</a></sub></td><td><a href="website/media/scenes/eagle-flight.mp4"><img src="https://charai.dev/media/scenes/eagle-flight.webp" width="124" alt="Aru the eagle: takes off, flies and lands" title="Aru the eagle: takes off, flies and lands"></a> <a href="website/media/scenes/eagle-fly.mp4"><img src="https://charai.dev/media/scenes/eagle-fly.webp" width="124" alt="Aru the eagle: beats its wings in flight" title="Aru the eagle: beats its wings in flight"></a> <a href="website/media/scenes/eagle-perch.mp4"><img src="https://charai.dev/media/scenes/eagle-perch.webp" width="124" alt="Aru the eagle: opens its wings" title="Aru the eagle: opens its wings"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#elephant">elephant</a></b><br><sub><a href="docs/other-styles/SCENES.md#elephant">scripts</a></sub></td><td><a href="website/media/scenes/elephant-charge.mp4"><img src="https://charai.dev/media/scenes/elephant-charge.webp" width="124" alt="Tembo the elephant: charges with ears wide" title="Tembo the elephant: charges with ears wide"></a> <a href="website/media/scenes/elephant-curl.mp4"><img src="https://charai.dev/media/scenes/elephant-curl.webp" width="124" alt="Tembo the elephant: curls the trunk" title="Tembo the elephant: curls the trunk"></a> <a href="website/media/scenes/elephant-trumpet.mp4"><img src="https://charai.dev/media/scenes/elephant-trumpet.webp" width="124" alt="Tembo the elephant: lifts the trunk and trumpets" title="Tembo the elephant: lifts the trunk and trumpets"></a> <a href="website/media/scenes/elephant-walk.mp4"><img src="https://charai.dev/media/scenes/elephant-walk.webp" width="124" alt="Tembo the elephant: walks" title="Tembo the elephant: walks"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#frog">frog</a></b><br><sub><a href="docs/other-styles/SCENES.md#frog">scripts</a></sub></td><td><a href="website/media/scenes/frog-croak.mp4"><img src="https://charai.dev/media/scenes/frog-croak.webp" width="124" alt="Hop the frog: croaks" title="Hop the frog: croaks"></a> <a href="website/media/scenes/frog-hop.mp4"><img src="https://charai.dev/media/scenes/frog-hop.webp" width="124" alt="Hop the frog: hops along" title="Hop the frog: hops along"></a> <a href="website/media/scenes/frog-leap.mp4"><img src="https://charai.dev/media/scenes/frog-leap.webp" width="124" alt="Hop the frog: one long leap" title="Hop the frog: one long leap"></a> <a href="website/media/scenes/frog-tongue.mp4"><img src="https://charai.dev/media/scenes/frog-tongue.webp" width="124" alt="Hop the frog: shoots its tongue" title="Hop the frog: shoots its tongue"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#lamb">lamb</a></b><br><sub><a href="docs/other-styles/SCENES.md#lamb">scripts</a></sub></td><td><a href="website/media/scenes/lamb-bleat.mp4"><img src="https://charai.dev/media/scenes/lamb-bleat.webp" width="124" alt="Woolly the lamb: bleats and wags" title="Woolly the lamb: bleats and wags"></a> <a href="website/media/scenes/lamb-hop.mp4"><img src="https://charai.dev/media/scenes/lamb-hop.webp" width="124" alt="Woolly the lamb: hops on stiff legs" title="Woolly the lamb: hops on stiff legs"></a> <a href="website/media/scenes/lamb-run.mp4"><img src="https://charai.dev/media/scenes/lamb-run.webp" width="124" alt="Woolly the lamb: runs" title="Woolly the lamb: runs"></a> <a href="website/media/scenes/lamb-walk.mp4"><img src="https://charai.dev/media/scenes/lamb-walk.webp" width="124" alt="Woolly the lamb: a small walk" title="Woolly the lamb: a small walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#lion">lion</a></b><br><sub><a href="docs/other-styles/SCENES.md#lion">scripts</a></sub></td><td><a href="website/media/scenes/lion-rest.mp4"><img src="https://charai.dev/media/scenes/lion-rest.webp" width="124" alt="Leo the lion: lies down to rest" title="Leo the lion: lies down to rest"></a> <a href="website/media/scenes/lion-roar.mp4"><img src="https://charai.dev/media/scenes/lion-roar.webp" width="124" alt="Leo the lion: sits and roars" title="Leo the lion: sits and roars"></a> <a href="website/media/scenes/lion-run.mp4"><img src="https://charai.dev/media/scenes/lion-run.webp" width="124" alt="Leo the lion: runs" title="Leo the lion: runs"></a> <a href="website/media/scenes/lion-walk.mp4"><img src="https://charai.dev/media/scenes/lion-walk.webp" width="124" alt="Leo the lion: walks across the plain" title="Leo the lion: walks across the plain"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#monkey">monkey</a></b><br><sub><a href="docs/other-styles/SCENES.md#monkey">scripts</a></sub></td><td><a href="website/media/scenes/monkey-fruit.mp4"><img src="https://charai.dev/media/scenes/monkey-fruit.webp" width="124" alt="Miko the monkey: sits and picks up a fruit" title="Miko the monkey: sits and picks up a fruit"></a> <a href="website/media/scenes/monkey-run.mp4"><img src="https://charai.dev/media/scenes/monkey-run.webp" width="124" alt="Miko the monkey: runs" title="Miko the monkey: runs"></a> <a href="website/media/scenes/monkey-scratch.mp4"><img src="https://charai.dev/media/scenes/monkey-scratch.webp" width="124" alt="Miko the monkey: sits and scratches" title="Miko the monkey: sits and scratches"></a> <a href="website/media/scenes/monkey-swing.mp4"><img src="https://charai.dev/media/scenes/monkey-swing.webp" width="124" alt="Miko the monkey: swings on a vine" title="Miko the monkey: swings on a vine"></a> <a href="website/media/scenes/monkey-walk.mp4"><img src="https://charai.dev/media/scenes/monkey-walk.webp" width="124" alt="Miko the monkey: walks on all fours" title="Miko the monkey: walks on all fours"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#snake">snake</a></b><br><sub><a href="docs/other-styles/SCENES.md#snake">scripts</a></sub></td><td><a href="website/media/scenes/snake-coil.mp4"><img src="https://charai.dev/media/scenes/snake-coil.webp" width="124" alt="Sasi the snake: coils up" title="Sasi the snake: coils up"></a> <a href="website/media/scenes/snake-rear.mp4"><img src="https://charai.dev/media/scenes/snake-rear.webp" width="124" alt="Sasi the snake: rears and flicks its tongue" title="Sasi the snake: rears and flicks its tongue"></a> <a href="website/media/scenes/snake-slither.mp4"><img src="https://charai.dev/media/scenes/snake-slither.webp" width="124" alt="Sasi the snake: slides along" title="Sasi the snake: slides along"></a> <a href="website/media/scenes/snake-strike.mp4"><img src="https://charai.dev/media/scenes/snake-strike.webp" width="124" alt="Sasi the snake: rears and strikes" title="Sasi the snake: rears and strikes"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#tiger">tiger</a></b><br><sub><a href="docs/other-styles/SCENES.md#tiger">scripts</a></sub></td><td><a href="website/media/scenes/tiger-pounce.mp4"><img src="https://charai.dev/media/scenes/tiger-pounce.webp" width="124" alt="Tara the tiger: stalks, crouches and pounces" title="Tara the tiger: stalks, crouches and pounces"></a> <a href="website/media/scenes/tiger-roar.mp4"><img src="https://charai.dev/media/scenes/tiger-roar.webp" width="124" alt="Tara the tiger: roars" title="Tara the tiger: roars"></a> <a href="website/media/scenes/tiger-spring.mp4"><img src="https://charai.dev/media/scenes/tiger-spring.webp" width="124" alt="Tara the tiger: springs from a crouch into a run" title="Tara the tiger: springs from a crouch into a run"></a> <a href="website/media/scenes/tiger-walk.mp4"><img src="https://charai.dev/media/scenes/tiger-walk.webp" width="124" alt="Tara the tiger: a slow walk" title="Tara the tiger: a slow walk"></a></td></tr>
<tr><td><b><a href="docs/CHARACTERS.md#zebra">zebra</a></b><br><sub><a href="docs/other-styles/SCENES.md#zebra">scripts</a></sub></td><td><a href="website/media/scenes/zebra-gallop.mp4"><img src="https://charai.dev/media/scenes/zebra-gallop.webp" width="124" alt="Zee the zebra: gallops" title="Zee the zebra: gallops"></a> <a href="website/media/scenes/zebra-graze.mp4"><img src="https://charai.dev/media/scenes/zebra-graze.webp" width="124" alt="Zee the zebra: grazes and shakes" title="Zee the zebra: grazes and shakes"></a> <a href="website/media/scenes/zebra-trot.mp4"><img src="https://charai.dev/media/scenes/zebra-trot.webp" width="124" alt="Zee the zebra: trots" title="Zee the zebra: trots"></a> <a href="website/media/scenes/zebra-walk.mp4"><img src="https://charai.dev/media/scenes/zebra-walk.webp" width="124" alt="Zee the zebra: walks" title="Zee the zebra: walks"></a></td></tr>
</table>
<!-- /scenes:animals -->

**Make them yours.** Use one by name (`actor Mia = skin mia at 500`, `puppet Rex = dog at 300`), or start from one and change age, size, hair, clothes and colours. [`docs/CHARACTERS.md`](docs/CHARACTERS.md) has the catalogue and tested recipes.

**Looking for the first characters and clips?** The v1 cast and its motion library still work and are in [`docs/other-styles/CLASSIC.md`](docs/other-styles/CLASSIC.md). Their names now start with `classic-`, such as `classic-kai`.

</details>

<br>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/readme/chapter-create-dark.svg"><img src="https://charai.dev/docs/img/readme/chapter-create-light.svg" width="100%" alt="Chapter 2, Create: try it, install it, write a script, draw a person"></picture></p>

<a id="try-it"></a>

## <img src="https://charai.dev/docs/img/readme/icon-live.svg" width="28" height="28" align="top" alt=""> Try it live

<a href="https://charai.dev/playground/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/readme/playground-dark.webp">
    <img src="https://charai.dev/docs/img/readme/playground-light.webp" width="100%" alt="The CharAI playground in use: a boy runs along a beach, gets afraid, shows his bones and dances while the script writes itself. One word turns evening into night, then a story starts with a chase.">
  </picture>
</a>

**[Open the playground](https://charai.dev/playground/)**: nothing to install, it runs in your browser.

<sub>**Things to try:** pick one of 336 characters, an action and a feeling, and watch the script write itself · show the bones · click "Surprise me" · open a ready story and add a close-up, a taxi or a fire · change one word in the script, such as `evening` to `night` · click "Copy link" to send your film to someone, or "Download video" to save it in full HD.</sub>

<a id="get-started"></a>

## <img src="https://charai.dev/docs/img/readme/icon-start.svg" width="28" height="28" align="top" alt=""> Get started in three steps

Needs Node 22.12 or newer. For pictures and video also Chrome or Edge, and ffmpeg for MP4.

**With Claude Code (the skill).** Only Claude models have been tried.

1. In your project folder, run these four lines. They fetch the engine without the gallery videos.
   ```
   git clone --depth 1 --filter=blob:none --sparse https://github.com/riponcm/CharAI .claude/skills/charai
   cd .claude/skills/charai
   git sparse-checkout set characters stories scenery objects src dist tools docs/other-styles
   npm install
   ```
2. Start Claude Code in that project.
3. Ask: "Use CharAI to make a character, a tall grandmother with a silver bun and a green cardigan, and show her walking in and waving." Say the style too, if you like: cartoon, modern, painted or classic. If you do not, Claude shows you the four looks and asks.

**By yourself, with the engine.**

1. Run the same four lines, with `CharAI` in place of `.claude/skills/charai`.
2. `node tools/check.cjs stories/scenes/mia-hello.char`
3. `node tools/render.cjs stories/scenes/mia-hello.char mia.mp4 --bg=warm`

Your own page, a video editor, making a character, and what to do when a step fails: [`docs/GETTING-STARTED.md`](docs/GETTING-STARTED.md).

<a id="script"></a>

## <img src="https://charai.dev/docs/img/readme/icon-script.svg" width="28" height="28" align="top" alt=""> The script

A film is plain text. This one is complete:

```
film "Hello"
place courtyard

actor Juno {
  who = cartoon juno
  x = -700
  colors { top = red, trousers = navy }
}
actor Leo { who = cartoon leo  x = 270  facing = left }

scene "Morning" {
  0.2  Juno: walk(to=-60, emotion=happy)
  then Juno: wave(), say("Hi Leo!")
  then Leo: jump(emotion=excited)
  then Juno: hold(item=orange)
  then Juno: give(item=orange, to=Leo)
  then Leo: eat(item=orange, emotion=happy)
}
```

<img src="https://charai.dev/docs/img/readme/script-hello.webp" width="100%" alt="The script above as a film: Juno walks up to Leo and waves, Leo jumps, she gives him an orange and he eats it">

Each line is a time, an actor and what they do.

- **`actor`** says who somebody is: name, place, colours. Write it once and use it in every scene.
- **`action`** saves a few moves under one name, so another character can do the same.
- **`scene`** says what happens, and when. `then` waits until the last thing is finished, so a slower walk moves everything after it.
- **How they do it:** `emotion=kind`, `intensity=0.6`, `style=dramatic`, `speed=0.85`, `for=3`, `at=Leo`.
- **The camera and things:** `camera: closeup(Leo)`, `Cab: drive(to=Van)`, `Cab: burn()`.

If a word is wrong, the checker names the line and suggests the right one. Full syntax: [`docs/CARTOON.md`](docs/CARTOON.md) and, for the modern style, [`docs/other-styles/AUTHORING.md`](docs/other-styles/AUTHORING.md).

<a id="what-the-engine-does"></a>

## <img src="https://charai.dev/docs/img/readme/icon-physics.svg" width="28" height="28" align="top" alt=""> What the engine does for you

<table>
  <tr>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/feature-any-body-from-numbers-dark.webp"><img src="https://charai.dev/docs/img/feature-any-body-from-numbers-light.webp" alt="Any body from numbers: six very different bodies jump for joy" width="280"></picture></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/feature-physics-that-settles-dark.webp"><img src="https://charai.dev/docs/img/feature-physics-that-settles-light.webp" alt="Physics that settles: hair and clothes swing and settle after a stop" width="280"></picture></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/feature-moods-change-the-walk-dark.webp"><img src="https://charai.dev/docs/img/feature-moods-change-the-walk-light.webp" alt="Moods change the walk: happy, sad and angry" width="280"></picture></td>
  </tr>
  <tr>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/feature-speech-and-lip-sync-dark.webp"><img src="https://charai.dev/docs/img/feature-speech-and-lip-sync-light.webp" alt="Speech and lip sync: a close-up of a baker talking" width="280"></picture></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/feature-characters-that-touch-dark.webp"><img src="https://charai.dev/docs/img/feature-characters-that-touch-light.webp" alt="Characters that touch: a hug" width="280"></picture></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/feature-one-line-of-script-dark.webp"><img src="https://charai.dev/docs/img/feature-one-line-of-script-light.webp" alt="One line of script: the line is typed while the character does it" width="280"></picture></td>
  </tr>
</table>

<a id="make-your-own"></a>

## <img src="https://charai.dev/docs/img/readme/icon-draw.svg" width="28" height="28" align="top" alt=""> Make your own character

One small file describes a person: age, size, face, hair, clothes, colours and way of walking. The engine draws every pose from it. Ask your agent, or write it yourself:

1. **Describe.** "Use CharAI to make Lena, a strong baker with a red bun and a blue shirt." Or copy [`characters/lena.js`](characters/lena.js): [Draw a new person](docs/DRAW-A-PERSON.md) explains every part.
2. **Look.** `node tools/cartoon.cjs look lena.png lena.js` makes her character sheet: every side, walking, running and six feelings. Look at the hands and the face, change the file, and look again.
3. **Use.** `actor Lena { who = cartoon lena }` and she can do everything the others can.

**A place or an object is missing?** Draw it in the script, with a few lines of text: a sky, hills, water, trees and your own shapes. Evening light, moon and lamps come by themselves. [Draw a background or an object](docs/DRAW-SCENERY.md) has a complete example, and [`stories/her-first-book.char`](stories/her-first-book.char) is a film with its own harbour, boats and postbox.

**Want a better film?** [Make a good film](docs/FILM-CRAFT.md) shows how to get from an idea to a story that people feel: distances, acting, camera and light.

Somebody is missing? **[Suggest a character, a background or an object](https://github.com/riponcm/CharAI/issues/new/choose)**, or [add yours with a pull request](#contribute) so that everyone can use it.

<br>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/readme/chapter-understand-dark.svg"><img src="https://charai.dev/docs/img/readme/chapter-understand-light.svg" width="100%" alt="Chapter 3, Understand: what it saves, where it works, questions"></picture></p>

<a id="one-character"></a>

## <img src="https://charai.dev/docs/img/readme/icon-once.svg" width="28" height="28" align="top" alt=""> One character, every scene

<p align="center">
  <a href="docs/other-styles/SCENES.md#mia"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/one-character-dark.webp"><img src="https://charai.dev/docs/img/one-character-light.webp" alt="One character, every scene: ten short clips of the same girl playing at once, each made by a script of about 240 bytes" width="1280"></picture></a>
</p>

Most AI animation draws the character again for every clip, and you pay for it again each time. Here you make a character **once** and keep it:

- **The same face in every shot.** The look lives in one file, so shot 40 matches shot 1.
- **Long videos stay cheap.** A new scene is a few lines of script. The 206 scenes above average 200 bytes each.
- **The physics is included.** Feet stay planted, weight shifts, and hair, coats and capes follow. Nobody has to describe that to an agent.
- **Change one line, not the film.** Edit the script and render again.

<p align="center">
  <a href="website/media/mia-and-rex.mp4"><img src="https://charai.dev/media/mia-and-rex.webp" width="100%" alt="The twelve scenes of the one-minute film Mia and Rex, playing at once"></a>
</p>

**[Mia and Rex](website/media/mia-and-rex.mp4)** is a one-minute film: 12 scenes, six characters. Claude Sonnet made it with this skill for **166,394 tokens**, in one run. It drew nothing new: the characters came from the library, and its [scene scripts](stories/films/mia-and-rex/) are 4.1 KB of text.

<a id="what-it-saves"></a>

## <img src="https://charai.dev/docs/img/readme/icon-saves.svg" width="28" height="28" align="top" alt=""> What it saves

"Without" means an agent hand-codes each film; the measured baseline is the Lemo-Opuscar style-library workflow. These tests were made with v1; each was run once.

| | Without CharAI | With CharAI |
| --- | --- | --- |
| A character | re-coded inside every film | one file, reused unchanged |
| Two 30-second episodes, Claude Sonnet | 667,202 tokens, 74 minutes | **425,057 tokens, 25 minutes** |
| Two 30-second episodes, Claude Opus | 532,368 tokens, 39 minutes | **477,333 tokens, 33 minutes** |
| Changing one moment | regenerate; the rest may change | edit one line; only what follows from it changes |
| A scenery-rich one-off film (silhouette, Opus) | **318,987 tokens, better-looking** | 391,611 tokens: CharAI lost |
| Views and 3D | anything the agent can code | side, three-quarter, front and back; no 3D |

So use it when characters come back: series, explainers, stories, games. For a single film that is mostly scenery, it is not the cheaper way. The baseline's setup and the engine's own build cost are not counted. More: [`docs/COMPARISON.md`](docs/COMPARISON.md) and [`docs/EVIDENCE.md`](docs/EVIDENCE.md).

<a id="works-with"></a>

## <img src="https://charai.dev/docs/img/readme/icon-works.svg" width="28" height="28" align="top" alt=""> Works with

- **Claude Code and Claude models.** Only Claude models have been tried; any agent that can read a skill file and run Node can use it. The skill is [`SKILL.md`](SKILL.md).
- **Your own page.** One script file, `dist/char.js`, and a `<char-stage>` element (tested: `stories/examples/host.html`, `stories/examples/page.html`).
- **Video editors.** MP4, transparent WebM and ProRes, PNG sequence.
- **Remotion, HyperFrames and GSAP.** Every frame depends only on time (`seek(t)`), as those tools expect. Snippets are in [`docs/HOSTS.md`](docs/HOSTS.md), not yet tested.

The cartoon style brings a few painted places, cars, fire and smoke, and you can [draw your own background](docs/DRAW-SCENERY.md) in the script. Or put the characters over a background from your own tool.

<a id="faq"></a>

## <img src="https://charai.dev/docs/img/readme/icon-faq.svg" width="28" height="28" align="top" alt=""> FAQ

**What is CharAI?**
An open-source 2D character animation engine and agent skill. An AI agent or a person describes a character in a small data file and directs it with a short `.char` script; the engine supplies body, motion, physics, moods, lip sync, contact between characters and props.

**How do I animate a character with Claude Code?**
Put this repository in `.claude/skills/charai/` and ask Claude Code for a character or a film. It reads `SKILL.md`, writes the files, runs the checker, looks at the picture and fixes what is wrong.

**Can I keep one character through a long video?**
Yes, that is what it is for. Keep the character's file, write each scene as its own short script, and join the clips. The one-minute film Mia and Rex was made that way. [The guide](https://charai.dev/guide/long-films.html) has the steps.

**Why use it when new models can animate freehand?**
Freehand animation by new models is improving fast, but each film is drawn from scratch, so you pay for the character again each time and it can come out different. CharAI does that part once. It was tested only with the Claude models named in the evidence page.

**Which models built it?**
It was built with Claude Code. For v1, Claude Fable 5.2 was architect, Claude Opus 5.5 wrote the engine code, and Claude Sonnet wrote characters, actions, scenes and tools. For v2, Claude Opus 5.6 drew the new bodies and motion, and Claude Sonnet made most of the characters and scenes from the written guides.

**Does it need an artist or motion capture?**
No. A person is a list of choices: age, size, face, hair, clothes, colours. Motion comes from the engine's actions, which are a few key poses each.

**What can't it do?**
No 3D, no sound, and only a few painted places. Walking hand in hand and carrying a child are not built. Known faults: [`docs/KNOWN-ISSUES.md`](docs/KNOWN-ISSUES.md). Agents wrote all of the code; no person has reviewed it line by line.

**What licence is it under?**
The engine is under the Apache License 2.0. The ready-made characters are under CC BY 4.0. It has no runtime dependencies.

**Can I use it commercially, and do I have to give credit?**
Yes, commercial use is free. For YouTubers and other creators credit is optional, also when they earn money. Companies and apps that use our ready-made characters must give credit. If you put the engine in an app, website or tool that you share or sell, keep the licence files and the notice with it. Your videos, your scripts and the characters you design are yours.

<br>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/readme/chapter-join-dark.svg"><img src="https://charai.dev/docs/img/readme/chapter-join-light.svg" width="100%" alt="Chapter 4, Join: add a character, share your film, licence"></picture></p>

<a id="contribute"></a>

## <img src="https://charai.dev/docs/img/readme/icon-help.svg" width="28" height="28" align="top" alt=""> Contribute

**New characters, backgrounds and objects are very welcome.** Each one is a small text file, and after your pull request everybody can use it in their films, with your name in the file.

| You drew | Put it in | Guide |
| --- | --- | --- |
| a character | `characters/cartoon/` | [Draw a new person](docs/DRAW-A-PERSON.md) |
| a background | `scenery/` | [Draw a background](docs/DRAW-SCENERY.md#a-background) |
| an object | `objects/` | [Draw an object](docs/DRAW-SCENERY.md#an-object) |
| a story | `stories/` | [Write a script](docs/SCRIPT.md) |

You can also add an action or fix a known issue. Start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

<p align="center">
  <a href="CONTRIBUTING.md"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/contribute-dark.webp"><img src="https://charai.dev/docs/img/contribute-light.webp" alt="Make CharAI better: draw a character, add an action, write an example film, fix a known issue" width="1280"></picture></a>
</p>

<a id="share"></a>

## <img src="https://charai.dev/docs/img/readme/icon-star.svg" width="28" height="28" align="top" alt=""> Star it, share it

<p align="center">
  <a href="https://github.com/riponcm/CharAI"><picture><source media="(prefers-color-scheme: dark)" srcset="https://charai.dev/docs/img/star-dark.webp"><img src="https://charai.dev/docs/img/star-light.webp" alt="Star it. Share it. Seven characters jump for joy as a star fills in." width="1280"></picture></a>
</p>

If CharAI saved you a redraw, press **Star** at the top of this page. It is how other film makers find it. And show people what you made:

[Post on X](https://x.com/intent/post?text=CharAI%3A%20draw%20a%20character%20once%2C%20then%20direct%20it%20with%20a%20script.%20Open-source%202D%20animation%20engine%20for%20AI%20agents.&url=https%3A%2F%2Fgithub.com%2Friponcm%2FCharAI) · [Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Friponcm%2FCharAI&title=CharAI%3A%20draw%20a%20character%20once%2C%20then%20direct%20it%20with%20a%20script.%20Open-source%202D%20animation%20engine%20for%20AI%20agents.) · [LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Friponcm%2FCharAI) · [Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Friponcm%2FCharAI&t=CharAI%3A%202D%20character%20animation%20engine%20for%20AI%20agents) · [Show your film in Discussions](https://github.com/riponcm/CharAI/discussions)

<a id="licence"></a>

## <img src="https://charai.dev/docs/img/readme/icon-licence.svg" width="28" height="28" align="top" alt=""> Licence and credit

CharAI is open source. The engine is Apache 2.0, free for everyone ([`LICENSE`](LICENSE)). The ready-made characters are CC BY 4.0 ([`LICENSE-CHARACTERS`](LICENSE-CHARACTERS)). [`NOTICE`](NOTICE) has the details.

**YouTube and every other creator:** free, also when you earn money. Credit is optional:

```text
Made with CharAI 2D Animation Engine
```

**Companies and apps that use our characters:** credit is required:

```text
Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
```

**Made your own character or object? Please share it.** Everything in our library is under CC BY 4.0, with the name of the person who drew it, so the next film maker can use it too. [`CONTRIBUTING.md`](CONTRIBUTING.md) shows how.
