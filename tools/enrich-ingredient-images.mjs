import { writeFile } from 'node:fs/promises';
import { ingredients } from '../data/ingredients.js';

const imageCandidates = html => [...html.matchAll(/(?:https?:)?\/\/cdn\.wikimg\.net[^"' ]+/g)]
  .map(match => match[0].replaceAll('&amp;', '&'))
  .filter(url => /TotK_[^/]+\.(?:png|webp)/i.test(url) && !/\/thumb\//i.test(url))
  .map(url => url.startsWith('//') ? `https:${url}` : url);
const pageSlug = name => name.replaceAll(' ', '_').replaceAll('-', '_');
const updated = [];
for (const item of ingredients) {
  const url = `https://zeldawiki.wiki/wiki/${encodeURIComponent(pageSlug(item.name))}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'TOTK-Recipe-Companion/1.0' } });
  const html = response.ok ? await response.text() : '';
  const candidates = imageCandidates(html);
  const image = candidates.find(value => /_Icon\.png$/i.test(value))
    || candidates.find(value => /_Model\.png$/i.test(value))
    || candidates.find(value => /Hyrule_Compendium/i.test(value));
  updated.push(image ? { ...item, image } : { ...item, emoji: item.category.includes('Fish') ? '🐟' : item.category.includes('Fruit') ? '🍎' : item.category.includes('Mushroom') ? '🍄' : item.category.includes('Plant') ? '🌿' : item.category.includes('Nut') ? '🌰' : item.category.includes('Critter') ? '🐞' : item.category.includes('Meat') ? '🥩' : '✦' });
  console.log(`${item.name}: ${image || 'fallback pictogram'}`);
}
const js = value => JSON.stringify(value, null, 2).replace(/"([a-zA-Z_$][\w$]*)":/g, '$1:');
await writeFile('data/ingredients.js', `export const ingredients = ${js(updated)};\n`);
console.log(`Updated ${updated.filter(item => item.image).length}/${updated.length} ingredient images.`);
