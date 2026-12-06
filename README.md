# Easy Botanics — C1.5 Nourisher

Single-page product site. No build step, no dependencies.

```sh
npm start
# or
node server.js
```

Open http://localhost:3000

Files:
- `index.html` — page, including the interactive companion-app demo (`#app`)
- `styles.css` — layout, product render, phone UI, motion
- `script.js` — reveals, scroller, FAQ, reserve form, menu, app demo state
- `server.js` — static file server and reservation endpoint
- `assets/` — local botanical photography

## Reservations

The reserve form posts to `POST /api/reserve` and stores each address in
`data/reservations.jsonl` with a timestamp. The file and its directory are
created with owner-only permissions. Submitting the same address twice is
ignored.

Read the list with:

```sh
cat data/reservations.jsonl
```

Set `RESERVATIONS_FILE` to store the list elsewhere, and `PORT` to change the
listen port. The server never exposes `data/`, `server.js` or `package.json`
as static files.

The form needs `server.js`; a static-only host will not accept reservations.
For `easybotanics.hs.vc`, terminate HTTPS in front of this process and forward
requests to its `PORT`. The reservation list is not emailed automatically.

The app demo remains front-end only: tabs, mist action and schedule switches
run on local state with fictional readings. Nothing from the app is sent
anywhere.
