# Art direction

Lanternvale is a stylized, hand-painted 3D fantasy with Philippine folklore. Every new character, monster, weapon, building and prop follows this page.

## Look

- **Shapes:** rounded, chunky and easy to read from 20 metres. One clear idea per silhouette (salakot, mushroom cap, horse head). Leave out detail that cannot be seen in play.
- **Surfaces:** always `painted()` from `paint.js`, never a plain Three.js material. It adds the brushwork, worn edges, cool shadows and warm highlights. Pick the right `KIND` (wood, stone, leaf, metal and so on).
- **Glow:** only for magic, lamps and lit windows, with an additive or basic material.
- **Skill effects:** the plain version of a skill must read clearly on its own. Extra layers go in `flourish.js`, are drawn on High only, and never change damage or timing.
- **Vehicles and signs:** steel body, one bright main colour, hand lettering in Filipino and original artwork. No real brands, logos or number plates.
- **Light:** one warm sun, a soft blue sky light and light haze. Do not add lights to single objects.
- **Evening in Lanternvale:** the home map is always at sunset, so that the lanterns stand out: low golden sun behind the castle, peach to violet sky, lavender sky light. The other maps and the homes of the bosses keep their own light (`WEATHER` in `game.js`, `AIR` in `gloom.js`).
- **Lanterns** glow by themselves: lit paper, a soft halo (left out on Low) and a pool of warm light painted on the ground (`festa.js`). Colours: `#ff4a2b #ff8a2e #ffc24a #ffe08a #35c9c4 #ff6fb0 #b06cf0`.

## Colours

| Use | Colours |
|---|---|
| Leaves and grass | `#4f9c3c` `#62ad42` `#7cc24c` `#6fb843` |
| Wood and leather | `#7a4e2d` `#a8703f` `#7d4b2b` `#4c2e1d` |
| Stone and plaster | `#b9b3a4` `#cfc6b2` `#f6e7c8` `#f3ead2` |
| Roofs and cloth | `#c8553d` `#17808a` `#d98032` `#8d5a97` `#2f6d46` |
| Desert sand and rock | `#f0c886` `#e0b06a` `#b98058` `#ab714c` `#c38f68` |
| Snow and its shadow | `#f2f8ff` `#dbe8f5` `#cddceb` |
| Ice (`icy()` in tundra.js) | `#bfe8f8` `#a9def4` `#8fd0ee` `#6fb9e0` |
| Rime fur, bark and skin of the frost kapre | `#eef7fd` `#b9d2e4` `#94b3cc` `#4f4d5e` `#8398ad` |
| Shroud of the pugot, and of its king | `#8ea9cb` `#57719a`, king `#5f5bb0` `#38366f` |
| Cactus and dry brush | `#5a8f46` `#74a457` `#b9934f` |
| Metal | gold `#ffc53d`, bronze `#b0743a`, steel `#dce6ee` |
| Dark line | `#43292a`, never pure black |

Bright red names and crowns belong to monsters. Yellow is for buttons and rewards.

## People

- Build with `makeFigure()` from `figure.js`. It gives the joints, the painted face with expressions and the dark outline. Call `fuse()` once at the end.
- Same proportions for everyone: about 1.8 m tall, hips at 0.88 m, head slightly large (about 0.35 m wide), big readable eyes, sturdy hands and boots.
- Joints: hips, chest, head, and two for each arm and leg. `pose()` in `game.js` moves them all, so a new figure walks without extra work.
- Villagers come from the wardrobe in `folk.js`: hair, hat and clothes are mixed by name. Add new clothes there so everyone can wear them.
- Faces, hairstyles and skin colors that players choose are in `looks.js`, always six of each. A hairstyle is a list of locks around the head; those that would come through a hat are found by `fits()`. New skin colors go in `SKINS`, never straight into a model.
- Each playable class needs its own outline from behind: broad shoulder plates, long hair with a quiver and bow, a tall hat, a long coat under a wide brim, or bare arms with fur shoulders and a great axe.

## Weapons

- Six rarities, each with its own colour: Common grey, Uncommon green, Rare blue, Epic violet, Legendary gold, Mythical crimson. `RARITY` in `rarity.js` holds them.
- A new weapon is one more function in `SWORDS`, `BOWS`, `STAVES`, `PISTOLS` or `AXES` in `arms.js`. The pistols are old magic artifacts, never modern guns. The higher the rarity, the bolder the outline and the more it glows; Common never glows.
- Limits: 9,000 triangles and eight draws with everything on (ten draws for a pair of pistols). Movement happens in shaders, never by changing geometry each frame.

## Armor

- One function for each slot in `armor.js`, with the differences between characters and rarities inside. Colors come from `STYLE`, body measures from `BODY`.
- Shapes are built around the joints (`at(HEAD)`, `at(FORE + i)`) and become one skinned mesh: at most 9,000 triangles a piece and five draws for a whole suit.
- Body parts that a piece replaces are marked with `tag('helmet')` and so on where the body is built. Skin and faces are never marked; `cover()` in `hero.js` decides what a helmet does to the hair.

## Monsters

- Build with `Batch` in `monsters.js`, using separate parts for every joint that moves. Parts use only the shapes `Batch` offers plus shared custom ones, so the simpler distant model comes for free.
- A boss is its own kind, larger and richer: crown or trophy, second colour, aura ring.

## Limits

Triangles, counted on the detailed model:

| Model | At most |
|---|---|
| Playable character | 130,000 (one on screen) |
| Boss | 35,000 |
| Monster | 21,000 |
| Villager | 30,000 |
| Companion pet | 12,000 |
| Tree or large plant | 2,500, and 700 for its distant model |
| Prop | 2,500 |
| Vehicle, without its driver | 14,000 |

- Anything placed more than a few times is instanced (`scatter()` or `InstancedMesh`). Buildings are merged with `Batch`.
- Every plant type over 200 triangles has a distant model.
- No image files in the world: textures share one set of painted layers, so a new material costs no download. Only the loading screen uses pictures (`loading/`): one painted scene and the logo, which the login page uses too. Keep them under 300 KB together.
- Large still models are cut into 40 m pieces, loaded, unloaded and thinned out far away by themselves (`cull.js`), as long as they are built with `Batch`, use `painted()` and sit directly in the scene. What each graphics level draws is set in `LEVELS` in `game.js`.
- Build figures with `part()` and monsters from named parts as before; `rig.js` joins them. A figure can have at most 32 turning groups, and every corner follows one of them.
- Low draws nothing further than 90 m away and Medium nothing further than 140 m (`see` in `LEVELS`, game.js); mist hides the edge. A material of your own must fade with the mist too (`fog: true`, or the `mist` uniform).
- Never draw shadows for every second picture only: running bodies flicker.
- Check new work on **Low**, **Medium** and **High**, and on a phone-sized screen.
