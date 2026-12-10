# Reel thumbnails (optional, recommended)

Put one cover image per reel here, e.g. `reel-01.jpg` … `reel-07.jpg`
(vertical 9:16, about 540×960, JPG or WebP, under ~120 KB each).

Then add the path to the matching reel in `data/projects.js`:

```js
{ id: "reel-01", ..., thumbnail: "assets/thumbs/reel-01.jpg" },
```

Without a thumbnail, each reel shows its own cover through the official
Instagram embed (works, but loads more slowly).
