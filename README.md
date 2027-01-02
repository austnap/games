# The Shelf

A phone-first board game tracker: wins, records, history and real scoring for each game. Plain HTML, CSS and JavaScript with no build step.

Live at **https://games.austin-napierski.com**. Anyone can look at the host's shelf, and only editors can change it. Anyone else who signs in with Google gets a private shelf of their own.

New visitors get a landing page where they can search for games before signing in. A box picture added for a listed game shows for everyone (`covers` and `coverlist` in Firestore). Editors can see, add and remove those under **Box pictures** in the account menu.

| Path | What it is |
|---|---|
| `site/` | The whole site. Every push to `main` puts it on GitHub Pages |
| `site/app.js`, `stats.js`, `show.js`, `stage.js`, `motion.js`, `critters.js` (player characters), `postcard.js` (the picture that gets shared), `themes.js` (each game's look and words), `catalog.js` (games people can pick, chosen by number of ratings on BoardGameGeek) | The app. Shared with the claude.ai version |
| `site/firebase-config.js` | Firebase settings and the list of editors (as email hashes), plus the host's name |
| `site/firebase-runtime.js` | Stands in for claude.ai's storage using Firebase |
| `site/pieces.js`, `site/pieces/` | Turns the player drawings into 3D, plus ready-made pictures of each piece in every color |
| `site/space.js` | Carter's own 3D design, the Armored Space Meeple. It keeps its own colors, so it has one picture (`site/pieces/space.webp`) |
| `site/boxes/` | Box pictures. New ones added on the site go in the database |
| `site/boxes/list/`, `site/boxart.js` | Box pictures for the games in `catalog.js`, and each box's main color. Most are the real cover turned into an angled 3D box, and the title on the side is added |
| `firestore.rules` | Who can read and write. Paste into Firebase after any change |

## Setup

1. **GitHub:** make the repo public (Settings > General > Danger Zone), then set Settings > Pages > Source to **GitHub Actions**.
2. **DNS:** add a CNAME record, host `games`, value `austnap.github.io`.
3. **Pages domain:** in Settings > Pages, set the custom domain to `games.austin-napierski.com`, then tick **Enforce HTTPS** once it's offered.
4. **Firebase:** create a project, add a web app and copy its config into `site/firebase-config.js`. Turn on Google sign-in, create a Firestore database, publish `firestore.rules` and add `games.austin-napierski.com` under Authentication > Settings > Authorized domains.
5. **Data:** sign in at the top right of the site, open the account menu and tap **Load backup**. It only adds what's missing and never overwrites.

## Adding an editor

Run `printf %s name@example.com | sha256sum` with their Google email in lowercase. Add the result to `editors` in `site/firebase-config.js` and to the list in `firestore.rules`, then publish the rules in Firebase.

## Run it locally

`python3 -m http.server 8000 --directory site`, then open http://localhost:8000. Without Firebase settings it shows sample games.
