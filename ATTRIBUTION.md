# Attribution and asset policy

This is an unofficial, non-commercial fan project. **The Legend of Zelda: Tears of the Kingdom**, its characters, names, art, logos, and official assets belong to Nintendo and their respective rights holders. No official Nintendo artwork, logos, extracted game files, or copied Nintendo UI assets are included here, and this project does not claim ownership of them.

Ingredient and recipe names are used for identification and compatibility with the fan context. The recipe-result images are community-wiki-hosted, game-associated Tears of the Kingdom images served by Zelda Central; they are not claimed to be official Nintendo assets or official open-licensed assets. The UI keeps a safe fallback when an image is unavailable.

## Recipe data and image source

The complete 228-entry recipe table, including recipe numbers, names, ingredient labels, effects, hearts, sell prices, and result image URLs, was imported from:

- [Zelda Central — Recipes: All Cooking Recipes & Effects](https://zeldacentral.com/games/tears-of-the-kingdom/recipes/)
- [Zelda Central — Materials](https://zeldacentral.com/games/tears-of-the-kingdom/materials/) for the complete cooking-material inventory
- [Zelda Wiki — Tears of the Kingdom item pages](https://zeldawiki.wiki/wiki/Apple) for ingredient pictograms
- Retrieval date: 2026-11-30 (CET)
- Import script: [`tools/import-zeldacentral.mjs`](tools/import-zeldacentral.mjs)
- Generated data: [`data/recipes.js`](data/recipes.js) and [`data/ingredients.js`](data/ingredients.js)

Zelda Central hosts and curates these community-wiki images. Source licensing and permission for the underlying game-associated imagery are unclear; treat use here as non-commercial fan use with attribution, not as legal clearance. Nintendo owns the underlying The Legend of Zelda: Tears of the Kingdom IP and associated game assets.

## Cross-checking

The recipe-book numbering and special categories were cross-checked against the accessible [Zelda Dungeon Food index](https://www.zeldadungeon.net/wiki/Tears_of_the_Kingdom_Food) and [Elixirs index](https://www.zeldadungeon.net/wiki/Tears_of_the_Kingdom_Elixirs). The requested [IGN cookbook guide](https://www.ign.com/wikis/the-legend-of-zelda-tears-of-the-kingdom/All_Recipes_and_Cookbook_Guide) was used as the target reference for the 228-entry count, but its page was not directly extractable in this environment.

If community-sourced images are added later, store a clearly labeled `image` URL or local asset reference and record the source, creator, license/permission, and retrieval date in this file. Prefer public-domain, Creative Commons, or explicitly permissioned work. Do not hotlink official Nintendo assets, invent official-looking URLs, scrape game files, or imply that community imagery is official.
