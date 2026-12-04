# SacCompass

SacCompass is a plain static website. It uses HTML, CSS, and browser JavaScript only; there is no build step or package installation.

## Run locally

Open this folder in VS Code and use the Live Server extension, or run this command from the `site` folder:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Do not double-click `index.html`: the homepage uses `fetch()` to read `data/providers.json`, and browsers block that request from a `file://` page.

## Files and folders

- `index.html` — homepage.
- `directory.html` — directory placeholder for the next stage.
- `css/styles.css` — layout, colors, typography, and responsive styles.
- `js/config.js` — development visibility switch.
- `js/site.js` — shared header, footer, notice, and mobile menu.
- `js/home.js` — homepage provider counts.
- `data/providers.json` — provider records imported from the source CSV.
- `source/sacramento-scope.csv` — source data used for the initial import.
- `fonts/` — optional local font files.

## Edit provider data

Edit `data/providers.json` with a text editor. It has a top-level `schemaVersion` and a `providers` array. Each provider record uses these fields:

- `id`: lowercase hyphenated name slug used by the site.
- `legacyId`: original CSV `id`.
- `name`: provider name; `importedType`: original CSV `type`.
- `providerType`: curated site type, currently `null`.
- `reviewed`: whether a record has been reviewed for publication.
- `lastVerified`: date the record was last checked, currently `null`.
- `sourceUrl`: source supporting the listing, currently `null`.
- `website`: website URL or `null`.
- `address`: street address or `null`; `city` and `state`: office location.
- `lat` and `lng`: numeric office coordinates.
- `services`: service tags; `cost`: `free`, `low_cost`, `paid`, or `null`.
- `languages`: language names.
- `serviceAreaNote`: source catchment note or `null`.
- `description` and `eligibility`: reviewed public copy, currently `null`.
- `reviewNote`: CSV flags for review, or `null`.

The initial values are copied from the CSV; do not treat them as independently verified. Keep `services` and `languages` as arrays, coordinates as numbers, and unknown values as `null` rather than guessing.

## Development visibility switch

`SHOW_UNREVIEWED` in `js/config.js` is currently `true`, so the homepage counts include all imported records and a warning appears on every page. Only records with `reviewed: true` are public when the switch is `false`. Set it to `false` before publishing.

## Fonts

Place `PublicSans.ttf` and `SourceSerif4.ttf` in `fonts/`. If they are absent, the site uses its system font fallbacks. The site does not load fonts or any other resources from third parties.

## Publish as a static site

- **GitHub Pages:** In repository Settings → Pages, publish from the branch and repository root. This folder will be available at `/site/` in the Pages URL. To use the site as the root URL instead, configure a Pages deployment workflow to publish the contents of `site/`.
- **Vercel:** Import the repository, set the Root Directory to `site`, choose the Other framework preset, and leave the build command empty. Use `.` as the output directory so Vercel serves the static files as-is.
