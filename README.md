# cosplaywallpaper

HD cosplay girls wallpapers & photo albums for desktop and mobile — same setup as animewallpaper, album-based.

## How it works
- `albums.json` is the catalogue the site reads — one entry per album.
- Each album has a cover, cosplayer, character, series, tags and a `photos` list of image files.
- `index.html` + `app.js` + `style.css` render the album grid, the album photo grid, and a lightbox (prev/next, arrow keys, swipe on mobile, download, copy link).

## Adding an album
1. Add the photos under `albums/<album-slug>/` (keep each file ~3.5 MB or smaller).
2. Add one entry to `albums.json`, e.g.:
```json
{
  "id": 1,
  "title": "Marin Kitagawa — Summer Festival",
  "cosplayer": "Hana Bunny",
  "character": "Marin Kitagawa",
  "series": "My Dress-Up Darling",
  "cover": "albums/marin-summer/01.jpg",
  "description": "Marin in a summer festival yukata, warm evening light.",
  "tags": ["marin kitagawa", "yukata", "summer"],
  "photos": ["albums/marin-summer/01.jpg", "albums/marin-summer/02.jpg"]
}
```
3. Commit the files and the catalogue together, then check the live site.

Only use photos from the cosplayer's own public post, with credit. No rehosting without permission. Tags: character, outfit and mood only.
