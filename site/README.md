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
- `directory.html` — searchable provider directory.
- `css/styles.css` — layout, colors, typography, and responsive styles.
- `js/config.js` — development visibility switch.
- `js/site.js` — shared header, footer, notice, and mobile menu.
- `js/i18n.js` — translation layer: every interface string in English and Simplified Chinese, language choice (`?hl=zh-Hans` or `?hl=en`, then the saved choice, then English), and Chinese date formatting. Load it before the other scripts. Mark static HTML with `data-i18n`, `data-i18n-html` or `data-i18n-attr`.
- `js/labels.js` — service, cost, provider, and credential display labels (the words come from `i18n.js`).
- `js/directory-model.js` — provider filtering and URL helper functions.
- `js/directory.js` — directory filters, results, and URL updates.
- `js/map.js` — lazy map setup and provider markers.
- `js/provider.js` — provider details page.
- `js/home.js` — homepage provider counts.
- `vendor/leaflet/` — local Leaflet files used by the directory map.
- `provider.html` — provider details and source information.
- `about.html` and `js/about.js` — about page: how listings work, privacy, and the report-a-problem contact line (from `CONTACT_EMAIL`).
- `404.html` and `js/not-found.js` — page shown for any unknown address.
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` — site icons; `og-image.png` — the picture shown when someone shares a link.
- `robots.txt` and `sitemap.xml` — tell search engines which pages exist. Add new public pages to `sitemap.xml`.
- `data/providers.json` — provider records imported from the source CSV.
- `source/sacramento-scope.csv` — source data used for the initial import.
- `fonts/` — optional local font files.

## Internal tools (not published)

The review page and the browser tests live outside this folder, in `tools/` at the repository root, so Vercel never publishes them.

- `tools/review.html` and `tools/review.js` — private, read-only review progress.
- `tools/tests/directory-tests.html` — browser-run tests for directory model behavior.
- `tools/tests/visa-bulletin-tests.html` — browser-run tests for the Visa Bulletin model and data.
- `tools/tests/i18n-tests.html` — browser-run tests for the translation layer, and a check that the English in `i18n.js` matches the HTML.
- `tools/translations/zh-Hans-review.csv` — every English string with its Chinese translation, for review. Rebuild it after changing `i18n.js` with `node tools/translations/export-review-csv.js` (from the repository root).

To use them, run this command from the repository root (one level above `site`), not from `site`:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/tools/review.html`, `http://localhost:8000/tools/tests/directory-tests.html`, or `http://localhost:8000/tools/tests/visa-bulletin-tests.html`. Each test page lists every check and its result. These pages load the site's scripts and data from `../site/` (or `../../site/` for the tests), so keep the folder layout as it is.

## Edit provider data

Edit `data/providers.json` with a text editor. It has a top-level `schemaVersion` and a `providers` array. Each provider record uses these fields:

- `id`: lowercase hyphenated name slug used by the site.
- `legacyId`: original CSV `id`.
- `name`: provider name; `importedType`: original CSV `type`.
- `helpType`: the kind of listing. `legal` for immigration legal help (licensed attorneys and DOJ-recognized organizations), or `community` for groups that help with things like English classes, counseling, housing or health but do not give immigration legal advice. The site shows it as a "Legal help" or "Community help" tag, a directory filter (`?kind=legal` or `?kind=community`) and two marker styles on the map. A record without it counts as legal help.
- `providerType`: curated site type: `licensed_attorney`, `doj_recognized_org`, `community`, or `null`.
- `reviewed`: whether a record has been reviewed for publication.
- `lastVerified`: date the record was last checked, currently `null`.
- `sourceUrl`: source supporting the listing, currently `null`.
- `website`: website URL or `null`.
- `address`: street address or `null`; `city` and `state`: office location.
- `county`: the office's county, one of the keys in `COUNTY_LABELS` in `js/labels.js` (Sacramento, Placer, Yolo, El Dorado, Sutter, Yuba, Nevada). Unincorporated places such as Arden-Arcade use their county.
- `lat` and `lng`: numeric office coordinates.
- `services`: service tags. Legal help uses the keys under `service.` in `js/i18n.js` (Citizenship, Family, Asylum, DACA, Removal Defense, Humanitarian Relief, Work Visas); community help uses the keys under `communityService.` (Refugee and newcomer support, Education, Health, Mental health, Family and youth, Jobs, Housing, Food, Safety and abuse support, Referrals). `cost`: `free`, `low_cost`, `paid`, or `null`.
- `languages`: language names.
- `serviceAreaNote`: source catchment note or `null`.
- `description` and `eligibility`: reviewed public copy in English, or `null`. A description shows on the result row and the provider page (community help listings have one).
- `reviewNote`: CSV flags for review, or `null`.

The initial values are copied from the CSV; do not treat them as independently verified. Keep `services` and `languages` as arrays, coordinates as numbers, and unknown values as `null` rather than guessing.

## How to rename a category

Edit the display name and description in `js/labels.js`. Also update the matching fallback text in `index.html`. Keep the service data tag and directory URLs unchanged.

## Development visibility switch

`SHOW_UNREVIEWED` in `js/config.js` is currently `true`, so the homepage counts include all imported records and a warning appears on every page. Only records with `reviewed: true` are public when the switch is `false`. Set it to `false` before publishing.

## Fonts

Place `PublicSans.ttf` and `SourceSerif4.ttf` in `fonts/`. If they are absent, the site uses its system font fallbacks. Fonts are not loaded from third-party services.

## Adding the map library

Download Leaflet 1.9.4 from [leafletjs.com](https://leafletjs.com/) and copy `leaflet.js` and `leaflet.css` into `vendor/leaflet/`. The directory uses only these local files; map tiles are requested from OpenStreetMap after someone opens the Map view.

## Changing the page size

Change `PAGE_SIZE` in `js/config.js`. Set it to a very large number (for example 1000) to show everyone on one page.

## Privacy note

The map loads images from OpenStreetMap only when someone opens the Map view. This reveals that visitor's IP address to the OpenStreetMap tile server.

## Reviewing a provider

Review the provider's own website before changing its record in `data/providers.json`. Set `reviewed` to `true` only after checking the listing's details. Fill the fields below only with information stated by the provider.

- `providerType`: the confirmed credential category; valid values are `licensed_attorney`, `doj_recognized_org`, and `community`.
- `lastVerified`: the date you checked the provider's site, in the valid `YYYY-MM-DD` format.
- `sourceUrl`: the specific provider-owned page that supports the reviewed information; use the full page URL.
- `description`: a short factual description from the provider's own site; there is no fixed value list.
- `eligibility`: who the provider says can use the service; use the provider's own wording rather than a guessed category.
- `cost`: the stated cost category; valid values are `free`, `low_cost`, and `paid`.
- `languages`: the languages the provider says it serves clients in; enter names as an array, with no fixed value list.
- `services`: the services the provider says it offers, using valid tags listed in `SERVICE_LABELS` in `js/labels.js`.

## Before publishing

- Set `SHOW_UNREVIEWED` to `false` in `js/config.js`.
- Make sure at least a few providers are reviewed and ready to publish.
- Click both `LINKS` in `js/config.js` to verify them.
- Set `CONTACT_EMAIL` in `js/config.js`.
- Add the two local font files to `fonts/`.
- Review pages and tests are already outside `site/` in `tools/`, so nothing needs deleting.
- Check `about.html` reads correctly and set `CONTACT_EMAIL` so its "Report a problem" line shows your address.
- Have an immigration attorney or legal aid organization read the homepage "Who can give immigration legal advice?" panel and each provider description.

## Old ImmiMap addresses

`vercel.json` (at the repository root) has `redirects` that send addresses from the old ImmiMap site, such as `/map` or `/zh/visa-bulletin`, to the closest new page. They are temporary redirects (`"permanent": false`) so they can be changed later. `/admin` and `/dashboard` are not redirected and show the 404 page.

`vercel.json` also sends security `headers` with every page. The Content-Security-Policy lets the site load only its own files, plus map images from `tile.openstreetmap.org`. If you add anything from another site (for example Google Analytics, or a web font from Google Fonts), add that site to the policy too, or the browser will block it. Change the About page's privacy text at the same time.

## Publish as a static site

- **GitHub Pages:** In repository Settings → Pages, publish from the branch and repository root. This folder will be available at `/site/` in the Pages URL. To use the site as the root URL instead, configure a Pages deployment workflow to publish the contents of `site/`.
- **Vercel:** Import the repository and leave the Root Directory as the repository root. The `vercel.json` file there already sets the output directory to `site`, with no build command, and holds the redirects. Do not set the Root Directory to `site`: Vercel would then ignore `vercel.json` and the redirects. Vercel shows `404.html` for unknown addresses automatically.
