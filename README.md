# Easy Botanicals

The C1.5 Nourisher product site. A countertop seed raiser that uses real soil and real seeds.

No build step, no framework, no external requests. Fonts, imagery and icons are local.

```sh
npm start
# or
node server.js
```

Open http://localhost:3000

Files:
- `index.html` — product page: idea, how it works, app demo, specs, reserve and FAQ
- `styles.css` — layout, product render, phone UI, motion, embedded fonts
- `script.js` — navigation, reveals, product interactions, app demo, reservation form
- `server.js` — small static server for local preview
- `assets/` — local photography and fonts
- `greenhouse/` — built, unlisted Plot 14 greenhouse model, a separate project

## The reservation form

The form is a front-end demo. It confirms locally and does not post anywhere, so it works on static hosting and from `file://`.

## Deployment

GitHub Pages publishes the repository. `_config.yml` keeps development files out of the public site. The greenhouse is deliberately unlisted: no links, `noindex`, and a `robots.txt` disallow.
