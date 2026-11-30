# Hyrule Field Notes · TOTK Recipe Companion

A mobile-first, single-page cooking companion inspired by the calm field-guide feeling of Hyrule. It is an unofficial fan-made project and contains no Nintendo logos or copied game UI.

## Run locally

```bash
npm test
npm run lint
npm run build
python3 -m http.server 4173
```

Open <http://localhost:4173>. The site is static and needs no install step or bundler.

## GitHub Pages

The included `.github/workflows/pages.yml` uploads the repository root to GitHub Pages whenever `main` is pushed. In repository Settings → Pages, select **GitHub Actions** as the source. If deploying from a project path, the workflow uses relative assets so the site works at the Pages subpath.

## Data and images

Recipe and ingredient catalogs are plain ES modules in `data/ingredients.js` and `data/recipes.js`; add records using the existing shape. The UI supports an `image` field and uses emoji/data-URI-safe placeholders, but the first catalog intentionally avoids scraped or bundled Nintendo imagery. See [ATTRIBUTION.md](ATTRIBUTION.md).

## Expand the catalog

Add an ingredient with a unique `id`, display `name`, `category`, and optional `emoji`, `image`, or community source URL. Add recipe ingredient references by ID, with `qty`; optional fields include `effect`, `hearts`, `stamina`, `tempHearts`, `tempStamina`, and `notes`. Matching is tested in `test/matcher.test.js` with Node's built-in test runner.
