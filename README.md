# GTA Lucknow – The City of Tehzeeb (v2.0)

*Muskuraiye, aap Lucknow mein hain!*

A browser-based 3D open-world prototype: walk, drive, ride the metro, talk to people and finish missions in a compressed, stylised Lucknow.

## 1. Play right now (nothing to install)
1. **Extract the zip first** (right-click → Extract All).
2. Double-click **PLAY-GAME.html**. It opens in Chrome or Edge.
3. Click **New Game**.

## 2. Run the source code (Windows, VS Code, PowerShell)
Publishing it online is covered in **DEPLOY.md**.

Install **Node.js LTS** (version 22.12 or newer) from nodejs.org. Then open this folder in VS Code, open a terminal (Ctrl + `) and run:

```powershell
npm install        # downloads the libraries (first time only)
npm run dev        # starts the game and opens your browser
npm run build      # makes the finished version in the dist folder
npm run preview    # serves that finished version
```
Press Ctrl + C to stop. If PowerShell says "running scripts is disabled", use `npm.cmd` instead of `npm`.

## 3. Controls
| Key | Action |
|---|---|
| W A S D / arrows | Walk, drive |
| Shift / Space | Run / jump, handbrake |
| Drag mouse, wheel | Look around, zoom |
| E | Enter or leave vehicle, talk, metro |
| C / H | Camera / horn |
| M / J / V | Map / missions / call a vehicle |
| R | Return to nearest road |
| Esc or P | Pause, settings, save |
| G | Auto-driver job (sit in a vehicle first) |
| T | Car radio |
| O | Photo mode |

Start with **J → Train Chhoot Jaayegi!**

## New in 2.0
- Sky with sun, stars and clouds; glow around lamps and windows; headlights on the road
- Rounder vehicles and people, more detailed buildings and roads, overhead wires, hoardings, kites
- New places: The Residency, Lucknow Zoo, Lulu Mall, Ekana Stadium
- GPS line on the map and arrows on the road
- Auto-driver job with fares, star rating and streaks
- XP and ranks, 28 hidden Tehzeeb sikke, photo mode, 3-station radio
- Touch buttons for phones; automatic resolution drop if the frame rate falls
- 2 new missions (10 total)

## Make it smooth on a laptop with two graphics chips
Windows **Settings → System → Display → Graphics**, add Chrome (or Edge), choose **High performance** so it uses the NVIDIA card. Plug in the charger, then restart the browser. In the game keep **High**; try **Ultra** if it stays smooth.

## 4. What is in this version
- Areas: Hazratganj, Charbagh, Alambagh, Aminabad, Chowk–Husainabad, Gomti Nagar, University & IET
- Landmarks: Rumi Darwaza, Bara and Chhota Imambara, Clock Tower (shows game time), Charbagh station, bus terminal, Ambedkar Memorial, riverfront, Janeshwar Mishra Park, University, IET
- 8 vehicle types, left-hand traffic with signals and horns, traffic-police fines
- Changing crowds by area and time, 25 Lucknowi expressions, vendors, cricket, evening wedding procession
- Metro: ticket, platform, train and doors, station announcements
- 10 missions, minimap, waypoints, money, health, stamina, auto-save, day/night, haze and monsoon rain

## 5. What is NOT done yet (be honest with your evaluators)
- The map is **hand-laid and not to scale**. Landmarks are simplified interpretations, not survey replicas.
- Fewer than half of the 50 listed places exist. Phoenix Palassio, the airport, Kukrail, Eco Garden and others are still to build.
- Graphics are low-poly, not photorealistic. Characters are simple jointed figures.
- Voices use your computer's own speech engine. For Hindi: Windows Settings → Time & language → Speech → add **Hindi**. Without it you may only see text.
- The wedding procession, cricket and festive lights are simple scenes. There are no separate school-rush or festival events.
- Phone controls are basic and untested on a real phone. No multiplayer.
- The Bhool Bhulaiya maze is **fictional**, and so are the platform and campus layouts.
- Metro stations are the operational Red Line list; in-game fares and positions are invented. Check announcements against UPMRC before any formal use.

## 6. Use real OpenStreetMap data
1. Open https://overpass-turbo.eu and zoom into a small part of Hazratganj.
2. Paste this and press **Run**:
```
[out:json][timeout:60];
(
  way["highway"]({{bbox}});
  way["building"]({{bbox}});
);
out body; >; out skel qt;
```
3. **Export → GeoJSON → download**.
4. In the game: **Esc → Real map → Choose File**. You are taken to a 3D version of that area. Press **R** to return.

Keep the area small. Map data © OpenStreetMap contributors (ODbL); credit them if you publish it.

## 7. Add downloaded models and textures
**Quick way:** in the game, **Esc → My assets**, choose a file. It lasts until you close the tab.

| What | Where to get it | File |
|---|---|---|
| Cars, bikes, buildings | sketchfab.com (filter: Downloadable) | `.glb` |
| Player character | mixamo.com | `.fbx` |
| Road, ground, wall textures | polyhaven.com/textures | `.jpg` (the colour / diffuse map) |

**Mixamo:** download the character with animation *Idle* "With Skin" and name it `idle.fbx`; download *Walking* and *Running* (tick **In Place**) as `walk.fbx` and `run.fbx`. Select all three together.

**Permanent way** (with `npm run dev`): put files under `public/assets/` and list them in `public/assets/assets.json`:
```json
{
  "vehicles": { "sedan": { "file": "models/vehicles/sedan.glb", "turn": 0 } },
  "character": ["models/characters/idle.fbx", "models/characters/walk.fbx", "models/characters/run.fbx"],
  "buildings": [{ "file": "models/buildings/shop.glb", "x": 40, "z": 30, "height": 14 }],
  "textures": { "road": "textures/road.jpg", "wall": "textures/wall.jpg" }
}
```
Vehicle names: hatchback, sedan, suv, motorcycle, scooter, auto, erickshaw, bus. Use `"turn": 180` if a model faces backwards.

Sketchfab models have different licences: check each one and record it in `CREDITS.md`. Very detailed models will slow the game.

## 8. Folder guide
```
src/data/        roads, districts, landmarks, metro stations, dialogue  (easiest place to edit)
src/game/        world, player, vehicles, traffic, metro, missions, police, audio
src/components/  menus and on-screen display
src/store/       saved game state
public/assets/   your own models and textures
```

## 9. Before publishing
"GTA" is a Rockstar Games trademark. Change the name in `src/data/brand.js` (for example to *TEHZEEB CITY*) before putting this online or in a portfolio.
