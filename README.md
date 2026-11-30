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

## Features

- Ingredient inventory persisted in `localStorage`, with exact ingredients and group requirements such as **Any mushroom**, **Any fruit**, and **Any monster part**.
- Favorites persisted locally, with a Favorites only filter and accessible native buttons.
- Share links use `#recipe=<id>` and open the recipe detail dialog. If Web Share is unavailable, the link is copied when clipboard access is available.
- Image fields are rendered with safe inline emoji/data-URI placeholders and an `onerror` fallback. No Nintendo assets are scraped or bundled.

The catalog is a curated, meaningful starter set of common recipes and ingredients, not exhaustive coverage of TOTK cooking.

## Data and images

Recipe and ingredient catalogs are plain ES modules in `data/ingredients.js` and `data/recipes.js`. Exact requirements use `{ id, qty }`; substitution groups use `{ group, label, qty }`. Ingredients can declare `groups` and an optional `image`. Add only images with clear community provenance and permission; record source, creator, license/permission, and retrieval date in [ATTRIBUTION.md](ATTRIBUTION.md). Never use invented or official Nintendo asset URLs.

Catalog integrity is covered by a static Node test: recipe IDs must be unique and every exact ingredient reference must resolve.
