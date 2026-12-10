import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getRecipeMatch, filterAndSortRecipes, validateCatalog, validateRecipes, validateImageAssets, resolveRecipeConsumption } from '../src/matcher.js';
import { formatRecipeShare, parseRecipeShare } from '../src/share.js';
import { normalizeThemePreference, nextThemePreference, resolveTheme, THEME_STORAGE_KEY } from '../src/theme.js';
import { ingredients } from '../data/ingredients.js';
import { recipes as catalogRecipes } from '../data/recipes.js';

const recipes = [{ id:'skewer', name:'Mushroom Skewer', category:'Food', ingredients:[{id:'hylian-shroom', qty:3}], effect:null }, { id:'spicy', name:'Spicy Mushroom Skewer', category:'Food', ingredients:[{id:'sunshroom',qty:2},{id:'spicy-pepper',qty:2}], effect:{name:'Cold Resistance',level:1} }];

test('reports makeable recipe and surplus ingredients', () => {
  const match = getRecipeMatch(recipes[0], {'hylian-shroom': 4});
  assert.equal(match.makeable, true); assert.deepEqual(match.missing, []); assert.equal(match.maxCrafts, 1);
});
test('reports missing quantities for near matches', () => {
  const match = getRecipeMatch(recipes[1], {'sunshroom': 2});
  assert.equal(match.makeable, false); assert.deepEqual(match.missing, [{ id:'spicy-pepper', quantity:2 }]);
});
test('filters by category/effect/search and prioritizes makeable', () => {
  const result = filterAndSortRecipes(recipes, {'hylian-shroom':3}, {category:'Food', effect:'Cold Resistance', search:'spicy', makeableFirst:true});
  assert.equal(result.length, 1); assert.equal(result[0].id, 'spicy');
});
test('filters recipes to undiscovered entries when requested', () => {
  const result = filterAndSortRecipes(recipes, {}, { discoveredOnly: true, discovered: new Set(['spicy']) });
  assert.deepEqual(result.map(recipe => recipe.id), ['skewer']);
});

test('validates catalog shape and unique ingredient ids', () => {
  assert.equal(validateCatalog([{id:'a',name:'A',category:'Food',ingredients:[]}]).valid, true);
  assert.equal(validateCatalog([{id:'a',name:'A'}, {id:'a',name:'B'}]).valid, false);
});

test('matches a group requirement using any catalog member', () => {
  const recipe = { id:'fruit', name:'Fruit Skewer', ingredients:[{group:'fruit', label:'Any fruit', qty:2}] };
  const catalog = [{id:'apple', name:'Apple', groups:['fruit']}, {id:'wildberry', name:'Wildberry', groups:['fruit']}];
  const match = getRecipeMatch(recipe, { apple:1, wildberry:1 }, catalog);
  assert.equal(match.makeable, true);
  assert.deepEqual(match.missing, []);
  assert.equal(match.maxCrafts, 1);
});

test('names missing groups clearly', () => {
  const recipe = { id:'monster', name:'Monster Elixir', ingredients:[{group:'monster-part', label:'Any monster part', qty:2}] };
  const catalog = [{id:'horn', name:'Bokoblin Horn', groups:['monster-part']}];
  assert.deepEqual(getRecipeMatch(recipe, {horn:1}, catalog).missing, [{group:'monster-part', label:'Any monster part', quantity:1}]);
});

test('filters favorites when requested', () => {
  const result = filterAndSortRecipes(recipes, {}, { favoritesOnly:true, favorites:new Set(['spicy']) });
  assert.deepEqual(result.map(recipe => recipe.id), ['spicy']);
});

test('formats and parses shareable recipe links', () => {
  assert.equal(formatRecipeShare('mushroom-skewer'), '#recipe=mushroom-skewer');
  assert.equal(parseRecipeShare('https://example.test/#recipe=mushroom-skewer'), 'mushroom-skewer');
  assert.equal(parseRecipeShare('https://example.test/'), null);
});

test('supports system, light, and dark theme preferences', () => {
  assert.equal(THEME_STORAGE_KEY, 'totk-theme');
  assert.equal(normalizeThemePreference('unknown'), 'system');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.equal(nextThemePreference('system'), 'light');
  assert.equal(nextThemePreference('light'), 'dark');
  assert.equal(nextThemePreference('dark'), 'system');
});

test('validates shipped catalog references and recipe ids', () => {
  assert.equal(validateCatalog(ingredients).valid, true);
  assert.equal(validateRecipes(catalogRecipes, ingredients).valid, true);
});

test('includes elemental fruit inventory items', () => {
  const names = new Set(ingredients.map(item => item.name));
  ['Ice Fruit', 'Fire Fruit', 'Shock Fruit', 'Dazzlefruit', 'Splash Fruit'].forEach(name => assert.equal(names.has(name), true, `${name} is missing`));
});

test('includes the complete cooking-material additions from the materials index', () => {
  const names = new Set(ingredients.map(item => item.name));
  ['Hyrule Herb', 'Silent Princess', 'Cool Safflina', 'Warm Safflina', 'Blue Nightshade', 'Electric Safflina', 'Swift Violet', 'Sundelion', 'Hyrule Bass', 'Staminoka Bass', 'Chillfin Trout', 'Sizzlefin Trout', 'Voltfin Trout', 'Stealthfin Trout', 'Mighty Carp', 'Armored Carp', 'Sanke Carp', 'Mighty Porgy', 'Armored Porgy', 'Razorclaw Crab', 'Ironshell Crab', 'Star Fragment'].forEach(name => assert.equal(names.has(name), true, `${name} is missing`));
});

test('includes common monster parts for elixir recipes', () => {
  const names = new Set(ingredients.map(item => item.name));
  ['Bokoblin Horn', 'Bokoblin Fang', 'Bokoblin Guts', 'Moblin Horn', 'Moblin Fang', 'Moblin Guts', 'Lizalfos Horn', 'Lizalfos Tail', 'Keese Eyeball', 'Chuchu Jelly', 'Horriblin Horn', 'Gibdo Bone'].forEach(name => assert.equal(names.has(name), true, `${name} is missing`));
  assert.equal(ingredients.filter(item => item.groups?.includes('monster-part')).length >= 40, true);
});

test('ships a pictogram or image for every ingredient', () => {
  assert.equal(ingredients.every(item => item.image || (item.emoji && item.emoji !== '✦')), true);
});

test('ships the complete 228-entry recipe book in recipe-number order', () => {
  assert.equal(catalogRecipes.length, 228);
  assert.deepEqual(catalogRecipes.map(recipe => recipe.number), Array.from({ length: 228 }, (_, index) => index + 1));
});

test('validates HTTPS asset URLs and claimed recipe result images', () => {
  const validation = validateImageAssets(ingredients, catalogRecipes);
  assert.equal(validation.valid, true, validation.reason);
});

test('rejects duplicate recipe ids and unresolved ingredients', () => {
  const catalog = [{id:'apple', name:'Apple'}];
  assert.equal(validateRecipes([{id:'a', ingredients:[{id:'missing', qty:1}]}], catalog).valid, false);
  assert.equal(validateRecipes([{id:'a', ingredients:[]}, {id:'a', ingredients:[]}], catalog).valid, false);
});

test('uses touch-friendly mobile controls and single-column phone flow', () => {
  const styles = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(styles, /@media\(max-width:760px\).*?\.ingredient-list\{max-height:none;overflow:visible/s);
  assert.match(styles, /@media\(max-width:760px\).*?\.recipe-grid\{grid-template-columns:1fr/s);
  assert.match(styles, /\.qty-control button\{width:36px;height:36px(?:;|\})/);
  assert.match(styles, /\.qty-control \.qty\{width:52px;min-width:52px;height:36px/);
});

test('keeps recipe details usable on small screens', () => {
  const styles = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(styles, /@media\(max-width:760px\).*?\.recipe-dialog\{width:100%;max-width:none;max-height:92vh/s);
});

test('resolves grouped consumption conservatively and honors an explicit choice', () => {
  const catalog = [
    { id: 'plain', name: 'Plain Mushroom', groups: ['mushroom'] },
    { id: 'rare', name: 'Rare Mushroom', groups: ['mushroom'] }
  ];
  const recipe = { id: 'skewer', ingredients: [{ group: 'mushroom', label: 'Any mushroom', qty: 1 }] };
  const inventory = { plain: 4, rare: 1 };
  assert.deepEqual(resolveRecipeConsumption(recipe, inventory, catalog).selections, [{ id: 'plain', quantity: 1 }]);
  assert.deepEqual(resolveRecipeConsumption(recipe, inventory, catalog, [], { mushroom: 'plain' }).selections, [{ id: 'plain', quantity: 1 }]);
});

test('prefers a grouped ingredient that preserves more future recipes', () => {
  const catalog = [
    { id: 'plain', name: 'Plain Mushroom', groups: ['mushroom'] },
    { id: 'special', name: 'Special Mushroom', groups: ['mushroom'] }
  ];
  const recipe = { id: 'skewer', ingredients: [{ group: 'mushroom', label: 'Any mushroom', qty: 1 }] };
  const future = [{ id: 'special-recipe', ingredients: [{ id: 'special', qty: 1 }] }];
  assert.deepEqual(resolveRecipeConsumption(recipe, { plain: 1, special: 1 }, catalog, future).selections, [{ id: 'plain', quantity: 1 }]);
});
test('offers a non-destructive cook confirmation flow', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /data-cook-confirm/);
  assert.match(app, /data-cook-choice/);
  assert.match(app, /saveInventory\(\);[\s\S]*render\(\);/);
});

test('marks a recipe discovered after a confirmed cook', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /discovered\.add\(recipe\.id\)/);
  assert.match(app, /saveDiscovered\(\)/);
});

test('persists discovered recipes and exposes an undiscovered filter', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(app, /totk-discovered/);
  assert.match(app, /toggleDiscovered/);
  assert.match(app, /discoveredOnly/);
  assert.match(html, /id="discovered-only"/);
});

test('clears zero quantity inputs when focused for direct entry', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /onfocusin = event => .*value === '0'.*value = ''/);
  assert.match(app, /onfocusout = event => .*value === ''.*value = '0'/);
});

test('uses the 4K viewport instead of reverting to the desktop content cap', () => {
  const styles = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(styles, /@media\(min-width:1600px\).*?width:min\(calc\(100% - 96px\),3400px\)/s);
  assert.match(styles, /@media\(min-width:1600px\).*?max-width:3400px/s);
});
