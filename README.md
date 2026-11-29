# Southcliff

The website of the Republic of Southcliff — plain static HTML, served from this
repository's root. There is no build step, no framework and no bundler: edit a
file, push it, and GitHub Pages serves it.

Canonical address: **https://republicofsouthcliff.org** (`CNAME`).

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Front page and links |
| `government.html` | Government structure and office holders |
| `constitution.html` | The constitution |
| `citizenship.html` | Citizenship application (posts to Formspree) |
| `announcements.html` | Official announcements (Firebase Realtime Database) |
| `anthem.html` | The national anthem |
| `albion.html` | Brighton & Hove Albion match centre, tables, Conference League |
| `trains.html` | Live departures for every GB station |
| `admin.html` | Posting panel — `noindex`, not linked from the site |
| `404.html` | Shown by GitHub Pages for any missing address |

## Shared files

- `site.css` — header, logo and nav layout. Every page loads it **after** its
  own `<style>` block so these rules win.
- `theme.css` (`?v=3`) — dark mode. Activated by a `dark` class on `<html>`.
- `theme.js` — sets the theme from `localStorage`, adds the floating toggle, and
  registers `sw.js`.
- `sw.js` — offline shell. Network-first for this origin so a deployment is
  never hidden by the cache; other origins are never cached.
- `manifest.webmanifest` + the icon set — home-screen install. `display` is
  `standalone`, so a shortcut installed on a phone opens without browser chrome.

## Where the data comes from

Nothing on this site has a backend of its own. Everything live is read directly
by the browser:

- **Announcements** — Firebase Realtime Database
  (`southcliff-3352b-default-rtdb.europe-west1.firebasedatabase.app`). Read by
  `announcements.html`, written by `admin.html`. Access to writing depends
  entirely on that database's security rules; the access code in `admin.html` is
  only a convenience, not a security boundary.
- **Albion** — ESPN's public soccer API (fixtures, results, live scores,
  Premier League and Conference League tables).
- **Trains** — `api.traini.ac`.
- **Citizenship form** — Formspree endpoint in the form's `action`.

## Icons

Generated from `coat-of-arms.png` on a white, flattened background (iOS renders
transparency as black). If the coat of arms changes, regenerate
`apple-touch-icon-180.png`, `apple-touch-icon.png`, `icon-192.png`,
`icon-512.png` and `icon-512-maskable.png` (the maskable one needs roughly 22%
padding). The touch icon is referenced under a versioned filename so iOS does
not reuse a cached web-clip icon; bumping the filename again is the way to force
a refresh on an already-installed shortcut.

## Government portraits

The portraits on `government.html` are drawn as CSS backgrounds rather than
`<img>` elements, so a long-press has no image to offer a save menu for, with
`-webkit-touch-callout`, `user-select` and the `contextmenu`/`dragstart` handlers
closing the other routes. They are real JPEGs (`cj-tribe.jpg`,
`rachael-tribe.jpg`); the original uploads were a HEIF file and a JPEG misnamed
as `.png`, which Chrome and Firefox cannot render.

No web page can prevent a screenshot: the operating system takes it, not the
browser, and iOS gives no signal that it happened. What is in place instead:

- A tiled `SOUTHCLIFF` watermark burned over each portrait as a CSS `::after`
  layer, so a capture is a marked copy rather than a clean one.
- `@media print` hides the portraits, so printing or "save as PDF" produces no
  portrait at all.
- The portraits blur while the page is unfocused or in the background, which
  catches capture tools that take focus (Snipping Tool, screenshot utilities)
  and app switching on a phone.

A phone screenshot taken while the page is in front still succeeds. Nothing on
the web changes that.

The photographs sit behind their own access code, separate from the admin
panel's, compared by SHA-256 so the code is not in the file. Sharing the
portrait code gives away nothing but the photographs. Without
it the portraits show a "Restricted" placeholder and no image is requested. That
is a barrier for ordinary visitors and search engine crawlers, **not real access
control**: the JPEGs are still on a public host and the file names can be read
out of the page source. Genuinely restricting them would need a server that
checks a session before sending the bytes, which this site does not have.

## Publishing

1. Commit and push to `main`. **GitHub Pages** serves the repository root and
   picks the change up within a minute or two.
2. The same files are also published through Freebuff Sites from
   `dist/public/`. Copy any changed files there and deploy `dist/manifest.json`;
   `dist/`, `.wrangler/` and `artifacts/` stay untracked.

GitHub Pages serves stale HTML and assets for a minute or more after a push.
Probe with a cache-busting query (`?cb=$(date +%s%N)`) before assuming a change
did not land.

## Local preview

```
python3 -m http.server 3105
```

Service workers need `http://127.0.0.1` or `https`, and `localhost` counts, so
`127.0.0.1:3105` is fine for testing the offline shell.

## Conventions

- No frameworks, no build step, no dependencies.
- Dark mode must work on every page; test the toggle after changing colours.
- Images that are not meant to be saved go in CSS as backgrounds.
- Keep `?v=3` on `theme.css` consistent if that file's URL ever changes.
