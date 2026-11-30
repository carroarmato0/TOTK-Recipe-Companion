function requirementLabel(requirement) {
  return requirement.label || (requirement.group ? `Any ${requirement.group.replaceAll('-', ' ')}` : requirement.id);
}

function availableFor(requirement, inventory, catalog) {
  if (requirement.group) {
    return catalog.filter(item => item.groups?.includes(requirement.group)).reduce((sum, item) => sum + (inventory[item.id] || 0), 0);
  }
  return inventory[requirement.id] || 0;
}

export function getRecipeMatch(recipe, inventory = {}, catalog = []) {
  const missing = recipe.ingredients.flatMap(item => {
    const quantity = Math.max(0, item.qty - availableFor(item, inventory, catalog));
    return quantity ? [{ ...(item.group ? { group: item.group, label: requirementLabel(item) } : { id: item.id }), quantity }] : [];
  });
  const maxCrafts = recipe.ingredients.length ? Math.min(...recipe.ingredients.map(item => Math.floor(availableFor(item, inventory, catalog) / item.qty))) : 0;
  return { ...recipe, makeable: missing.length === 0, missing, maxCrafts };
}

export function filterAndSortRecipes(recipes, inventory, options = {}) {
  const { category = 'All', effect = 'All', search = '', sort = 'name', makeableFirst = false, favoritesOnly = false, favorites = new Set() } = options;
  const needle = search.trim().toLowerCase();
  return recipes.map(recipe => getRecipeMatch(recipe, inventory, options.catalog || [])).filter(recipe =>
    (category === 'All' || recipe.category === category) &&
    (effect === 'All' || recipe.effect?.name === effect) &&
    (!favoritesOnly || favorites.has(recipe.id)) &&
    (!needle || `${recipe.name} ${recipe.category} ${recipe.effect?.name || ''}`.toLowerCase().includes(needle))
  ).sort((a,b) => {
    if (makeableFirst && a.makeable !== b.makeable) return a.makeable ? -1 : 1;
    if (sort === 'effect') return (a.effect?.name || 'No effect').localeCompare(b.effect?.name || 'No effect');
    if (sort === 'hearts') return (b.hearts || 0) - (a.hearts || 0);
    return a.name.localeCompare(b.name);
  });
}

export function validateCatalog(items) {
  const ids = new Set();
  for (const item of items) {
    if (!item?.id || !item?.name || ids.has(item.id)) return { valid: false, reason: 'Missing or duplicate id/name' };
    ids.add(item.id);
  }
  return { valid: true };
}

export function validateRecipes(recipes, catalog) {
  const ids = new Set();
  const ingredientIds = new Set(catalog.map(item => item.id));
  for (const recipe of recipes) {
    if (!recipe?.id || ids.has(recipe.id)) return { valid: false, reason: 'Missing or duplicate recipe id' };
    ids.add(recipe.id);
    if (!recipe.ingredients?.every(item => item.group || ingredientIds.has(item.id))) return { valid: false, reason: `Unresolved ingredient in ${recipe.id}` };
  }
  return { valid: true };
}

export function validateImageAssets(ingredients, recipes) {
  const isValidImage = value => !value || value.startsWith('data:image/') || (typeof value === 'string' && value.startsWith('https://'));
  const invalidIngredient = ingredients.find(item => !isValidImage(item.image));
  if (invalidIngredient) return { valid: false, reason: `Invalid image URL for ${invalidIngredient.id}` };
  const invalidRecipe = recipes.find(recipe => !isValidImage(recipe.resultImage));
  if (invalidRecipe) return { valid: false, reason: `Invalid result image URL for ${invalidRecipe.id}` };
  return { valid: true };
}
