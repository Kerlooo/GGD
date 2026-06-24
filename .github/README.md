# GGD — Guess Game Date

Guess the **release year** of a video game from its cover art.

> **A fully AI-built project.** Every part of GGD — code, design, copy, this README — was produced with AI as the primary author. It exists because I wanted a game like this to play and couldn't find one I actually liked, so I built my own.

## How it works

1. Open the site: you see the **GGD** logo, a short explanation, and a name field.
2. Hit **Start Game**: a game's cover appears, along with the **streak** counter and a slider to pick a year.
3. Set the year and hit **Check**:
   - correct → streak goes up, next game loads;
   - wrong → game over, the defeat screen shows the **leaderboard**.
4. The leaderboard is stored locally in the browser (`localStorage`), keeping each player's best run.

The goal is a fast, repeatable, shareable arcade game: keep the streak alive as long as you can, then beat your record or someone else's.

## Where the games come from

The game database is a JSON file at `src/lib/games.json` (~125 titles). Each entry is a title, a Steam **appid**, and the original release **year**:

```json
{ "title": "Half-Life 2", "appid": 220, "year": 2004 }
```

Cover art is pulled automatically from **Steam's public library art CDN** using the `appid` — no images are bundled in the repo. If a game has no cover on Steam, the app renders a fallback with the title.

To add a game, append an entry to `src/lib/games.json`. `src/lib/games.js` loads that JSON, builds the cover URL, and exposes the random picker.

## Run

```bash
npm install
npm run dev      # dev  -> http://localhost:5173
```

Static build (adapter-static):

```bash
npm run build    # output in build/
npm run preview  # preview the static build locally
```

## Deployment

Fully static — no server. Deployed to **GitHub Pages** via `.github/workflows/deploy.yml`
on every push to `main`. The workflow sets `BASE_PATH=/<repo>` so asset links work
under `username.github.io/<repo>`. A `.nojekyll` file keeps Pages from stripping the
`_app/` directory. Enable it once in **Settings → Pages → Source: GitHub Actions**.

## Structure

- `src/routes/+page.svelte` — game UI and logic (phases: home / playing / lost).
- `src/routes/+layout.js` — `prerender = true` (static site).
- `src/lib/games.json` — game database (title / appid / year).
- `src/lib/games.js` — loads the JSON, builds Steam cover URLs, random picker.
- `src/lib/Leaderboard.svelte` — leaderboard component.
- `src/lib/leaderboard-local.js` — leaderboard persisted in `localStorage`.

## TODO

- [ ] **Language selection** — let the player pick the UI language (i18n).
- [ ] **Standalone dashboard page** — a dedicated route for stats / leaderboard, separate from the game flow.
- [ ] **Credits page** — page crediting sources, tools, and the AI-built nature of the project.

## License

MIT, with an additional attribution term — see [LICENSE](LICENSE).

You may use, modify, and redistribute the code freely, but any copy or fork
must keep the work attributed to **kerlo** as the original creator of GGD.

