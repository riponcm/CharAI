// Regenerates everything that lists the character library, from the files themselves:
//   gallery/characters.html          the new-look page (cards, copy buttons, every character's file embedded)
//   gallery/classic-characters.html  the same for the classic (v1) characters
//   docs/CHARACTERS.md, docs/other-styles/CLASSIC.md  the tables between their <!-- characters:... --> markers
//   README.md                        the group pictures between its <!-- characters:groups --> markers, when they are there
// Usage: node tools/characters.cjs [--no-readme]        (also: npm run characters)
// Run it after adding or editing a skin in characters/modern/ or a puppet in characters/animals/, and after adding its
// picture docs/img/characters/<name>.png (people: the six poses of node tools/cast.cjs characters/modern/<name>.js out.png; animals:
// three poses, node tools/beast.cjs; 960 x 540 on warm paper). The popular cast has four poses.
// To add a character: add a line to PEOPLE, POPULAR, ANIMALS or CREATURES below (name, one-line description) and run this.
const { repo, real } = require('./paths.cjs');
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const shell = require('./site/shell.cjs');
const read = p => fs.readFileSync(repo(p), 'utf8').replace(/\r\n/g, '\n');
// keep a file's line endings (the working tree may be CRLF)
const write = (p, s) => { if (p.endsWith('.md')) s = shell.sitePics(s, p); if (fs.existsSync(repo(p)) && read(p) === s.replace(/\r\n/g, '\n')) return; const f = repo(p); const crlf = fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('\r\n'); fs.writeFileSync(f, crlf ? s.replace(/\r?\n/g, '\r\n') : s); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- the roster ----------
// People: name, one line. They are skins in characters/modern/ (docs/other-styles/PEOPLE.md).
const PEOPLE = [
  ['kai', 'A boy of about ten with a dark cowlick and freckles: blue tunic, long red scarf, tan trousers, boots and a wooden toy sword on his back.'],
  ['tess', 'A girl of about seven with chestnut pigtails: yellow tunic, red scarf, dark trousers and red trainers.'],
  ['ren', 'A small girl of about six with a high black bunch: blue dungarees, cream shirt, yellow scarf and trainers.'],
  ['mia', 'A small girl with a navy bob and a tuft: oversized mustard coat with buttons, blue trousers and red boots.'],
  ['finn', 'A thin boy with untidy auburn hair and freckles: green striped shirt, brown shorts, red socks and a red satchel.'],
  ['pia', 'A sturdy, lively girl with a ponytail and an orange headband: green and white striped shirt, dark shorts, white socks and orange trainers.'],
  ['tot', 'A toddler (80 cm) with one blond curl: yellow romper with a blue collar and bare feet.'],
  ['toddler', 'A child of about three with fair hair and a cowlick: ochre jumper, teal trousers and small red boots.'],
  ['teen', 'A lanky teenage boy with a dark quiff: loose green hoodie with a number 7, dark trousers and big orange trainers.'],
  ['skye', 'A slim young woman with a teal bob: purple headphones and backpack, grey hoodie, black jeans and white trainers.'],
  ['nora', 'A practical woman with a brown ponytail: red T-shirt, blue jeans, a broad belt and brown boots.'],
  ['zuri', 'A tall, slim woman with a round afro and a yellow headband: teal dungarees, cream T-shirt, shoulder bag and orange trainers.'],
  ['vera', 'A tall, graceful woman with long locs: emerald gown with a gold hem, gold belt and necklace.'],
  ['tallwoman', 'A very tall, slim woman with long auburn waves: wide purple dress with turquoise trim, belt and necklace.'],
  ['rosa', 'A large, warm woman with a dark bun: long wine-red dress, short gold cape, gold belt and earrings.'],
  ['duchess', 'A tall, haughty older lady with swept-up grey hair: plum gown, wide lilac hat with a feather, gloves and pearls.'],
  ['athlete', 'A muscular sprinter with dark skin: red vest, navy shorts, yellow headband and trainers.'],
  ['titan', 'A very tall, broad man with a fair flat-top: red number 7 vest, black shorts, white headband and long white socks.'],
  ['baker', 'A heavy baker with a dark moustache: tall white hat, white jacket, tan apron, red neckerchief and checked trousers.'],
  ['bigman', 'A very large, shy man with brown curls: long blue smock with mustard braces and big boots.'],
  ['bram', 'A broad barefoot man with a red beard: orange beanie, striped sailor shirt, red braces and rolled-up trousers.'],
  ['captain', 'An old sea captain with a white beard: navy coat with brass buttons, peaked cap and a walking stick.'],
  ['gramps', 'A cheerful old man, bald on top, with round glasses: brown jacket, yellow bow tie and red slippers.'],
  ['gran', 'A small old woman with round glasses: dark beret, lilac dress, plum shawl and a walking stick.'],
  ['oldman', 'A thin old man with long white hair and a pointed beard: long olive coat, orange sash and scarf, and a walking stick.'],
  ['otto', 'A tall, lean old man, bald on top, with a white moustache and glasses: cream shirt, brown apron and navy trousers.'],
  ['mannequin', 'The plain base person: bald, grey-blue skin, a plain grey-blue top and trousers. A good one to copy from.'],
];
// Animals: [name, group, one line, doc, states to leave out of the list (a state the engine lists but the animal does not use)]
const ANIMALS = [
  ['dog', 'four', 'A small terrier with one flop ear and one folded ear, a tan coat, cream chest and a red spotted neckerchief.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['cat', 'four', 'A sleek midnight-blue cat with a white bib and socks, mint eyes and a bell on a yellow collar.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['tiger', 'four', 'An orange tiger with dark stripes, cream cheek ruffs, gold eyes and heavy clawed paws.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['lion', 'four', 'A lion with a large two-tone mane, amber eyes and a tufted tail.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['deer', 'four', 'A slender russet stag with pale spots, a white throat and branching antlers.', 'docs/other-styles/ANIMALS-V2.md', ['bark']],
  ['zebra', 'four', 'A sturdy zebra with bold wrapped stripes, an upright brush mane and a dark muzzle.', 'docs/other-styles/ANIMALS-V2.md', ['bark']],
  ['camel', 'four', 'A sandy one-humped camel with a shaggy crown, sleepy lashes and a woven blanket with tassels.', 'docs/other-styles/ANIMALS-V2.md', ['bark', 'wag']],
  ['elephant', 'four', 'A dusk-blue elephant with big rose-lined ears, ivory tusks and a long trunk.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['bear', 'four', 'A big chestnut bear with a cream crescent on its chest and long pale claws.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['lamb', 'four', 'A woolly lamb with a dark face and legs, soft side ears and a bell on a red collar.', 'docs/other-styles/ANIMALS-V2.md', ['bark']],
  ['bird', 'other', 'A round songbird with a bright blue back, a coral breast and a small crest.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['snake', 'other', 'A honey-yellow snake with plum saddles, a cream belly and a forked tongue.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['frog', 'other', 'A leaf-green frog with gold eyes, dark spots and round toe pads.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['monkey', 'other', 'A chestnut monkey with a heart-shaped face, grasping hands and feet and a long curled tail.', 'docs/other-styles/ANIMALS-V2.md', []],
  ['eagle', 'other', 'An eagle with chocolate wings barred in gold, a cream head and tail and a hooked yellow beak.', 'docs/other-styles/ANIMALS-V2.md', []],
];

// The popular cast: [name, group, title, one line]. People made from the parts in docs/other-styles/PEOPLE.md. All are original designs of a type.
const POPULAR = [
  ['superhero', 'heroes', 'Superhero', 'A broad hero with a dark quiff and a domino mask: teal suit with a sun badge, cream boots and gloves, long marigold cape.'],
  ['superheroine', 'heroes', 'Superheroine', 'An athletic heroine with a round afro and a gem circlet: violet suit with a lightning bolt, gold bracers and boots, short coral cape.'],
  ['nighthero', 'heroes', 'Night hero', 'A lean masked hero in a smooth cowl: dark plum suit with a crescent moon, lilac boots and gloves, long ember cape.'],
  ['ninja', 'heroes', 'Ninja', 'A slim ninja in ink blue: cloth mask, high ponytail, red scarf and sash, wrapped feet and a sword on the back.'],
  ['samurai', 'heroes', 'Samurai', 'A sturdy samurai with a dark moustache: crimson layered armour, a helmet with a gold crest, and a katana.'],
  ['knight', 'heroes', 'Knight', 'A knight in steel plate over a blue tunic: open helmet with an ember plume, sword, and a round shield with a gold star.'],
  ['pirate', 'heroes', 'Pirate', 'A pirate with black curls, an eyepatch and a moustache: skull hat, long plum coat, red sash, tall boots and a sword.'],
  ['viking', 'heroes', 'Viking', 'A big Viking with a braided ginger beard: horned helmet, fur collar, leather armour, green tunic and an axe.'],
  ['treasurehunter', 'heroes', 'Treasure hunter', 'A red-haired explorer with a ponytail: cream shirt, khaki shorts, teal scarf, shoulder bag and a burning torch.'],
  ['cowboy', 'heroes', 'Cowboy', 'A lanky cowboy: wide tan hat, red neckerchief, blue shirt, leather vest with a star badge, jeans and boots.'],
  ['gladiator', 'heroes', 'Gladiator', 'A muscular gladiator: gold helmet with a red crest, one gold shoulder plate, leather skirt, round shield and spear.'],
  ['secretagent', 'heroes', 'Secret agent', 'A calm agent with a sleek red bob: sharp black suit, dark glasses and bright soles.'],

  ['spikefighter', 'games', 'Spiky fighter', 'A young fighter with huge spiky teal hair: white sleeveless top, navy sash and wristbands, loose teal trousers.'],
  ['magicalgirl', 'games', 'Magical girl', 'A girl with pink twin tails and a jewelled tiara: cream dress with a bow, pink gloves and boots, and a star wand.'],
  ['swordhero', 'games', 'Sword hero', 'A young hero with short dark hair: red tunic, brown belt and pouch, a sword and a round green and gold shield.'],
  ['robotpilot', 'games', 'Robot pilot', 'A pilot in a white and ember suit: jet helmet with a blue visor, chest panel, back pack and heavy boots.'],
  ['catstreamer', 'games', 'Cat-eared streamer', 'A young streamer with long lilac hair, cat ears and mint headphones: oversized cream hoodie with a paw print and long socks.'],
  ['elfmage', 'games', 'Elf mage', 'A slender elf with long silver hair: deep green robe with gold trim, a gold circlet and a staff with a glowing gem.'],
  ['dwarfsmith', 'games', 'Dwarf blacksmith', 'A short, stout smith with a braided red beard: goggles, leather apron, bracers and a hammer.'],
  ['orcwarrior', 'games', 'Orc warrior', 'A huge green orc with small tusks and a topknot: leather armour, shoulder guards, bone necklace and an axe.'],
  ['healer', 'games', 'Healer', 'A gentle healer with a dark braid and a circlet: white and mint robe with a heart, and a green book.'],
  ['hoodthief', 'games', 'Hooded thief', 'A thief whose glowing eyes shine from a dark teal hood: ragged cloak, belts, tall boots and a lantern.'],
  ['demonhunter', 'games', 'Demon hunter', 'A swordsman with long black hair and a scar: dark coat with ember edges, crossed strap, tall boots and a katana.'],
  ['gamer', 'games', 'Gamer', 'A teenager with messy brown hair and a glowing headset: purple number 7 hoodie, grey joggers and a coffee.'],

  ['wizard', 'fairytale', 'Wizard', 'An old wizard with a long white beard: midnight-blue robe, a tall starry hat, curled shoes and a gem staff.'],
  ['witch', 'fairytale', 'Witch', 'A young witch with wavy orange hair: bent purple hat, ragged purple dress, orange stockings and a broom.'],
  ['princess', 'fairytale', 'Princess', 'A princess with long dark braids: rose gown with a gold belt, small tiara, necklace and white gloves.'],
  ['prince', 'fairytale', 'Prince', 'A young prince with a tall gold crown: cream coat with gold buttons, red sash, short blue cape and tall boots.'],
  ['fairy', 'fairytale', 'Fairy', 'A tiny fairy with dark curls and pointed ears: petal-pink dress, golden wings, bare feet and a star wand.'],
  ['mermaid', 'fairytale', 'Mermaid', 'A mermaid with midnight-blue hair and a gold circlet: mint top and a coral tail with golden fins. She swims through the air.'],
  ['genie', 'fairytale', 'Genie', 'A violet genie with pink and gold hair like a flame: cream vest, green sash, gold bracers and a curling tail of smoke.'],
  ['elfking', 'fairytale', 'Elf king', 'A tall elf king with long pale hair: a crown of gold leaves and an emerald robe with gold edges.'],
  ['ogre', 'fairytale', 'Ogre', 'A very big ogre with sandy skin, small horns, tusks and a moustache: patched red vest, short blue trousers, bare feet.'],
  ['goblin', 'fairytale', 'Goblin', 'A small green goblin with huge ears, fangs and a purple mohawk: ragged brown tunic and a lantern.'],
  ['gnome', 'fairytale', 'Gnome', 'A knee-high gnome with a long white beard: tall red hat, blue tunic and curled shoes.'],
  ['angel', 'fairytale', 'Angel', 'An angel with brown curls: wide feathered wings, a halo, a white robe with a gold sash and bare feet.'],

  ['vampire', 'spooky', 'Vampire', 'A pale lavender vampire with sleek black hair and fangs: black suit, crimson waistcoat and a red-lined cape with a tall collar.'],
  ['werewolf', 'spooky', 'Werewolf', 'A grey-brown werewolf with a bushy tail: torn red check shirt, ragged jeans and bare paws.'],
  ['zombie', 'spooky', 'Zombie', 'A goofy green office zombie: messy hair, stitches, a ragged shirt, a loose tie and patched trousers.'],
  ['skeleton', 'spooky', 'Skeleton', 'A dancing skeleton gentleman: top hat with a red band, bow tie, a black suit with bones on it and red shoes.'],
  ['ghost', 'spooky', 'Ghost', 'A blushing mint-white ghost with a pink bow. It floats: the hem trails where legs would be.'],
  ['mummy', 'spooky', 'Mummy', 'A mummy wrapped in sandy bandages, one bright eye showing: loose end at the back of the head and gold bracelets.'],
  ['reaper', 'spooky', 'Grim reaper', 'A friendly skull in a long black hooded robe, with a tall scythe.'],
  ['pumpkinhead', 'spooky', 'Pumpkin-head', 'A thin figure with a carved, glowing pumpkin for a head: ragged brown coat, green scarf, curled shoes and a lantern.'],
  ['littledevil', 'spooky', 'Little devil', 'A cheeky little red devil with two horns and fangs: black vest with a flame, a pointed tail and a trident.'],
  ['madscientist', 'spooky', 'Mad scientist', 'A scientist with wild white hair and goggles: lab coat, green gloves and a bubbling pink flask.'],

  ['astronaut', 'space', 'Astronaut', 'An astronaut with a dark bob in a round glass helmet: white suit with ember bands, chest panel and life-support pack.'],
  ['greenalien', 'space', 'Green alien', 'A small green alien with a big head, huge dark eyes and two antennae: lilac suit with a star and a winged collar.'],
  ['robotpal', 'space', 'Friendly robot', 'A small cream robot with a smiling screen for a face, an antenna, teal joints and buttons on its chest.'],
  ['android', 'space', 'Android', 'A porcelain-pale android with a silver bob: slate bodysuit with glowing seams and a round light on the chest.'],
  ['cyberhacker', 'space', 'Cyberpunk hacker', 'A hacker with magenta hair and a see-through visor: black jacket with neon edges, gloves and bright trainers.'],
  ['bountyhunter', 'space', 'Bounty hunter', 'A space bounty hunter in rust-coloured armour: open helmet with a blue visor, yellow scarf and a jetpack.'],
  ['timetraveller', 'space', 'Time traveller', 'A traveller with long auburn hair and a round eyeglass: top hat with a teal band, long brown coat and a cog on a chain.'],
  ['starcommander', 'space', 'Starship commander', 'A calm commander with grey temples: navy uniform with gold trim, peaked cap, red sash, a medal and tall boots.'],

  ['sherlock', 'legends', 'Sherlock Holmes', 'The detective: deerstalker hat, brown check coat with a cape, red scarf, a pipe and a magnifying glass.'],
  ['zeus', 'legends', 'Zeus', 'The mighty old god with a white beard: gold laurel, white toga, purple cape and a lightning bolt in his hand.'],
  ['robinhood', 'legends', 'Robin Hood', 'The archer in forest green: feathered cap, ragged tunic, short cape, tall boots, a bow and a quiver.'],
  ['kingarthur', 'legends', 'King Arthur', 'The king with a brown beard: gold crown, silver plate armour, a blue cape with a fur collar and a long sword.'],
  ['santa', 'legends', 'Santa', 'A very round Santa with a long white beard and small glasses: red coat with fur, green mittens and black boots.'],
  ['monkeyking', 'legends', 'Monkey King', 'The Monkey King with golden fur and a curling tail: gold armour, red sash, a circlet and a long red staff.'],
  ['redhood', 'legends', 'Red Riding Hood', 'A girl with a brown fringe: bright red hood and cape, cream dress, brown boots and a small lantern.'],
  ['alice', 'legends', 'Alice', 'A curious girl with long dark hair and a big teal bow: sunny yellow dress, teal stockings and a purple book.'],
  ['cleopatra', 'legends', 'Cleopatra', 'The queen with a black bob and a gold circlet: white gown, turquoise top and sash, gold bracelets and sandals.'],
  ['medusa', 'legends', 'Medusa', 'Medusa with sage-green skin and a head full of small friendly snakes: dark green gown, gold belt and bracers.'],
  ['thor', 'legends', 'Thor', 'Thor as in the old stories, with long red hair and beard: brown tunic, fur collar, iron belt, blue cape and a hammer.'],
  ['anubis', 'legends', 'Anubis', 'The jackal-headed god with tall gold ears: gold armour, white kilt with a blue sash and a golden crook.'],

  ['angrychef', 'everyday', 'Angry chef', 'A round, cross chef with a curled moustache: tall white hat, white jacket, red neckerchief and checked trousers.'],
  ['firefighter', 'everyday', 'Firefighter', 'A firefighter with a dark ponytail: red helmet, tan coat with yellow bands, tall boots and an axe on her back.'],
  ['doctor', 'everyday', 'Doctor', 'A doctor in a teal headscarf and round glasses: white coat over teal scrubs, a stethoscope and a clipboard.'],
  ['policeofficer', 'everyday', 'Police officer', 'A tall police officer: navy uniform, peaked cap with a star, gold badge, tie, belt and black boots.'],
  ['teacher', 'everyday', 'Teacher', 'A kind teacher with a grey bun and red glasses: grey cardigan, green skirt, a name badge and a red book.'],
  ['rockstar', 'everyday', 'Rock star', 'A rock star with a pink mohawk and a star painted on one eye: black jacket, blue jeans, pink soles and a red guitar.'],
  ['dj', 'everyday', 'DJ', 'A DJ with a small beard, pink glasses and headphones: turquoise and purple jacket and a gold chain.'],
  ['skateboarder', 'everyday', 'Skateboarder', 'A girl with long brown hair under a yellow beanie: red check shirt, shorts, long socks and a skateboard under her arm.'],
  ['tiredworker', 'everyday', 'Tired worker', 'An office worker at the end of a long day: messy hair, stubble, a wrinkled shirt, a name badge and a coffee.'],
  ['grumpyboss', 'everyday', 'Grumpy boss', 'A wide, bald boss with a big grey moustache and cross eyebrows: dark check suit and a red tie.'],

  ['rishi', 'india', 'Forest sage', 'A strong old sage with a long white beard and a high bun tied with beads: saffron cloth over one shoulder, dhoti, prayer beads and bare feet.'],
  ['jogi', 'india', 'Wandering sadhu', 'A lean sadhu with ash-grey skin, a brown beard and matted locks in a knot: red dhoti, wooden beads and a tall trident.'],
  ['babaji', 'india', 'Jolly baba', 'A round, cheerful baba with a long grey beard: orange turban and shoulder cloth, cream dhoti, beads, sandals and a walking stick.'],
  ['maharaja', 'india', 'Maharaja', 'A bearded king in a red turban with a green jewel and a feather: long blue coat with gold flowers, red sash and curled shoes.'],
  ['maharani', 'india', 'Maharani', 'A graceful queen in a red sari with a gold border: green blouse, forehead jewel, nose ring, gold necklace and bangles.'],
  ['dadi', 'india', 'Indian grandmother', 'A small grandmother with a grey bun and big round glasses: white sari with a blue border, blue blouse and a walking stick.'],
  ['chaiwala', 'india', 'Tea seller', 'A smiling tea seller with a black quiff and a moustache: long light-blue kurta, red scarf, sandals and a steel kettle.'],
  ['kisan', 'india', 'Farmer', 'An old farmer with a white moustache and a red turban: white kurta and dhoti, curled leather shoes and a bamboo staff.'],
  ['priya', 'india', 'Schoolgirl', 'A bright girl with a long black braid: yellow dotted kurta, teal trousers, pink scarf, bangles and pink curled shoes.'],
  ['dulhan', 'india', 'Bride', 'A bride in an orange-red sari with a pink stole: red flowers round her bun, forehead jewel, nose ring and green bangles.'],
  ['dulha', 'india', 'Groom', 'A groom with a short black beard: long mustard kurta with cream cuffs, pink cloth over one shoulder and a pink dhoti.'],
  ['veer', 'india', 'Archer king', 'A tall warrior king with a curled moustache and a sunburst crown: purple stole, white dhoti, golden bow and a quiver.'],

  ['krishna', 'hindu', 'Krishna', 'Krishna with blue skin and dark curls: gold crown with a peacock feather, yellow dhoti, long flower garland and a flute.'],
  ['littlekrishna', 'hindu', 'Little Krishna', 'Krishna as a small child: dark curls with a peacock feather, gold circlet, orange dhoti, beads and anklets.'],
  ['balram', 'hindu', 'Balaram', 'Balaram, the strong elder brother of Krishna: gold crown, coral stole, blue dhoti and a wooden plough on his shoulder.'],
  ['rama', 'hindu', 'Rama', 'Rama with blue skin and a high bun: orange shoulder cloth and dhoti, gold bangles, a bow and a quiver.'],
  ['sita', 'hindu', 'Sita', 'Sita in a green sari with a gold border: white flowers round her bun, forehead jewel, nose ring and gold bangles.'],
  ['lakshman', 'hindu', 'Lakshman', 'Lakshman, the loyal brother of Rama: high bun, orange stole, red dhoti, a bow and a green quiver.'],
  ['hanuman', 'hindu', 'Hanuman', 'Hanuman, strong and kind, with a pale mouth area and a long curling tail: gold crown, red waistcloth and a golden mace.'],
  ['balhanuman', 'hindu', 'Little Hanuman', 'Hanuman as a cheerful child: brown hair in a beaded bun, big eyes, orange dhoti, gold bracers and a curled tail.'],
  ['shiva', 'hindu', 'Shiva', 'Shiva with blue-grey skin and a third eye: moon and a stream of water in his matted hair, a snake, tiger skin and a trident.'],
  ['parvati', 'hindu', 'Parvati', 'Parvati in a magenta sari over a green blouse: gold crown, long braid, nose ring and a pink lotus in her hand.'],
  ['ganesha', 'hindu', 'Ganesha', 'Ganesha with an elephant head, one broken tusk and four arms: gold crown, red stole, lotus, axe and a bowl of sweets.'],
  ['kartikeya', 'hindu', 'Kartikeya', 'Kartikeya, the young warrior god, with dark curls: gold crown with a peacock feather, green waistcloth, red dhoti and a spear.'],
  ['vishnu', 'hindu', 'Vishnu', 'Vishnu with blue skin and four arms: tall gold crown, long garland, yellow dhoti, conch, discus and mace.'],
  ['lakshmi', 'hindu', 'Lakshmi', 'Lakshmi with four arms and a golden light behind her: gold crown, red sari, two lotuses and a pot of gold coins.'],
  ['brahma', 'hindu', 'Brahma', 'Brahma with three white-bearded faces and four arms: gold crowns, red stole, white dhoti, lotus, scripture and a gold pot.'],
  ['saraswati', 'hindu', 'Saraswati', 'Saraswati with four arms in a white sari with a blue hem: white flowers in her long hair, a veena, a scripture and prayer beads.'],
  ['durga', 'hindu', 'Durga', 'Durga with eight arms: tall gold crown, third eye, red sari and a garland, with trident, sword, discus, mace, conch, lotus and shield.'],
  ['kali', 'hindu', 'Kali', 'Kali with deep blue skin, a third eye and four arms: dark curls, wine-red sari, long red flower garland, sword and trident.'],
  ['surya', 'hindu', 'Surya', 'Surya, the sun god, with four arms and a sunburst crown: golden light behind his head, red shoulder cloth, yellow dhoti and two lotuses.'],
  ['kubera', 'hindu', 'Kubera', 'Kubera, the round god of wealth, with a curled moustache: gold crown, red stole, green dhoti, a garland and a pot of gold coins.'],
  ['narasimha', 'hindu', 'Narasimha', 'Narasimha with a lion head and mane and four arms: gold crown, garland, orange dhoti, discus and conch.'],
  // stick figures (docs/other-styles/STICK.md)
  ['stickman', 'stick', 'Stick man', 'The classic: a white round head with big eyes, three hairs and thin black lines for everything else.'],
  ['stickwoman', 'stick', 'Stick woman', 'A cheerful woman with long brown hair, red lips and an orange dress on thin black legs.'],
  ['stickdad', 'stick', 'Stick dad', 'A calm dad with round glasses and a moustache: light-blue shirt, red tie and brown trousers.'],
  ['stickcool', 'stick', 'Cool stick man', 'A relaxed figure with an oval white body, black curls, sunglasses and teal sneakers.'],
  ['stickboy', 'stick', 'Stick boy', 'A lively boy with spiky brown hair: striped blue T-shirt, dark shorts and red sneakers.'],
  ['stickgirl', 'stick', 'Stick girl', 'A small girl with blonde pigtails, a pink dotted dress and purple shoes.'],
  ['stickgrandpa', 'stick', 'Stick grandpa', 'An old man with a white beard and round glasses: green cardigan, brown trousers and a walking stick.'],
  ['stickgrandma', 'stick', 'Stick grandma', 'An old woman with a grey bun and round glasses: long purple dress and a yellow scarf.'],
  ['stickgamer', 'stick', 'Stick gamer', 'A teenager with green eyes and big headphones: green hoodie, dark trousers and white sneakers.'],
  ['stickskater', 'stick', 'Stick skater', 'A teenager with an orange bob under a blue beanie: yellow T-shirt with a bolt, shorts and a red skateboard.'],
  ['stickboss', 'stickjobs', 'Stick boss', 'A serious boss with side-swept black hair: dark-blue suit, white shirt and red tie.'],
  ['stickdoctor', 'stickjobs', 'Stick doctor', 'A friendly doctor with a dark bun: long white coat with a red cross over teal trousers.'],
  ['stickchef', 'stickjobs', 'Stick chef', 'A jolly chef with a brown moustache: tall white hat, white jacket and red neckerchief.'],
  ['stickbuilder', 'stickjobs', 'Stick builder', 'A builder with a ponytail under a yellow helmet: orange striped vest, blue trousers and brown boots.'],
  ['stickgraduate', 'stickjobs', 'Stick graduate', 'A happy graduate with a dark bob: navy gown and a square cap with a gold tassel.'],
  ['stickrocker', 'stickjobs', 'Stick rocker', 'A rocker with spiky pink hair: black top with a bolt, red skirt, boots and an orange guitar.'],
  ['stickhero', 'stickjobs', 'Stick hero', 'A hero with a dark quiff: green suit with a gold star and belt, orange boots and cape.'],
  ['stickqueen', 'stickjobs', 'Stick queen', 'A queen with brown curls: gold crown, long purple gown and a crimson cape.'],
  ['stickmuscle', 'stickjobs', 'Stick muscle man', 'A huge muscle man on thin legs, with a red mohawk, angry brows and blue shorts.'],
  ['stickchamp', 'stickjobs', 'Stick champion', 'A strong woman with a copper ponytail: teal headband, teal sports top and dark shorts.'],
  ['stickninja', 'toon', 'Stick ninja', 'A solid black fighter with big white eyes, a teal headband and a teal belt.'],
  ['stickfighter', 'toon', 'Stick fighter', 'A solid black fighter with a crimson ponytail, eyelashes and a yellow belt.'],
  ['stickshadow', 'toon', 'Grinning shadow', 'A solid black prankster with glowing mint eyes and a toothy grin: purple beanie, white gloves and sneakers.'],
  ['stickblue', 'toon', 'Blue stick man', 'A solid blue figure with a yellow quiff and a white smile.'],
  ['toonmax', 'toon', 'Max', 'A cheerful cartoon man with huge blue eyes, brown hair, a red headband and a blue top.'],
  ['toongus', 'toon', 'Gus', 'A grumpy cartoon man with huge eyes and a brown moustache: green cap and a red top.'],
  ['toonrita', 'toon', 'Rita', 'A bright cartoon woman with huge brown eyes, a black ponytail and a yellow dress.'],
  ['toonkid', 'toon', 'Cartoon kid', 'An excited child with huge green eyes, spiky orange hair, a striped green top and blue sneakers.'],
  ['toonnana', 'toon', 'Nana', 'A cartoon grandmother with huge eyes and a white bun: teal dotted dress and pink shoes.'],
  ['toonzed', 'toon', 'Zed', 'A laid-back cartoon teenager with huge brown eyes and black curls: purple top, white sneakers and a phone.'],
  // American characters: tall tales, old books in the public domain, history, everyday types and originals
  ['unclesam', 'usalegends', 'Uncle Sam', 'A tall, lean Uncle Sam with a white goatee: striped top hat with stars, navy tailcoat and striped trousers.'],
  ['ladyliberty', 'usalegends', 'Lady Liberty', 'Lady Liberty come alive, green all over: rayed crown, long gown, a tablet in one arm and her torch held high.'],
  ['paulbunyan', 'usalegends', 'Paul Bunyan', 'A giant lumberjack with a huge dark beard: yellow knit cap, red plaid shirt, braces, jeans and a long axe.'],
  ['headlesshorseman', 'usalegends', 'Headless Horseman', 'A rider with no head, only mist and embers above a high collar: plum coat, long cape and a glowing pumpkin in the hand.'],
  ['johnhenry', 'usalegends', 'John Henry', 'The powerful railroad hero: sand work shirt with rolled sleeves, braces, red neckerchief and a steel hammer.'],
  ['johnnyappleseed', 'usalegends', 'Johnny Appleseed', 'A merry barefoot wanderer with a tin pot for a hat: patched shirt, rolled green trousers and a sack over the shoulder.'],
  ['pecosbill', 'usalegends', 'Pecos Bill', 'A tall-tale cowboy with a ginger moustache: pale hat, turquoise shirt, fringed chaps and a lasso.'],
  ['ripvanwinkle', 'usalegends', 'Rip Van Winkle', 'An old sleeper with a grey beard down to his belt: floppy hat, patched green coat and a walking stick.'],
  ['dorothy', 'storybook', 'Dorothy', 'Dorothy as the 1900 book tells it: pink sunbonnet, two plaits, blue gingham dress, silver shoes and a basket.'],
  ['scarecrow', 'storybook', 'Scarecrow', 'The Scarecrow of the book: painted sack face, pointed blue hat, patched blue clothes and straw at every hem.'],
  ['tinwoodman', 'storybook', 'Tin Woodman', 'The Tin Woodman of the book: round riveted head, funnel hat, barrel body with a red heart, and an axe.'],
  ['cowardlylion', 'storybook', 'Cowardly Lion', 'An upright lion with a great golden mane, worried brows, a green waistcoat and a long tail.'],
  ['wickedwitch', 'storybook', 'Wicked Witch of the West', 'The old witch of the book, with one eye and a patch: tall yellow hat, grey plaits, mustard coat and an umbrella.'],
  ['tomsawyer', 'storybook', 'Tom Sawyer', 'A freckled barefoot boy in a straw hat: cream shirt, one brace, rolled trousers and a dripping paintbrush.'],
  ['huckfinn', 'storybook', 'Huckleberry Finn', 'A thin barefoot boy in a ragged straw hat and a torn blue shirt, with a fishing rod over the shoulder.'],
  ['lincoln', 'history', 'Abraham Lincoln', 'A very tall, thin Lincoln with a chin beard: black top hat, long black coat, bow tie and watch chain.'],
  ['washington', 'history', 'George Washington', 'Washington with white rolled hair: black tricorn, navy coat with cream facings, cream breeches and tall boots.'],
  ['benfranklin', 'history', 'Benjamin Franklin', 'A stout Franklin with long grey hair and round glasses: brown coat, lace collar and a kite with a key.'],
  ['harriettubman', 'history', 'Harriet Tubman', 'A short, strong Harriet Tubman: red headwrap, ochre shawl, plum dress, boots and a lantern to lead the way.'],
  ['annieoakley', 'history', 'Annie Oakley', 'The famous show star with long dark waves: wide hat with a star, fringed brown jacket and skirt, and a row of medals.'],
  ['ameliaearhart', 'history', 'Amelia Earhart', 'The pilot with freckles and short light hair: flying cap with goggles, leather jacket, white scarf and tall boots.'],
  ['quarterback', 'america', 'Quarterback', 'A football player with wide pads: teal and orange helmet and number 12 shirt, cream trousers and a football.'],
  ['cheerleader', 'america', 'Cheerleader', 'A cheerleader with blonde pigtails and a bow: violet and yellow outfit, pleated skirt and two pompoms.'],
  ['basketballstar', 'america', 'Basketball star', 'A very tall player with a white headband: orange-red number 7 kit, long shorts and a basketball.'],
  ['baseballplayer', 'america', 'Baseball player', 'A baseball player in a cream kit with navy pinstripes and number 21, with a navy cap and a bat.'],
  ['cowgirl', 'america', 'Cowgirl', 'A cowgirl with a long red plait: coral hat, shirt and boots, blue jeans and a lasso.'],
  ['waitress', 'america', 'Diner waitress', 'A diner waitress with dark curls: mint dress, white apron, paper cap and a tray with a burger and a milkshake.'],
  ['biker', 'america', 'Biker', 'A big, gentle biker: red dotted bandana, sunglasses, braided grey beard, black vest and anchor tattoos.'],
  ['jazztrumpeter', 'america', 'Jazz trumpeter', 'A jazz musician in a burgundy suit: small-brim hat, bow tie, a handkerchief and a shining trumpet.'],
  ['factoryworker', 'america', 'Factory woman', 'A 1940s factory worker: red dotted headscarf, dark curls, blue shirt with rolled sleeves and a big wrench.'],
  ['starshield', 'viral', 'Star-shield hero', 'A hero in a cream, burgundy and teal suit: winged helmet, striped gloves and a tall shield with a gold star.'],
  ['flightinventor', 'viral', 'Flying-armour inventor', 'An inventor in teal and copper armour she built herself: raised visor, a light in the chest and a wrench.'],
  ['wallclimber', 'viral', 'Gecko hero', 'A teenage hero in a lime scale suit, with big orange goggles, dark grip gloves and a gecko tail.'],
  ['lavagiant', 'viral', 'Lava giant', 'A huge angry giant of dark stone with glowing cracks, hair of flame, small tusks and rust-red shorts.'],
  ['sailortoon', 'viral', '1930s cartoon sailor', 'A black-and-cream sailor like an old cartoon: round sailor cap, striped shirt, white gloves and wide trousers.'],
  ['bigfoot', 'viral', 'Bigfoot', 'A shy forest giant with shaggy red-brown fur from head to ankle and very big bare feet.'],
  ['greyalien', 'viral', 'Grey alien', 'A small, thin alien with smooth grey skin, a very big head, huge black eyes and a silver suit.'],
  ['mothman', 'viral', 'Mothman', 'A tall, quiet night figure with glowing red eyes, feathery antennae, a pale ruff and folded moth wings.'],
];
// The popular creatures: as ANIMALS, with a title at the end.
const CREATURES = [
  ['dragon', 'creatures', 'A big teal dragon with orange wings, curved horns, a cream belly and small spikes down its back. It walks, roars and flies.', 'docs/other-styles/ANIMALS-V2.md', [], 'Dragon'],
  ['babydragon', 'creatures', 'A round purple baby dragon with big eyes, tiny wings and half an eggshell still on its head.', 'docs/other-styles/ANIMALS-V2.md', [], 'Baby dragon'],
  ['unicorn', 'creatures', 'A slender white unicorn with a gold horn, gold hooves and a pink and blue mane and tail.', 'docs/other-styles/ANIMALS-V2.md', ['bark'], 'Unicorn'],
  ['trex', 'creatures', 'A cheerful green T. rex with purple stripes, tiny arms, a big head and a cream belly.', 'docs/other-styles/ANIMALS-V2.md', [], 'T. rex'],
  ['panda', 'creatures', 'A heavy, round panda chewing a sprig of bamboo.', 'docs/other-styles/ANIMALS-V2.md', [], 'Panda'],
  ['fox', 'creatures', 'A slim orange fox with dark legs, a white chest and a thick white-tipped tail.', 'docs/other-styles/ANIMALS-V2.md', [], 'Fox'],
  ['wolf', 'creatures', 'A blue-grey wolf with a shaggy ruff, pale legs and light eyes. It howls.', 'docs/other-styles/ANIMALS-V2.md', [], 'Wolf'],
  ['penguin', 'creatures', 'A small navy penguin in a red scarf. It waddles, flaps and slides on its belly.', 'docs/other-styles/ANIMALS-V2.md', [], 'Penguin'],
  ['capybara', 'creatures', 'A calm, barrel-shaped capybara with an orange balanced on its head.', 'docs/other-styles/ANIMALS-V2.md', [], 'Capybara'],
  ['axolotl', 'creatures', 'A smiling pink axolotl with feathery gills and a long flat tail.', 'docs/other-styles/ANIMALS-V2.md', [], 'Axolotl'],
  ['shiba', 'creatures', 'A tan and cream Shiba dog with a curled tail and a green neckerchief.', 'docs/other-styles/ANIMALS-V2.md', [], 'Shiba dog'],
  ['orangecat', 'creatures', 'A fat orange tabby cat with a round face and a white muzzle and paws.', 'docs/other-styles/ANIMALS-V2.md', [], 'Fat orange cat'],
  ['duck', 'creatures', 'A small duck with a glossy green head, a brown chest and a blue wing patch. It quacks.', 'docs/other-styles/ANIMALS-V2.md', [], 'Duck'],
  ['phoenix', 'creatures', 'A red and gold phoenix with long tail feathers that end in blue eyes. It perches, flies and glides, but does not walk.', 'docs/other-styles/ANIMALS-V2.md', [], 'Phoenix'],
  ['bison', 'creatures', 'A heavy American bison with a high hump, a shaggy dark front half, a beard and short curved horns.', 'docs/other-styles/ANIMALS-V2.md', [], 'Bison'],
  ['turkey', 'creatures', 'A round bronze turkey with a blue head, a red wattle and a wide fan of banded tail feathers.', 'docs/other-styles/ANIMALS-V2.md', [], 'Turkey'],
];

// ---------- the classic (v1) characters: kept, and listed apart ----------
const CLASSIC_PEOPLE = [
  ['classic-mannequin', 'The plain base body: a grey-blue adult in a plain suit. Every number-only person is this body with other numbers.'],
  ['classic-tess', 'A small girl (3 heads tall) with chestnut pigtails, a yellow tunic, a red scarf and red trainers; thin ink outline.'],
  ['classic-kai', 'A ten-year-old boy (3 heads) with messy dark hair, a red knitted scarf, a blue tunic and a wooden sword on his back.'],
  ['classic-ren', 'A small girl (3 heads) with black hair in a high bunch, a blue pinafore and a yellow scarf: tess recoloured.'],
  ['classic-tot', 'A toddler (2.3 heads) with a wisp of blond hair and a yellow romper.'],
  ['classic-toddler', 'A toddler (2.3 heads) with short fair hair in an ochre top: numbers only.'],
  ['classic-teen', 'A teenager (6.2 heads) with short dark hair in a green tunic: numbers only.'],
  ['classic-nora', 'A woman (7 heads) in a red T-shirt, jeans and boots, with a swinging ponytail.'],
  ['classic-skye', 'A teenage girl with teal hair, a grey hoodie, black jeans, white trainers, a purple backpack and headphones.'],
  ['classic-vera', 'A tall woman with dark skin and her hair in a bun, in a long green dress with a gold hem.'],
  ['classic-tallwoman', 'A tall thin woman (7.6 heads) with auburn hair in a long purple dress: numbers and one garment.'],
  ['classic-athlete', 'A tall, muscular athlete (7.6 heads) with dark skin, a red vest and short shorts: numbers only.'],
  ['classic-titan', 'A basketball player in a red number 7 vest, black shorts, a white headband and white socks.'],
  ['classic-baker', 'A heavy baker with a moustache, a tall white hat, a white tunic, a cream apron and checked trousers; speaks with an open-and-closed mouth.'],
  ['classic-bigman', 'A fat man (5.6 heads) in a blue smock with short brown hair: numbers only.'],
  ['classic-captain', 'An old sea captain with a white beard, a navy coat with gold buttons, a peaked cap and a walking stick.'],
  ['classic-duchess', 'A tall old lady with a grey bun in a long plum dress and a wide lilac hat.'],
  ['classic-gramps', 'A stooped old man, bald with a white fringe, glasses and a brown jacket with a fleece collar.'],
  ['classic-gran', 'An old woman in a lilac dress and a dark beret, with round glasses, earrings and a walking stick.'],
  ['classic-oldman', 'A stooped old man (6.6 heads) with white hair in an olive smock: numbers only.'],
];
const DRAWN = new Set(['classic-tess', 'classic-kai', 'classic-ren']);
const CLASSIC_ANIMALS = [
  ['classic-dog', 'four', 'A medium tan dog with a white blaze and socks, folded dark ears and a teal collar.', 'docs/other-styles/ANIMALS.md', []],
  ['classic-cat', 'four', 'A grey tabby with white socks and bib, green eyes and a long ringed tail.', 'docs/other-styles/ANIMALS.md', []],
  ['classic-tiger', 'four', 'A heavy striped big cat: burnt-orange coat, white cheek ruff, amber eyes and a black-tipped ringed tail.', 'docs/other-styles/ANIMALS.md', []],
  ['classic-lion', 'four', 'A male lion with a tawny coat, a big dark-brown mane and a dark tail tuft.', 'docs/other-styles/ANIMALS.md', []],
  ['classic-deer', 'four', 'A white-tailed buck with a warm brown coat, big leaf ears and four-point antlers; the tail flags white when it bolts.', 'docs/other-styles/ANIMALS.md', ['bark']],
  ['classic-zebra', 'four', 'A plains zebra: cream coat, black stripes, an upright striped mane and a tufted tail.', 'docs/other-styles/ANIMALS.md', ['bark']],
  ['classic-camel', 'four', 'A one-humped dromedary with a sand coat, a long arched neck and a shaggy throat; it paces rather than trots.', 'docs/other-styles/ANIMALS.md', ['bark', 'wag']],
  ['classic-elephant', 'four', 'A savanna elephant with warm grey hide, big rose-lined ears, ivory tusks and a trunk on springs.', 'docs/other-styles/ANIMALS-MORE.md', []],
  ['classic-bear', 'four', 'A very large dark-brown bear with gentle eyes. It starts lurking in the dark (two glowing eyes): use stand to bring it up.', 'characters/animals/classic-bear.js', []],
  ['classic-lamb', 'four', 'A small white lamb with a black face and legs and a tiny bell on a red collar (58 px tall).', 'characters/animals/classic-lamb.js', []],
  ['classic-bird', 'other', 'A small songbird with a blue back and an orange breast; hops, flies and sings.', 'characters/animals/classic-bird.js', []],
  ['classic-snake', 'other', 'A sand-coloured ground snake with chocolate saddles, a dark cap and a cream belly; no legs.', 'docs/other-styles/ANIMALS-OTHER.md', []],
  ['classic-frog', 'other', 'A leaf-green pond frog with olive blotches, a dark eye mask, gold eyes and a throat that swells.', 'docs/other-styles/ANIMALS-OTHER.md', []],
  ['classic-monkey', 'other', 'A chestnut monkey with a dark cap, a cream face mask, long arms and a spring-rooted tail.', 'docs/other-styles/ANIMALS-MORE.md', []],
  ['classic-eagle', 'other', 'A sea eagle with a dark-brown body and wings, a cream head and tail, a yellow beak and feet; flies and glides.', 'docs/other-styles/ANIMALS-MORE.md', []],
];
const IMG = 'docs/img/characters/';
const KB = f => (fs.statSync(repo(f)).size / 1024).toFixed(1);
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- facts read from the files ----------
function speaks(file) {   // skincheck warns when a skin draws its own head without mouth swaps
  const r = cp.spawnSync(process.execPath, [repo('tools', 'skincheck.cjs'), file], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) throw Error(file + ' fails skincheck:\n' + r.stdout);
  return !/swaps\.mouth/.test(r.stdout);
}
const eng = require('./check.cjs').loadEngine(null);
if (eng.errors.length) throw Error('library failed to load: ' + JSON.stringify(eng.errors));

const STICK = new Set(['stick', 'stickjobs', 'toon']);   // groups whose guide is docs/other-styles/STICK.md
function collect(people, animals, classic) {
  const items = [];
  for (const row of people) {
    const [name, group, title, desc] = row.length > 2 ? row : [row[0], 'people', row[0], row[1]];
    const file = real('skins/' + name + '.js'), talk = speaks(file);
    items.push({ name, title, group, person: true, desc, file, kb: KB(file), kind: classic ? (DRAWN.has(name) ? 'drawn' : 'person') : 'v2', talk,
      can: 'Speaking mouths: ' + (talk ? 'yes' : 'no'), use: `actor ${cap(name.replace('classic-', ''))} = skin ${name} at 500`,
      doc: classic ? 'docs/other-styles/CHARACTER.md' : STICK.has(group) ? 'docs/other-styles/STICK.md' : 'docs/other-styles/PEOPLE.md' });
  }
  for (const [name, group, desc, doc, skip, title = name] of animals) {
    const file = 'characters/animals/' + name + '.js', pup = eng.lib.puppets[name];
    if (!pup) throw Error('no puppet ' + name);
    const states = Object.keys(pup.states).filter(s => !skip.includes(s));
    items.push({ name, title, group, desc, file, kb: KB(file), kind: classic ? 'puppet' : 'beast', states, can: states.join(' '),
      use: `puppet ${cap(name.replace('classic-', ''))} = ${name} at 300`, doc });
  }
  for (const it of items) {
    if (!fs.existsSync(repo(IMG + it.name + '.png'))) throw Error('missing picture ' + IMG + it.name + '.png');
    it.src = read(it.file);
  }
  return items;
}
const items = collect([...PEOPLE, ...POPULAR], [...ANIMALS, ...CREATURES], false), classic = collect(CLASSIC_PEOPLE, CLASSIC_ANIMALS, true);
const POPULAR_GROUPS = [['heroes', 'Heroes and adventure'], ['games', 'Anime and games'], ['fairytale', 'Fairy tales'], ['spooky', 'Spooky'], ['space', 'Space and future'], ['legends', 'Old legends'], ['everyday', 'Everyday people'], ['india', 'People of India'], ['hindu', 'Hindu gods and epic heroes'], ['usalegends', 'American legends'], ['storybook', 'American storybooks'], ['history', 'People from American history'], ['america', 'Everyday America'], ['viral', 'Heroes and mysteries'], ['stick', 'Stick people'], ['stickjobs', 'Stick jobs and heroes'], ['toon', 'Solid figures and big-eyed cartoons']];
const GROUPS = [['people', 'People'], ...POPULAR_GROUPS, ['four', 'Four-legged animals'], ['other', 'Other animals'], ['creatures', 'Creatures']];
const groupsOf = list => GROUPS.filter(([g]) => list.some(i => i.group === g));
const peopleIn = list => list.filter(i => i.person).length, animalsIn = list => list.length - peopleIn(list);
// the scenes a character has, for its link (stories/scenes/index.json)
const inScenes = new Set(JSON.parse(read('stories/scenes/index.json')).flatMap(s => s.characters));
const by = (g, list = items) => list.filter(i => i.group === g);

// ---------- docs/CHARACTERS.md and docs/other-styles/CLASSIC.md tables ----------
function table(g, list, withSpeech) {
  const docs = withSpeech ? '../' : '', up = '../' + docs;   // CLASSIC.md is one folder deeper
  const extra = !by(g, list)[0].person ? 'States' : withSpeech ? 'Speaking' : '';
  const row = i => `| <a href="${up}${i.file}"><img src="${docs}img/characters/${i.name}.png" width="260" alt="${i.title}"></a> | <a id="${i.name}"></a>${i.title === i.name ? `**${i.name}**` : `**${i.title}**<br>\`${i.name}\``} | ${i.desc} | [\`${i.file}\`](${up}${i.file}) | ${i.kb} |` +
    (extra ? ` ${i.can.replace(/Speaking mouths: /, '')} |` : '');
  return `| Picture | Name | What it is | File | KB |${extra ? ' ' + extra + ' |' : ''}\n| --- | --- | --- | --- | ---: |${extra ? ' --- |' : ''}\n` + by(g, list).map(row).join('\n');
}
function fill(text, tag, body) {
  const a = `<!-- characters:${tag} -->`, b = `<!-- /characters:${tag} -->`, i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < 0) throw Error('markers for ' + tag + ' not found');
  return text.slice(0, i + a.length) + '\n' + body + '\n' + text.slice(j);
}
const count = list => `${list.length} characters: ${peopleIn(list)} people, ${by('four', list).length} four-legged animals, ${by('other', list).length} other animals${by('creatures', list).length ? `, ${by('creatures', list).length} creatures` : ''}.`;
let md = read('docs/CHARACTERS.md');
for (const [g] of groupsOf(items).filter(([g]) => !POPULAR_GROUPS.some(p => p[0] === g))) md = fill(md, g, table(g, items, false));
md = fill(md, 'popular', POPULAR_GROUPS.map(([g, t]) => `### ${t}\n\n${table(g, items, false)}`).join('\n\n'));
md = fill(md, 'count', count(items));
write('docs/CHARACTERS.md', md);
let old = read('docs/other-styles/CLASSIC.md');
for (const [g] of groupsOf(classic)) old = fill(old, 'classic-' + g, table(g, classic, true));
old = fill(old, 'classic-count', count(classic));
write('docs/other-styles/CLASSIC.md', old);

// ---------- README: one picture per popular group (skipped when the README has no markers) ----------
const readme = read('README.md');
const posters = [...POPULAR_GROUPS, ['creatures', 'Creatures']];
if (process.argv.includes('--no-readme')) console.log('README.md left alone (--no-readme)');
else if (readme.includes('<!-- characters:groups -->')) {
  write('README.md', fill(readme, 'groups', posters.map(([g, t]) => `### ${t}\n\n<a href="https://charai.dev/gallery/characters.html#${g}"><img src="docs/img/cast/${g}.webp" width="100%" alt="${esc(t)}: ${esc(by(g).map(i => i.title).join(', '))}"></a>`).join('\n\n')));
} else console.warn('README.md has no characters:groups markers: the group pictures were skipped');

// ---------- gallery/characters.html ----------
const poses = i => (i.group === 'people' ? 'six' : i.person || i.group === 'creatures' ? 'four' : 'three') + ' poses';
const card = i => `<article class="card" id="${i.name}" data-name="${i.name}" data-file="${i.file}" data-kind="${i.kind}" data-doc="${i.doc}" data-use="${esc(i.use)}" data-can="${esc(i.can)}" data-kb="${i.kb}">
<a class="pic" href="../${IMG}${i.name}.png"><img src="../${IMG}${i.name}.png" width="960" height="540" loading="lazy" alt="${esc(i.title)}: ${poses(i)}"></a>
<div class="cap">
<h3>${esc(i.title)}</h3>
<p>${esc(i.desc)}</p>
<p class="meta"><code>${i.file}</code>, ${i.kb} KB. ${i.person ? esc(i.can) + '.' : 'States: ' + esc(i.can) + '.'}</p>${inScenes.has(i.name) ? `
<p class="meta"><a href="scenes.html#${i.name}">Scenes with ${esc(i.title)}</a></p>` : ''}
<pre class="use" tabindex="0">${esc(i.use)}</pre>
<div class="btns"><button type="button" class="copy" data-what="use">Copy use line</button><button type="button" class="copy main" data-what="prompt">Copy prompt to customise</button></div>
<script type="text/plain" class="file">${i.src.replace(/<\/script/gi, '<\\/script')}</script>
</div>
</article>`;
// The page's own styles; colours, header and footer come from the shared shell (tools/site/shell.cjs, site/site.css).
const CSS = `
.s-crumbs + .s-top { padding-top:8px; }
.steps { max-width:46em; margin:0 0 18px; padding-left:1.2em; color:var(--second); }
.s-main h2 { margin:44px 0 16px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr)); gap:20px; }
.card { background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; min-width:0; }
.card:target { border-color:var(--accent); }
.pic { display:block; background:#f7f4ee; }
.pic img { display:block; width:100%; height:auto; aspect-ratio:16/9; }
.cap { padding:12px 16px 16px; display:flex; flex-direction:column; flex:1; min-width:0; }
.cap h3 { margin:0 0 4px; }
.cap p { margin:0 0 6px; }
.meta { color:var(--second); font-size:.9rem; }
code { font-size:.9em; background:var(--raised); padding:0 4px; border-radius:4px; }
.use { font:13px/1.45 var(--mono); background:var(--page); border:1px solid var(--line); padding:10px; border-radius:8px; overflow:auto; margin:auto 0 10px; white-space:pre; }
.btns { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
.btns button { font:500 .92rem var(--sans); padding:6px 14px; border-radius:10px; border:1px solid var(--edge); background:transparent; color:var(--ink); cursor:pointer; min-height:40px; }
.btns button:hover { border-color:var(--ink); background:var(--raised); }
.btns button.main { background:var(--raised); }
.btns button.done { border-color:var(--accent); box-shadow:inset 0 -3px 0 var(--accent); }
.tools { display:flex; gap:8px 18px; align-items:center; flex-wrap:wrap; }
.find { display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin:16px 0 0; }
.find input { font:1rem var(--sans); color:var(--ink); background:var(--card); border:1px solid var(--edge); border-radius:10px; padding:8px 14px; min-height:44px; width:min(100%,340px); }
.find span { color:var(--second); }
.card[hidden], section[hidden] { display:none; }
.note { color:var(--second); font-size:.92rem; margin:32px 0 0; }
@media (max-width:480px) { .btns button { flex:1 1 100%; } }
`;

// Search data for the library page: the collection and its characters by name.
const ldOf = o => [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: o.title, description: o.meta, url: shell.url(o.file), isPartOf: { '@id': shell.SITE + '#site' },
  mainEntity: { '@type': 'ItemList', itemListElement: o.list.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title === i.name ? cap(i.name.replace('classic-', '')) : i.title, url: shell.url(o.file) + '#' + i.name })) } }];

// the cartoon style has its own drawing code (src/cartoon/): its cards show the character sheets
const TOON = require('./site/cartoon-data.cjs'), toonCard = (n, t, d, pic) => `<article class="card" data-toon="${n}"><a class="pic" href="../site/img/sheets/cartoon-${pic}.webp"><img src="../site/img/sheets/cartoon-${pic}-small.webp" width="760" height="434" loading="lazy" alt="${esc(t)}: character sheet" style="aspect-ratio:7/4"></a>
<div class="cap"><h3>${esc(t)}</h3><p>${esc(d)}</p>\n<pre class="use" tabindex="0">${esc(`actor ${n[0].toUpperCase() + n.slice(1)} { who = cartoon ${n} }`)}</pre>\n<div class="btns"><a href="../cartoon/#${n}">Try ${esc(t)} live</a></div></div></article>`;
const toons = `<section aria-labelledby="h-cartoon"><h2 id="cartoon"><span id="h-cartoon">The cartoon style</span> (${TOON.PEOPLE.length + TOON.ANIMALS.length})</h2>
<p>A style of its own, with bigger faces and livelier hands. Choose a sheet to see it in full size, or <a href="../cartoon/">play with them live</a>. They can act in one film with all the characters below. <a href="../guide/cartoon-style.html">How to use them</a>.</p>
<div class="grid">\n${TOON.PEOPLE.map(([n, t, d]) => toonCard(n, t, d, n)).join('\n')}\n${TOON.ANIMALS.map(([n, t, d]) => toonCard(n, t, d, 'animals')).join('\n')}\n</div></section>`;
const body = o => `<div class="s-top">
  <h1>${o.h1}</h1>
  <p class="s-lead">${o.lead}</p>
  <ol class="steps">${o.steps}</ol>
  <div class="tools">${groupsOf(o.list).map(([g, t]) => `<a href="#${g}">${t}</a>`).join('')}${o.links}</div>
  <div class="find" role="search"><label for="find">Find a character</label><input type="search" id="find" placeholder="dragon, Krishna, red cape" autocomplete="off"><span id="found" role="status">${o.list.length} characters</span></div>
</div>
${o.toons || ''}
${groupsOf(o.list).map(([g, t]) => `<section aria-labelledby="h-${g}"><h2 id="${g}"><span id="h-${g}">${t}</span> (${by(g, o.list).length})</h2>\n<div class="grid">\n${by(g, o.list).map(card).join('\n')}\n</div></section>`).join('\n')}
<p class="note">${o.foot} The characters are under CC BY 4.0. Credit is optional for YouTube and every other creator; companies and apps use the <a href="../guide/your-own-page.html#credit-charai-in-your-video">credit line</a>.</p>`;

const SCRIPT = `
(function(){
var TASK = {
  v2: function(n){ return 'read docs/other-styles/PEOPLE.md, then make a new skin file that has extends: \\'' + n + '\\' and writes only the differences I describe (body, motion, skin, face, hair, hat, wear, shoes). Do not edit the original. Save it as stories/films/<film>/skins/<newname>.js, with the file name, name and key the same word. Check it with node tools/skincheck.cjs, look at it with node tools/cast.cjs, and fix every error before you say it is done.'; },
  beast: function(n){ return 'read docs/other-styles/ANIMALS-V2.md, then adapt this animal as I describe. A puppet cannot extend another, so copy the file to stories/films/<film>/puppets/<newname>.js, change the name and the registration key to <newname>, and change only what I describe: v2.palette for colours, the body numbers and v2.head for the shape, and the v2 marking fields. Do not edit the original. Check it with node tools/check.cjs on a film that has the line puppet X = <newname> at 300, look at it with node tools/sheet.cjs, and fix every error before you say it is done.'; },
  person: function(n){ return 'read docs/other-styles/CHARACTER.md, then make a new skin file that has extends: \\'' + n + '\\' and overrides only what I describe: palette to recolour, build numbers to change the body (and motion for how it moves), parts for garments and hair (set a part to null to remove it), chains for hair that swings. Do not edit the original. Save it as stories/films/<film>/skins/<newname>.js, with the file name, name and key the same word. Check it with node tools/skincheck.cjs, look at it with node tools/cast.cjs, and fix every error before you say it is done.'; },
  drawn: function(n){ return 'read docs/other-styles/CHARACTER.md and docs/other-styles/RIG.md, then make a new skin file that has extends: \\'' + n + '\\' and overrides only what I describe. This skin draws its own body, so recolour with palette (use the colour names in the file), change the body with proportions, and add or swap garments and hair with parts and chains (set a part to null to remove it). Do not edit the original. Save it as stories/films/<film>/skins/<newname>.js, with the file name, name and key the same word. Check it with node tools/skincheck.cjs, look at it with node tools/cast.cjs, and fix every error before you say it is done.'; },
  puppet: function(n, doc){ return 'read ' + doc + ' (the animal format), then adapt this puppet as I describe. A puppet cannot extend another, so copy the file to stories/films/<film>/puppets/<newname>.js, change the name and the registration key to <newname>, and change only what I describe: palette for colours, body numbers for the shape, pattern or marks for markings. Do not edit the original. Check it with node tools/check.cjs on a film that has the line puppet X = <newname> at 300, look at it with node tools/sheet.cjs, and fix every error before you say it is done.'; }
};
function build(card, what){
  var d = card.dataset, n = d.name;
  if(what === 'use') return d.use + '\\n';
  var src = card.querySelector('script.file').textContent.replace(/<\\\\\\/script/gi, '</script').replace(/\\s+$/, '');
  var animal = d.kind === 'puppet' || d.kind === 'beast', kindName = animal ? 'animal puppet' : 'person skin';
  return 'CharAI character: ' + n + ' (' + d.file + ', ' + d.kb + ' KB, ' + kindName + ')\\n\\n' +
    'Use it as it is, in a .char script: ' + d.use + '\\n' +
    (animal ? 'What it can do: ' + d.can + '\\n' : '') + '\\n' +
    'Its complete file, ' + d.file + ':\\n\\n' + src + '\\n\\n' +
    'What I want changed: [describe it here: colours, body, clothes, hair, markings]\\n\\n' +
    'Read SKILL.md in the CharAI repository (https://github.com/riponcm/CharAI), then ' + TASK[d.kind](n, d.doc) + '\\n';
}
function copyText(t, cb){
  function fallback(){
    var ok=false, ta=document.createElement('textarea');
    ta.value=t; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ ok=document.execCommand('copy'); }catch(e){ ok=false; }
    document.body.removeChild(ta); cb(ok);
  }
  try {
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(function(){cb(true);},fallback); }
    else fallback();
  } catch(e){ try{ fallback(); }catch(e2){ cb(false); } }
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('button.copy'); if(!b) return;
  var card=b.closest('.card'), label=b.dataset.label||(b.dataset.label=b.textContent);
  copyText(build(card,b.dataset.what),function(ok){
    b.textContent=ok?'Copied':'Could not copy: select the text by hand';
    b.classList.toggle('done',ok);
    clearTimeout(b._t); b._t=setTimeout(function(){ b.textContent=label; b.classList.remove('done'); },2000);
  });
});
var box=document.getElementById('find'), found=document.getElementById('found'), cards=[].slice.call(document.querySelectorAll('.card'));
var texts=cards.map(function(c){ return (c.dataset.name+' '+c.querySelector('h3').textContent+' '+c.querySelector('.cap p').textContent+' '+c.closest('section').querySelector('h2').textContent).toLowerCase(); });
function find(){
  var words=box.value.toLowerCase().split(/\\s+/).filter(Boolean), n=0;
  cards.forEach(function(c,i){ c.hidden=!words.every(function(w){ return texts[i].indexOf(w)>=0; }); if(!c.hidden) n++; });
  [].forEach.call(document.querySelectorAll('main section'),function(s){ s.hidden=!s.querySelector('.card:not([hidden])'); });
  found.textContent=n?n+(n===1?' character':' characters'):'No character matches. Try one word, such as a colour or a job.';
}
box.addEventListener('input',find); if(box.value) find();
})();
`;
const page = o => shell.page({ file: o.file, active: 'characters', title: o.title, desc: o.meta, body: body(o), css: CSS, script: SCRIPT, ld: o.file === 'gallery/characters.html' ? ldOf(o) : [], crumbs: o.crumbs })
  .replace('<!doctype html>\n', () => `<!doctype html>
<!-- Generated by \`node tools/characters.cjs\` (npm run characters). Do not edit the cards by hand: add or change a character in
     characters/modern/ or characters/animals/, its picture in docs/img/characters/, and its line in the roster at the top of tools/characters.cjs, then run it.
     Each card embeds the character's whole file; "Copy prompt to customise" builds a prompt for an AI agent from it. -->
`);
const BLOB = 'https://github.com/riponcm/CharAI/blob/main/';
write('gallery/characters.html', page({ file: 'gallery/characters.html', list: items, toons, h1: 'Character library',
  title: `CharAI characters: ${items.length + 50} people, animals and creatures to use`,
  meta: `${items.length + 50} free 2D characters: ${peopleIn(items) + 45} people and ${animalsIn(items) + 5} animals and creatures, from knights and Hindu gods to dragons. Copy a script line or a prompt for your agent.`,
  lead: `${items.length + 50} characters made with CharAI, a 2D character animation engine: 50 in the Cartoon style, and ${peopleIn(items)} people and ${animalsIn(items)} animals and creatures in the Modern style. They are free to use in any film (CC BY 4.0). For YouTube and every other creator, credit is optional; <a href="../guide/your-own-page.html#credit-charai-in-your-video">companies and apps give credit</a>. Two more styles have pages of their own: <a href="../painted/">Painted people</a> and <a href="classic-characters.html">Classic characters</a>.`,
  steps: '<li>Pick a character. The picture shows it in three to six poses.</li><li>Copy the use line into your <code>film.char</code>, or copy the prompt and give it to your AI agent with what you want changed.</li><li>Run <code>node tools/check.cjs film.char</code> and look at the result.</li>',
  
  links: `<a href="#cartoon">Cartoon style</a><a href="classic-characters.html">Classic (v1)</a><a href="index.html">Gallery</a><a href="${BLOB}docs/CHARACTERS.md">Catalogue on GitHub</a>`,
  foot: `People are skins in <code>characters/modern/</code>: write <code>actor Name = skin &lt;name&gt; at 500</code> in any film. Animals are puppets in <code>characters/animals/</code>: <code>puppet Rex = dog at 300</code>. How to customise one, with tested recipes: <a href="${BLOB}docs/CHARACTERS.md">docs/CHARACTERS.md</a>.` }));
write('gallery/classic-characters.html', page({ file: 'gallery/classic-characters.html', crumbs: [['Characters', 'gallery/characters.html'], ['Classic characters']], list: classic, h1: 'Classic characters (v1)',
  title: `CharAI classic characters: the ${classic.length} characters from v1`,
  meta: `The ${classic.length} CharAI characters from v1, kept under the names classic-<name> and free to use (CC BY 4.0). Copy a use line or a prompt.`,
  lead: `The ${classic.length} characters from v1. They still work, under the names <code>classic-&lt;name&gt;</code>. For new films use the <a href="characters.html">new look</a>.`,
  steps: '<li>Pick a character.</li><li>Copy the use line into your <code>film.char</code>, or copy the prompt and give it to your AI agent with what you want changed.</li><li>Run <code>node tools/check.cjs film.char</code> and look at the result.</li>',
  links: `<a href="characters.html">New characters</a><a href="cases.html">Motion library (classic)</a><a href="index.html">Gallery</a><a href="${BLOB}docs/other-styles/CLASSIC.md">docs/other-styles/CLASSIC.md</a>`,
  foot: `People: <code>actor Kai = skin classic-kai at 200</code>. Animals: <code>puppet Rex = classic-dog at 300</code>. How to customise one, with six tested recipes: <a href="${BLOB}docs/other-styles/CLASSIC.md">docs/other-styles/CLASSIC.md</a>.` }));
module.exports = { posters: posters.map(([g, t]) => ({ group: g, title: t, names: by(g).map(i => i.title) })), people: peopleIn(items), animals: animalsIn(items) };
console.log(`wrote gallery/characters.html, gallery/classic-characters.html, docs/CHARACTERS.md and docs/other-styles/CLASSIC.md tables (${count(items)} classic: ${classic.length})`);
