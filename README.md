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
- Image fields use high-resolution community-wiki recipe result imagery with safe fallbacks. No Nintendo assets are scraped, bundled, or presented as officially licensed.
- The catalog contains all **228 numbered recipe-book entries**, including cooking-pot meals, baked/roasted/toasted dishes, frozen dishes, the hot-spring egg, and elixirs.
- The inventory also includes standalone cooking items such as the five elemental fruits, even when a particular item is not printed as a named ingredient in the recipe table.

## Data and images

Recipe and ingredient catalogs are plain ES modules in `data/ingredients.js` and `data/recipes.js`. Exact requirements use `{ id, qty }`; substitution groups use `{ group, label, qty }`. Ingredients can declare `groups` and an optional `image`. Add only images with clear community provenance and permission; record source, creator, license/permission, and retrieval date in [ATTRIBUTION.md](ATTRIBUTION.md). Never use invented or official Nintendo asset URLs.

Catalog integrity is covered by a static Node test: recipe IDs must be unique and every exact ingredient reference must resolve.
