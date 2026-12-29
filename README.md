# Lanternvale

An original 3D fantasy adventure that runs in the browser. Explore a magic kingdom, fight monsters and bosses with a katana and cast lantern magic.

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
| Look | Drag the mouse | Drag on the right |
| Zoom | Scroll | Pinch |
| Sprint | Shift | Sprint button |
| Jump | Space | Jump button |
| Attack | Click or J | Attack button |
| Magic | 1 to 4 | Round spell buttons |
| Sound | M | Sound button |

## Levels

Defeated monsters give experience, and higher-level monsters give more. When the EXP bar passes 100% Wren gains a level: health and mana refill, maximum health rises by 12 and all damage rises by 8%. Higher-level monsters also hit harder.

| Monster | Level | Skills |
|---|---|---|
| Slimes | 1 to 8 | |
| Goblins | 10 to 11 | |
| Wolves | 20 to 21 | |
| Grand Gloop, slime boss | 10 | Leap slam, jelly rain |
| Chief Bramblejaw, goblin boss | 16 | Hammer quake, firepots |
| Old Winterhowl, wolf boss | 25 | Charge, ice howl |

## Files

- `index.html`, `style.css`: page and on-screen controls
- `game.js`: world, input, camera, combat and main loop
- `hero.js`: the hero, Wren, and his animations
- `monsters.js`: slimes, goblins, wolves, bosses and their skills
- `spells.js`: magic spells and effects
- `paint.js`: hand-painted textures and materials, made in code
- `sound.js`: music and sound effects, made in code
