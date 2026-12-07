# Easy Botanicals

A clean single-page product site for the **C1.5 Nourisher**, a small countertop seed raiser that uses real soil and real seeds. No build step, no framework, no food-insecurity content.

```sh
npm start
# or
node server.js
```

Open http://localhost:3000

Files:
- `index.html` — product page: idea, how it works, seeds, contents and specs
- `styles.css` — clean paper styling
- `script.js` — menu and the demo reservation form
- `server.js` — small static server for local preview
- `assets/` — local photography from Unsplash
- `greenhouse/` — built, unlisted Plot 14 greenhouse model (its own separate project)

## The form

The reservation form is a front-end demo. It confirms locally and does not post anywhere, so it works on static hosting and from `file://`.

## Deployment

GitHub Pages publishes the repository. `_config.yml` keeps development files out of the public site. The greenhouse is deliberately unlisted: no links, `noindex`, and a `robots.txt` disallow.
