# GTA Lucknow: The City of Tehzeeb (v2.0)

**Built by Vansh Chaturvedi**

*Muskuraiye, aap Lucknow mein hain!*

A browser-based 3D open-world game set in a compressed, stylised Lucknow. Walk, drive, ride the metro, search 50 places, shop, finish missions and dodge the police.

Built with React, Three.js (React Three Fiber), Rapier physics, Zustand and Vite.

## Features
- Search 50 places and follow the GPS arrows to them
- Buy things at those places, from a zoo ticket to Tunday kebab
- 14 missions, an auto-driver job, XP, ranks and hidden Tehzeeb sikke
- 8 vehicle types, traffic with drivers, signals and horns
- Fighting, police chases and fines (with a "चचा विधायक हैं" option)
- Metro rides, day and night, haze and monsoon rain
- Lucknowi dialogue, car radio and photo mode
- Installable as an app from supported browsers

## Run it locally
You need Node.js 22.12 or newer.

```bash
git clone https://github.com/vasishth19/GTA-Lucknow.git
cd GTA-Lucknow
npm install
npm run dev
```

Open http://localhost:5173. To test the finished build, run `npm run build` and then `npm run preview`.

## Controls
| Key | Action |
|---|---|
| W A S D / arrows | Walk, drive |
| Shift / Space | Run / jump, handbrake |
| Mouse drag, wheel | Look, zoom |
| E | Enter or leave vehicle, talk, metro |
| L / B | Search places / buy |
| X | Punch |
| C / H | Camera / horn |
| M / J / V | Map / missions / call a vehicle |
| G / T | Auto-driver job / car radio |
| O / R | Photo mode / return to road |
| Esc or P | Pause, settings, save |

## Deploy on Render
Create a **Static Site** from this repository:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Environment variable: `NODE_VERSION` = `22.12.0`

## Custom voices
`public/assets/audio/voices.json` lists each spoken line with a file name. Record the lines, save them under those names in the same folder, and push. Lines without a recording use the device's own speech voice.

## Project structure
```
src/data/        places, roads, districts, dialogue
src/game/        world, player, vehicles, traffic, police, missions, audio
src/components/  menus and on-screen display
src/store/       saved game state
public/          app icons, install files and your own assets
```

## Limitations
- The map is hand-laid and not to scale, and landmarks are simplified.
- Many of the 50 places are marked with signboards rather than detailed buildings.
- Graphics are low-poly and characters are simple figures.
- The Bhool Bhulaiya maze, platforms, campus layouts, fares and prices are fictional.
- No multiplayer.

## Credits
See [CREDITS.md](CREDITS.md). Fan project, not affiliated with or endorsed by Rockstar Games.