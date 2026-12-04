# CosplayHub — cosplay-wallpaper

Cosplay photo gallery in the CosplayHub style: dark theme with pink accent, hero banner, Featured Cosplayers, Albums, Quick Links and Latest Uploads.

## How it works
- `albums.json` is the catalogue — one entry per album (cover, cosplayer, character, series, tags, photos list).
- Cosplayers are grouped automatically from albums: Featured Cosplayers shows each cosplayer with album + photo counts, tap one to filter their albums.
- Latest Uploads shows the newest photos across all albums.
- Album view: photo grid. Tap a photo for the lightbox (prev/next, arrow keys, swipe on mobile, download, copy link).
- Theme toggle in the header switches dark / light.

## Adding an album
1. Add photos under `albums/<album-slug>/` (keep each file ~3.5 MB or smaller).
2. Add one entry to `albums.json` (see the example in the repo history / earlier README — id, title, cosplayer, character, series, cover, description, tags, photos).
3. Commit files + catalogue together, then check the live site.

Only use photos from the cosplayer's own public post, with credit. No rehosting without permission. Tags: character, outfit and mood only.
