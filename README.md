# SacCompass

Immigration legal help and community help in Greater Sacramento, in English and Simplified Chinese.

SacCompass is a plain static website: HTML, CSS and browser JavaScript, with provider data in JSON. There is no build step and nothing to install.

- `site/` is the website that Vercel publishes. See [site/README.md](site/README.md) for how it is organized and how to edit providers.
- `tools/` holds private helpers that are not published: the review page, the browser tests and the Chinese translation review export.
- `vercel.json` sets the published folder, redirects from old ImmiMap addresses, and security headers.

## Run locally

From this folder:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/site/` for the website, or `http://localhost:8000/tools/tests/directory-tests.html` for the tests.

## History

The earlier ImmiMap app (Next.js and Supabase) was removed from this branch in December 2026. It remains in the git history, for example at commit 2702fb7.
