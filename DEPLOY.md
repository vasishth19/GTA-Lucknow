# Run in VS Code and put it online (Windows)

## A. One-time setup
1. Install **VS Code** and **Node.js LTS** (22.12 or newer) from nodejs.org.
2. Extract the zip. In VS Code: **File → Open Folder → gta-lucknow** (the folder that contains `package.json`).

## B. Run it
Open the terminal with **Ctrl + `** and type:
```powershell
node -v            # must show v22.12 or higher
npm.cmd install    # first time only, needs internet
npm.cmd run dev    # the game opens at http://localhost:5173
```
Edit any file in `src` and save: the game reloads. **Ctrl + C** stops it.
Shortcut: **Ctrl + Shift + B** also starts it (after installing).

## C. Build the version you publish
First change the name in `src/data/brand.js` ("GTA" is a Rockstar Games trademark).
```powershell
npm.cmd run build     # creates the dist folder
npm.cmd run preview   # check it locally
```

## D. Publish – option 1: Netlify Drop (easiest)
1. Open https://app.netlify.com/drop
2. Drag the **dist** folder onto the page.
3. You get a `netlify.app` link. Create a free account and **claim** the site so you keep it.

To update: build again and drag the new `dist` onto the same site.

## D. Publish – option 2: Vercel
```powershell
npm.cmd install -g vercel
vercel.cmd login
vercel.cmd            # accept the suggested settings (it detects Vite)
vercel.cmd --prod     # publishes the public link
```

## E. Check the live site
- Open the link in a private window and press New Game.
- Saves are stored in each visitor's own browser. No server or database is needed.
- Free plans have usage limits; check the host's current terms.

## Common problems
| Problem | Fix |
|---|---|
| "running scripts is disabled" | use `npm.cmd` / `vercel.cmd` as above |
| "npm is not recognised" | restart VS Code after installing Node.js |
| "Could not read package.json" | you opened the wrong folder; run `cd gta-lucknow` |
| Blank page or very slow | update Chrome, set it to use the NVIDIA card (see README), or choose Graphics → Low |
