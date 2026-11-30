export function getRecipeMatch(recipe, inventory = {}) {
  const missing = recipe.ingredients.filter(item => (inventory[item.id] || 0) < item.qty).map(item => ({ id: item.id, quantity: item.qty - (inventory[item.id] || 0) }));
  const maxCrafts = recipe.ingredients.length ? Math.min(...recipe.ingredients.map(item => Math.floor((inventory[item.id] || 0) / item.qty))) : 0;
  return { ...recipe, makeable: missing.length === 0, missing, maxCrafts };
}

export function filterAndSortRecipes(recipes, inventory, options = {}) {
  const { category = 'All', effect = 'All', search = '', sort = 'name', makeableFirst = false } = options;
  const needle = search.trim().toLowerCase();
  return recipes.map(recipe => getRecipeMatch(recipe, inventory)).filter(recipe =>
    (category === 'All' || recipe.category === category) &&
    (effect === 'All' || recipe.effect?.name === effect) &&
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
