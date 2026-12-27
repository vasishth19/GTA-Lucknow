# Put the game live on Render
1. Create a GitHub repository and upload everything inside this folder (not node_modules or dist).
2. Sign in at render.com with GitHub. Choose New > Static Site and pick the repository.
3. Build command: `npm ci && npm run build`. Publish directory: `dist`.
4. Add environment variable `NODE_VERSION` = `22.12.0`.
5. Create the site. Open the https://...onrender.com link; the Install button appears in Chrome/Edge.
Later pushes to GitHub redeploy automatically.

## Real Lucknowi voices
`public/assets/audio/voices.json` lists every line and a file name. Record friends saying each line,
save them with those names in the same folder, and push. Missing files fall back to the device voice.

Note: "GTA" is a Rockstar Games trademark. Rename in src/data/brand.js before sharing widely.
