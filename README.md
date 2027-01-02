# Lanternvale

An original 3D fantasy adventure that runs in the browser. Explore a magic kingdom, create a swordsman, an archer, a wizard, a gunner or a berserker, and fight monsters and bosses.

## Run it

The game uses JavaScript modules, so serve the folder instead of opening the file directly:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. There is no build step. Three.js and the fonts load from the internet.

## Controls

| Action | PC | Phone |
|---|---|---|
| Move | WASD, arrow keys or on-screen joystick | Joystick |
| Look | Drag the mouse (turns by itself in boss fights) | Drag on the right (turns by itself in boss fights) |
| Zoom | Scroll | Pinch |
| Sprint | Shift | Sprint button |
| Jump | Space | Jump button |
| Attack | Click or J | Attack button | Two magic pistols: right, left, then both | Great axe: slow, heavy and wide |
| Skills | 1 to 4 | Four buttons around Attack |
| Bag | B | Bag button |
| Shop | E near 7 Evelyn | Shop button |
| Pets | P, or E at the pet shop | Pets in the bag |
| Jeepney | E next to it, and E again to get off early | Ride and Para po! buttons |
| Quests | E at a board, Q anywhere | Read the board button, or the quest note under the bars |
| Large map | Click the map, or N | Tap the map |
| Sound | M | Gear, then Sound |
| Full screen, graphics, change character | Gear beside the map | Gear beside the map |

iPhone browsers do not allow full screen for games. Open the game in Safari, tap **Share**, then **Add to Home Screen**, and start it from the new icon. It keeps its own characters there.

## Characters

Choose a character, then a face, a hairstyle and a skin color (six of each), type a name and create it. The look cannot be changed after that. Your browser keeps one character of each kind, with its own looks, level, pesos and bag. Characters you already have show **Continue** and **Delete** instead of the name box. While playing, **Characters** (under the gear) takes you back to this screen; everything is saved first, except loot still on the ground.

| | Swordsman | Archer | Wizard | Gunner | Berserker |
|---|---|---|---|---|---|
| Health at level 1 | 110 | 90 | 85 | 88 | 125 |
| Attack | Longsword, up close | Arrows of light, from a distance and on the move | Staff sparks, from a distance |
| Skill 1 | Crescent Wave: flying slash that cuts through a line of foes | Piercing Thorn: arrow that goes through a line of foes | Firefly Flare: homing fire | Rapid Fire: eight quick bullets at one foe | Savage Cleave: wide cut that hits everyone in front and builds Rage |
| Skill 2 | Whirlwind Cut: spin that hits three times | Vine Snare: roots that hold foes in place | Frost Bloom: ice that freezes foes | Shadow Roll: roll back unharmed while shooting, then dodge half of all hits for a moment | Blood Rush: charge through foes unharmed; smaller ones are stunned |
| Skill 3 | Gale Dash: dash through foes unharmed | Wind Step: leap back unharmed while shooting three arrows | Storm Call: lightning on up to five foes | Explosive Shot: bullet that blows up and hurts all foes around | Blood Frenzy: faster, stronger and healed by every hit, but hurt more |
| Skill 4 | Skyfall Strike: leap and slam the ground | Rain of Petals: arrows fall over a wide area | Hearth Glow: heals 40% of health | Deadeye Barrage: locks on to up to five foes and fires fourteen shots | Apocalypse Slam: leap, smash the ground and send out a ring that throws foes back |

The berserker also has **Rage**, the red ring around the attack button. Every blow given or taken fills it, and a full ring adds 25% damage. It drains after six seconds without fighting. Blood Frenzy uses it up: the fuller the ring, the longer the frenzy lasts (6 to 12 seconds).

## Graphics

The **Graphics** button, on the title screen and under the gear while playing, switches between Auto, Low, Medium and High. Auto starts at High on a computer and Medium on a phone, and lowers the detail by itself if the game runs slowly. High has the full detail. Medium keeps the same look with simpler light, shadows only near the player, and simpler distant land, trees and lanterns. Low is for older phones: less grass, and a soft round spot under everyone in place of real shadows. On every level, slow frames make the 3D picture a little softer to keep the game smooth, and the setting that suits the device is remembered. Press the button again to start fresh at full sharpness. High also gives every skill richer effects (runes, shockwaves, petals, shards and afterimages). The setting changes sharpness, shadows, grass and how far away detailed models are used. `ART.md` describes the art style.

## Tutorial

New players get a short tutorial that ticks off each step as they do it: walk, look, sprint, jump, attack, use a skill, read the bars and map, then defeat a Duwende. **Skip tutorial** ends it. Once finished or skipped it does not come back in that browser, unless you press **Tutorial** on the title screen.

## Levels

Defeated monsters give experience, and higher-level monsters give more. When the EXP bar passes 100% your character gains a level: health and mana refill, maximum health rises and all damage rises by 8%. Higher-level monsters also hit harder.

| Monster | Level | Skills |
|---|---|---|
| Duwendes, little forest folk with mushroom caps | 1 to 8 | |
| Tiyanaks, wailing red-eyed imps | 10 to 11 | |
| Tikbalangs, horse-headed forest spirits | 20 to 21 | |
| Shokoys, finned folk of the deep who stay in the lake and river | 13 to 16 | |
| Frost Kapres, giants of bark and rime in Frozen Tundra who blow slowing frost clouds from a pipe of ice | 10 to 18 | |
| Pugots, headless wraiths of Frozen Tundra, unseen until you are near, then they lunge along a marked lane and slow or frighten | 11 to 19 | |
| King Duwende, duwende boss | 10 | Earth Spikes, Mischief Curse, Burrow, Forest Blessing |
| King Tiyanak, tiyanak boss | 16 | Blood Scream, Lullaby Trap, Shadow Pounce, Blood Feast |
| King Shokoy, shokoy boss in Mirror Lake | 20 | Water Spear, Tidal Wave, Whirlpool, Aqua Shield |
| King Frost Kapre, boss of Kapre Heights, who waits on a branch of the tallest tree | 18 | Frost Pipe, Falling Icicles, Giant's Leap, Rime Armor |
| King Pugot, boss of the Silent Palace | 22 | Blizzard Lunge, Headless Howl, Hands of Ice, Whiteout |
| King Tikbalang, tikbalang boss | 25 | Thunder Charge, Hoofquake, Wind Dash, Bewildering Path |

Each boss also has an ultimate, used below half health, and a gift that always works:

| Boss | Ultimate | Gift |
| --- | --- | --- |
| King Duwende | Duwende's Domain: a field that slows and hurts you | Hidden Presence: may slip a blow near trees, rocks and mushrooms |
| King Tiyanak | Midnight Cry: the sky darkens and you flee in fear | Predator's Instinct: hits harder when your health is low |
| King Tikbalang | Wild Stampede: three herds of ghost horses cross the floor | Untamed Spirit: runs faster after he dodges |
| King Shokoy | Wrath of the Deep: three great waves that hurt and slow | Oceanborn: faster and tougher in the water, so lure him onto the stones |
| King Frost Kapre | Endless Winter: a ring of cold that slows and hurts while icicles fall | Frozen Hide: 15% less harm above half health; out of reach on his branch |
| King Pugot | March of the Headless: three rows of ghosts cross the floor in the dark | Bodiless: 15% of blows pass through him |

Every power shows on the ground before it lands. Its name, and what to do about it, stands under the boss's health bar. Jump over Hoofquake, Tidal Wave and Wrath of the Deep.

## Loot, bag and shop

Money is in pesos (₱). Every monster drops coins, and higher levels drop more: about ₱6 at level 1, ₱26 at level 10 and ₱48 at level 20. Walk near the coins to collect them. Any monster may also drop a weapon made for the character you are playing: normal monsters Uncommon or Rare, bosses Epic, Legendary or Mythical. Armor drops in the same way, with its own roll of the dice and the same chances. A boss that drops neither leaves a pile of pesos worth ten times as much as a normal monster's.

A new character starts with the Common (Worn) weapon in hand and the Common armor set on, without the helmet, so the face and hair you chose can be seen. Where no armor is worn, a striped shirt, shorts and slip-ons show. A closed helmet hides the hair; the archer's crowns and the wizard's hats leave most of it visible.

Weapons and armor go into the **Bag** (B), which has 20 slots. Pesos are counted beside it and take no slot. When the bag is full you cannot pick up more until you sell or throw something away. The **Equipment** column on its left shows your weapon and the five pieces of armor you wear: helmet, gloves, top, bottom and shoes. What you use takes no bag slot. Something stronger than what you use is put on at once.

**7 Evelyn**, the sari-sari store by the road into Lantern Village, buys and sells weapons and armor (press E or tap the button in front of it). It is the green house on the map. It buys at 40% of the price.

| Rarity | Weapon | Damage | Dropped by | 7 Evelyn |
|---|---|---|---|---|
| Common | Worn | +5% | | ₱60 |
| Common | Mosscap | +10% | | ₱200 |
| Uncommon | Forest | +15% | Normal monsters | ₱450 |
| Uncommon | Wailing | +20% | Normal monsters | |
| Rare | Moonlit | +25% | Normal monsters | ₱1,300 |
| Rare | Tidebreaker | +30% | Normal monsters | |
| Epic | Starfall | +38% | Bosses | ₱3,000 |
| Legendary | Stormhoof | +45% | Bosses | ₱6,000 |
| Mythical | Bakunawa | +65% | Bosses | ₱15,000 |

| Chance | Uncommon | Rare | Epic | Legendary | Mythical |
|---|---|---|---|---|---|
| Normal monster, level 1 | 3.8% | 0.7% | | | |
| Normal monster, level 10 | 5.4% | 1.8% | | | |
| Normal monster, level 20 | 7.2% | 3% | | | |
| King Duwende | | | 36% | 6% | 1.2% |
| King Tiyanak | | | 42% | 9.6% | 2.4% |
| King Shokoy | | | 48% | 14.4% | 3.6% |
| King Frost Kapre | | | 45.6% | 12% | 3% |
| King Pugot | | | 50.4% | 16.8% | 4.8% |
| King Tikbalang | | | 54% | 21.6% | 6% |

These chances are 20% higher than planned for the beta test: `BETA` in `loot.js`.

Every rarity has its own model for each character. Uncommon and up glow; Epic crackles with lightning; Legendary and Mythical have ribbons of light and sparks. On Low graphics the lightning, ribbons and sparks are left out.

Each comes as a blade, bow or staff. Pesos and the bag are saved for each character.

## Armor

Every slot has one piece of each rarity, and each character has their own designs: plate for the swordsman, light leaf-shaped armor for the archer, hats and robes for the wizard, a long coat, hat and goggles for the gunner, and fur, straps and horned iron for the berserker. Defense is taken off all damage you receive.

| Rarity | Set | Helmet | Gloves | Top | Bottom | Shoes | Full set |
|---|---|---|---|---|---|---|---|
| Common | Worn | 1% | 1% | 2% | 1% | 1% | 6% |
| Uncommon | Forest | 2% | 2% | 4% | 2% | 2% | 12% |
| Rare | Moonlit | 3% | 3% | 6% | 4% | 3% | 19% |
| Epic | Starfall | 5% | 4% | 8% | 5% | 4% | 26% |
| Legendary | Sunforged | 6% | 5% | 11% | 7% | 5% | 34% |
| Mythical | Bakunawa | 9% | 7% | 14% | 10% | 7% | 47% |

7 Evelyn sells every rarity: Common to Epic from ₱40 to ₱3,080 a piece, Legendary from ₱3,600 to ₱6,300 and Mythical from ₱8,800 to ₱15,400. Bosses drop the best ones for free.

## Town festivals

Three boards hang out side quests: the **Barangay Bulletin** in Lantern Village, the **Lantern Fiesta Board** at the castle gate and the **Harvest Fiesta Board** by the terraces (orange houses on the map). Every board has all nine quests; take one at a time.

| Festival | Quests | What to do |
|---|---|---|
| Barangay Watch | Giggles in the Rice, Crying After Dark, Hooves on the Ridge | Clear a rumor: defeat 5 Duwende, Tiyanak or Tikbalang |
| Lantern Fiesta | Plaza, Castle Road and Windmill Relay | Light every parol in order before the flame goes out |
| Harvest Fiesta | Rice for the Village, Mangoes for the Castle, Flour for Bibingka | Collect three loads and deliver them; the jeepney may help on the way |

A note under the bars shows the way, and a gold star marks the goal on both maps. Each quest can be done once a day and pays pesos and experience that grow with your level. All three of one festival on the same day add a bonus and fireworks. Progress is saved, except for a relay, which starts again.

## Companion pets

The **Companion Pets** hall stands beside the fountain inside Highspire Castle (the purple house on the map). Buy pets there with pesos. One pet at a time walks beside you, and only that one gives its help. Press P, or **Pets** in the bag, to change pets anywhere. Pets are saved for each character and never get hurt.

| Pet | Role | Help | Price |
|---|---|---|---|
| Duwende Sprite | Spirit Helper | Mana returns 50% faster | ₱300 |
| Butanding Pup | Water Friend | Swim twice as fast, and heal while in the water | ₱350 |
| Bawang Pup | Ward & Companion | Monsters hurt you 20% less | ₱450 |
| Civet Kit | Forager | Monsters drop 30% more pesos | ₱600 |
| Kalaw Chick | Messenger | Earn 20% more EXP | ₱800 |
| Tikbalang Colt | Swift Runner | Walk and run 15% faster | ₱1,000 |
| Tamaraw Calf | Tanky Guardian | 25% more health | ₱1,200 |
| Firefly Spirit | Light Bearer | Heals 1% of your health every second, even in a fight | ₱1,500 |
| Tarsier Familiar | Scout & Seer | Critical hits happen about twice as often | ₱1,800 |
| Agila Chick | Aerial Scout | All your attacks deal 15% more damage | ₱2,200 |

## Jeepney

The **Jeepney Public Terminal** stands beside the first road (the blue house on the map). Walk up to the blue jeepney, choose a stop and pay the fare: ₱15 to Terrace Fields, ₱20 to Windmill Hill, ₱21 to Mirror Lake, ₱24 to Highspire Castle and ₱31 to the Elder Tree. You ride in front beside the driver and cannot be hurt on board. **Para po!** lets you off anywhere on the way. The jeepney waits where you got off, for a ride back or further on, and returns to the terminal once you have gone far away.

## Maps

Click or tap the round map to open the large one. It shows where you are, every place and boss, and how far away each is. Choose a place in the list to find it on the map. The game waits while it is open.

The jeepney also travels between three maps. Choose one at the top of the fare board.

| Map | Needs | Fare | Monsters |
|---|---|---|---|
| Lanternvale | nothing | free ride back | level 1 to 25 |
| Frozen Tundra | level 10 | ₱40 | frost kapres and pugots, level 10 to 19, and two kings |
| Sunfall Wastes | level 20 | ₱60 | tiyanaks and tikbalangs, level 22 to 30 |

Sunfall Wastes has dunes, red mesas, cactus and lizards, with the Stone Arch to the west, the Cactus Garden to the east and Red Canyon to the north. If you are beaten there, you wake at its jeepney stop. Every new visit to the game starts in Lanternvale.

Frozen Tundra has falling snow, glaciers, snowy pines, a frozen river to walk on, snow hares and Hamog Village. King Frost Kapre lives to the northwest, King Pugot to the northeast; the light, the sky and the air change as you walk into their homes. From either far map the jeepney also goes on to the other.

## Online accounts

Players can go on with the same characters on every device by logging in with Google or with a username and password. `account-config.js` names the Supabase project it uses; without one there is no login. `accounts/SETUP.md` has the steps to set one up.

- The game saves in the browser first and online a few seconds later. Without internet it keeps playing and catches up afterwards.
- Characters made before logging in move into the account. If the account already has one of that kind, or if one character was played on two devices at once, the game shows both and asks which to keep.
- Logging out clears the account's characters from that browser once they are safely online.
- Playing without an account works as before.

## Files

- `index.html`, `style.css`: page, loading screen and on-screen controls
- the version number is the `version` line in `index.html`; raise it with every release (1.0.1 for fixes, 1.1.0 for new things)
- `loading/`: the painted scene of the loading screen, and the logo
- `manifest.json`, `icon-*.png`: name and icon for the Home Screen
- `game.js`: world, input, camera, combat and main loop
- `physics.js`: fixed-step physics (collisions, gravity, friction, bounce, mass, stacking), with no drawing or game rules in it
- `tests/physics.test.mjs`: physics checks, run with `node --test tests/physics.test.mjs`
- `figure.js`: the body kit shared by heroes and villagers: joints, painted faces, outlines
- `folk.js`: the villagers and their wardrobe
- `jeepney.js`: the jeepney, its painted sides, and the terminal
- `route.js`: stops, roads and fares, with no drawing in it
- `desert.js`: Sunfall Wastes: its layout, dunes, mesas and plants
- `tests/desert.test.mjs`: desert checks, run with `node --test tests/desert.test.mjs`
- `account.js`: logging in and out, the account window, and sending and fetching characters
- `account-config.js`: the address and public key of the Supabase project
- `vendor/supabase.js`: the Supabase client 2.121.0, unchanged from npm and loaded only when someone logs in
- `report.js`: loading a newer version of the game by itself when nobody is playing, the daily count of players without names, the Feedback window and the announcement; its database side is `database/admin.sql` of the separate admin panel
- `privacy.html`: the privacy policy, linked from the account window; change it whenever the game saves something new
- `sync.js`: decides what to do when this device and the account differ
- `accounts/setup.sql`, `accounts/SETUP.md`: the database with its privacy rules, and how to set it up
- `tests/sync.test.mjs`: checks for it, run with `node --test tests/sync.test.mjs`
- `lands.js`: the list of maps (level, fare, place in the world), the jeepney stop and where a beaten hero wakes up
- `tundra.js`: Frozen Tundra: its layout, glaciers, river, village, pines and snowfall
- `frost.js`: Kapre Heights and the Silent Palace, the homes of its two kings
- `winter.js`: the models of the frost kapre, the pugot and their kings
- `tests/tundra.test.mjs`: tundra checks, run with `node --test tests/tundra.test.mjs`
- `ride.js`: paying, driving, getting on and off
- `tests/route.test.mjs`: route and fare checks, run with `node --test tests/route.test.mjs`
- `tuner.js`: watches the frame rate and softens or sharpens the 3D picture to keep it smooth
- `tests/tuner.test.mjs`: its checks, run with `node --test tests/tuner.test.mjs`
- `cull.js`: cuts the land and the buildings into pieces, so only those in view are drawn, leaves out detail too small to see from far away, gets the pieces ahead ready early, and takes models the player has left behind off the graphics chip
- `rig.js`: joins all parts of a hero, villager or monster into one mesh that follows its joints, and shares equal corners
- `blobs.js`: the soft spots under everyone that take the place of shadows on Low graphics
- `ART.md`: art direction and limits for every new model
- `hero.js`: the wizard, and how all characters move
- `looks.js`: the six faces, hairstyles and skin colors, the shirt and shorts, and the faded figures on the creation screen
- `customize.js`: the rows of the creation screen, only for characters that do not exist yet
- `stance.js`: how each character poses on that screen
- `swordsman.js`: the body of the swordsman
- `monsters.js`: duwendes, tiyanaks, tikbalangs, shokoys and bosses
- `flourish.js`: the richer skill effects, used on High graphics only
- `archer.js`: the archer, a young woman of the forest
- `bow.js`: the archer's arrows and skills
- `gunner.js`: the gunner, a wandering bounty hunter
- `guns.js`: the gunner's bullets and skills
- `berserker.js`: the berserker, a painted warrior
- `fury.js`: the berserker's Rage and skills
- `arms.js`: the 30 weapon models, their glow and their pictures
- `armor.js`: the armor of all characters, and fitting it to the body
- `rarity.js`: the six rarities and their colors
- `quests.js`: the festival quests and their rules, without any drawing
- `festa.js`: the lantern strings, sky lanterns, thatched stores, flower arch and flower crates of Lantern Village
- `fiesta.js`: the boards, parols and baskets, and the quest window
- `lair.js`: Hikbi Thicket, the lair of King Tiyanak: the stone floor, the hollow balete tree and the misty light
- `grove.js`: Balete Grove, the home of King Tikbalang: the golden signs, the carved stones and the root throne
- `hollow.js`: Kabute Hollow, the home of King Duwende: the lit mushrooms, the springs and the stump houses
- `deep.js`: Shokoy Deep, the home of King Shokoy: the ring of stones, the stepping stones, the cliffs and the waterfall
- `powers.js`: the powers of the six bosses
- `gloom.js`: the change of light and the painted forest that closes in when you enter the home of any boss
- `map.js`: the large map window, and the signs both maps share
- `portraits.js`: small pictures of 3D models for the bag and the shops
- `loot.js`: pesos, weapons and picking them up
- `bag.js`: the bag, and buying and selling
- `shop.js`: the 7 Evelyn store and its sign
- `pets.js`: the pets' prices and help, and how they follow, with no drawing in it
- `petmodels.js`: the ten pet models and their movement
- `petshop.js`: the pet hall in the castle and the board to buy and call pets
- `tests/pets.test.mjs`: pet checks, run with `node --test tests/pets.test.mjs`
- `tutorial.js`: the first-time tutorial
- `spells.js`: the wizard's magic and shared effects
- `blades.js`: the swordsman's skills
- `icons.js`: skill button artwork, drawn as SVG
- `paint.js`: hand-painted textures and materials, made in code
- `sound.js`: the two tunes (the road, and the boss theme, which gets faster below half health) and the sound effects, made in code
