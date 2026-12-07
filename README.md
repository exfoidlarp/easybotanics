# Easy Botanicals

A single-page growing project about soil, seeds and the things that actually come up. No build step, no framework, no product launch.

```sh
npm start
# or
node server.js
```

Open http://localhost:3000

Files:
- `index.html` — the project page
- `styles.css` — paper, photos and layout
- `script.js` — menu and the demo seed-pack form
- `server.js` — small static server for local preview
- `assets/` — local photography from Unsplash
- `greenhouse/` — built, unlisted Plot 14 greenhouse model (its own separate project)

## The form

The seed-pack form is a front-end demo. It confirms locally and does not post anywhere, so it works on static hosting and from `file://`.

`server.js` still has a local `/api/reserve` endpoint for old experiments, but the page no longer calls it. The reservation file is never exposed as a static file.

## Deployment

GitHub Pages publishes the repository. `_config.yml` keeps development files out of the public site. The greenhouse is deliberately unlisted: no links, `noindex`, and a `robots.txt` disallow.
