import { ingredients } from './data/ingredients.js';
import { recipes } from './data/recipes.js';
import { filterAndSortRecipes, resolveRecipeConsumption, validateRecipes } from './src/matcher.js';
import { formatRecipeShare, parseRecipeShare } from './src/share.js';
import { normalizeThemePreference, nextThemePreference, resolveTheme, THEME_STORAGE_KEY } from './src/theme.js';

const $ = selector => document.querySelector(selector);
const readStore = key => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
const inventory = readStore('totk-inventory');
const favorites = new Set(JSON.parse(localStorage.getItem('totk-favorites') || '[]'));
const discovered = new Set(JSON.parse(localStorage.getItem('totk-discovered') || '[]'));
const ingredientById = Object.fromEntries(ingredients.map(item => [item.id, item]));
const state = { category:'All', effect:'All', search:'', sort:'name', makeableFirst:true, favoritesOnly:false, discoveredOnly:false, ingredientSearch:'', ingredientCategory:'All' };
let themePreference = normalizeThemePreference(localStorage.getItem(THEME_STORAGE_KEY));
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeLabel = preference => preference === 'system' ? 'System theme' : `${preference[0].toUpperCase()}${preference.slice(1)} theme`;
function applyTheme() {
  const resolved = resolveTheme(themePreference, systemTheme.matches);
  document.documentElement.dataset.theme = resolved;
  $('#theme-label').textContent = themeLabel(themePreference);
  $('#theme-toggle').setAttribute('aria-label', `Color theme: ${themeLabel(themePreference)}. Activate to change.`);
  $('#theme-toggle').title = `Color theme: ${themeLabel(themePreference)}`;
}
const escapeHtml = value => String(value).replace(/[&<>'"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]));
const saveInventory = () => localStorage.setItem('totk-inventory', JSON.stringify(inventory));
const saveFavorites = () => localStorage.setItem('totk-favorites', JSON.stringify([...favorites]));
const saveDiscovered = () => localStorage.setItem('totk-discovered', JSON.stringify([...discovered]));
const imageFor = item => typeof item === 'string' ? item : item?.image || `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" rx="16" fill="#d9eeea"/><text x="60" y="62" text-anchor="middle" font-size="48">${item?.emoji || '✦'}</text></svg>`)}`;
const requirementName = requirement => requirement.group ? requirement.label : ingredientById[requirement.id]?.name || requirement.id;
const requirementLine = requirement => `${requirement.qty} × ${requirementName(requirement)}`;
const groupChoices = recipe => [...new Set(recipe.ingredients.filter(item => item.group).map(item => item.group))];
const groupCandidates = group => ingredients.filter(item => item.groups?.includes(group) && (inventory[item.id] || 0) > 0);
function renderCookConfirmation(recipe, choices = {}) {
  const consumption = resolveRecipeConsumption(recipe, inventory, ingredients, recipes, choices);
  if (!consumption.valid) return openRecipe(recipe.id);
  const selected = Object.fromEntries(consumption.selections.map(item => [item.id, item.quantity]));
  const selectors = groupChoices(recipe).map(group => {
    const candidates = groupCandidates(group);
    const proposed = candidates.find(item => selected[item.id])?.id || candidates[0]?.id;
    return `<label class="cook-choice">${escapeHtml(recipe.ingredients.find(item => item.group === group)?.label || `Any ${group}`)}<select data-cook-choice="${escapeHtml(group)}">${candidates.map(item => `<option value="${escapeHtml(item.id)}" ${item.id === (choices[group] || proposed) ? 'selected' : ''}>${escapeHtml(item.name)} (${inventory[item.id]})</option>`).join('')}</select></label>`;
  }).join('');
  const used = consumption.selections.map(item => `${item.quantity} × ${ingredientById[item.id]?.name || item.id}`).join(' · ');
  $('#dialog-content').innerHTML = `<div class="dialog-inner cook-confirmation"><p class="eyebrow">COOK ONCE</p><h2>${escapeHtml(recipe.name)}</h2><p>Confirm the exact ingredients to consume. Grouped ingredients can be changed before cooking.</p>${selectors}<p class="cook-uses"><strong>This will use:</strong> ${escapeHtml(used)}</p><div class="cook-actions"><button class="share-button" type="button" data-cook-cancel="${recipe.id}">Cancel</button><button class="cook-button" type="button" data-cook-confirm="${recipe.id}">Cook once</button></div></div>`;
}


function fillOptions() {
  [...new Set(ingredients.map(item => item.category))].sort().forEach(category => $('#ingredient-category').insertAdjacentHTML('beforeend', `<option>${escapeHtml(category)}</option>`));
  [...new Set(recipes.map(recipe => recipe.effect?.name).filter(Boolean))].sort().forEach(effect => $('#effect-filter').insertAdjacentHTML('beforeend', `<option>${escapeHtml(effect)}</option>`));
}
function renderIngredients() {
  const list = ingredients.filter(item => (state.ingredientCategory === 'All' || item.category === state.ingredientCategory) && item.name.toLowerCase().includes(state.ingredientSearch.toLowerCase()));
  $('#ingredient-list').innerHTML = list.map(item => {
    const quantity = inventory[item.id] || 0;
    return `<div class="ingredient ${quantity ? 'selected' : ''}" data-id="${item.id}" role="group" aria-label="${escapeHtml(item.name)}, quantity ${quantity}"><img class="ingredient-image" src="${imageFor(item)}" alt="" loading="lazy" onerror="this.src='${imageFor()}'"><span class="ingredient-name">${escapeHtml(item.name)}</span><span class="qty-control"><button type="button" data-action="minus" aria-label="Remove one ${escapeHtml(item.name)}">−</button><input class="qty" type="number" min="0" max="999" step="1" inputmode="numeric" value="${quantity}" aria-label="Quantity of ${escapeHtml(item.name)}"><button type="button" data-action="plus" aria-label="Add one ${escapeHtml(item.name)}">+</button></span></div>`;
  }).join('') || '<p class="status">No ingredients found.</p>';
  const total = Object.values(inventory).reduce((sum, quantity) => sum + quantity, 0);
  $('#inventory-status').textContent = `${total} ingredient${total === 1 ? '' : 's'} in your pack`;
}
function getResults() { return filterAndSortRecipes(recipes, inventory, { ...state, favorites, discovered, catalog: ingredients }); }
function renderRecipes() {
  const results = getResults();
  $('#recipe-count').textContent = `${results.length} of ${recipes.length}`;
  $('#results-summary').textContent = results.length ? `${results.filter(recipe => recipe.makeable).length} ready to cook · ${results.filter(recipe => !recipe.makeable).length} to discover` : 'No recipes match these filters.';
  $('#recipe-grid').innerHTML = results.map(recipe => `<article class="recipe-card ${recipe.makeable ? 'makeable' : ''} ${discovered.has(recipe.id) ? 'discovered' : ''}" data-recipe="${recipe.id}"><div class="card-top"><span class="badge ${recipe.category === 'Elixir' ? 'elixir' : ''}">${escapeHtml(recipe.category)}</span><button class="favorite-button" type="button" data-favorite="${recipe.id}" aria-label="${favorites.has(recipe.id) ? 'Remove' : 'Save'} ${escapeHtml(recipe.name)} ${favorites.has(recipe.id) ? 'from' : 'to'} favorites" aria-pressed="${favorites.has(recipe.id)}">${favorites.has(recipe.id) ? '★' : '☆'}</button>${discovered.has(recipe.id) ? '<span class="badge discovered-badge">Discovered</span>' : ''}${recipe.makeable ? '<span class="badge">Ready</span>' : ''}</div><button class="recipe-card-main" type="button" data-open-recipe="${recipe.id}"><img class="recipe-image" src="${imageFor(recipe.resultImage || ingredientById[recipe.ingredients.find(item => item.id)?.id])}" alt="" loading="lazy" onerror="this.src='${imageFor()}'"><h3>${escapeHtml(recipe.name)}</h3><p class="ingredients-line">${recipe.ingredients.map(requirementLine).map(escapeHtml).join(' · ')}</p><div class="card-foot"><span>${recipe.hearts ? `♡ ${recipe.hearts} hearts` : recipe.effect ? `✦ ${escapeHtml(recipe.effect.name)}` : 'Simple restore'}</span><span class="${recipe.makeable ? '' : 'missing'}">${recipe.makeable ? 'Make now' : `Missing ${recipe.missing.map(missing => `${missing.quantity} × ${missing.label || ingredientById[missing.id]?.name || missing.id}`).join(', ')}`}</span></div></button></article>`).join('');
}
function render() { renderIngredients(); renderRecipes(); }
function toggleFavorite(id) { favorites.has(id) ? favorites.delete(id) : favorites.add(id); saveFavorites(); renderRecipes(); }
function toggleDiscovered(id) { discovered.has(id) ? discovered.delete(id) : discovered.add(id); saveDiscovered(); renderRecipes(); }
async function shareRecipe(id, name) {
  const url = `${location.href.split('#')[0]}${formatRecipeShare(id)}`;
  try { if (navigator.share) await navigator.share({ title: `${name} · Hyrule Field Notes`, url }); else throw new Error('share unavailable'); }
  catch (error) { if (error.name === 'AbortError') return; await navigator.clipboard?.writeText(url); $('#share-status').textContent = 'Link copied to clipboard.'; }
}
function openRecipe(id) {
  const recipe = recipes.find(item => item.id === id); if (!recipe) return;
  const match = filterAndSortRecipes([recipe], inventory, { catalog: ingredients })[0];
  $('#dialog-content').innerHTML = `<div class="dialog-inner"><p class="eyebrow">${escapeHtml(recipe.category.toUpperCase())} · RECIPE ${String(recipe.number).padStart(3, '0')}</p><div class="dialog-title"><img class="detail-image" src="${imageFor(recipe.resultImage || ingredientById[recipe.ingredients.find(item => item.id)?.id])}" alt="" onerror="this.src='${imageFor()}'"><div><h2>${escapeHtml(recipe.name)}</h2><button class="favorite-button" type="button" data-dialog-favorite="${recipe.id}" aria-label="${favorites.has(recipe.id) ? 'Remove' : 'Save'} ${escapeHtml(recipe.name)} ${favorites.has(recipe.id) ? 'from' : 'to'} favorites" aria-pressed="${favorites.has(recipe.id)}">${favorites.has(recipe.id) ? '★ Saved' : '☆ Save'}</button><button class="share-button" type="button" data-share="${recipe.id}">Share recipe</button><button class="discovered-button" type="button" data-dialog-discovered="${recipe.id}" aria-pressed="${discovered.has(recipe.id)}">${discovered.has(recipe.id) ? '✓ Discovered' : 'Mark discovered'}</button>${match?.makeable ? `<button class="cook-button" type="button" data-cook="${recipe.id}">Cook once</button>` : ''}<p id="share-status" class="status" aria-live="polite"></p></div></div><p class="ingredients-line">${recipe.ingredients.map(requirementLine).map(escapeHtml).join(' · ')}</p><div class="detail-grid"><div class="detail"><strong>${recipe.hearts || '—'}</strong><small>hearts restored</small></div><div class="detail"><strong>${recipe.stamina || '—'}</strong><small>stamina</small></div><div class="detail"><strong>${recipe.tempHearts || '—'}</strong><small>temporary hearts</small></div><div class="detail"><strong>${recipe.tempStamina || '—'}</strong><small>temporary stamina</small></div><div class="detail"><strong>${recipe.sellPrice || '—'}</strong><small>sell price</small></div></div>${recipe.effect ? `<h3>✦ ${escapeHtml(recipe.effect.name)}</h3><p>${recipe.effect.level ? `Level ${recipe.effect.level}` : 'Special effect'}</p>` : ''}<h3>Ingredients</h3><ul class="detail-list">${recipe.ingredients.map(item => `<li>${escapeHtml(requirementLine(item))} ${match && match.makeable ? '✓' : `<span class="missing">(${(match?.missing.find(missing => (item.group ? missing.group === item.group : missing.id === item.id))?.quantity || 0)} missing)</span>`}</li>`).join('')}</ul><p class="notes">${escapeHtml(recipe.notes || 'Experiment with ingredient groups to discover variations.')}</p></div>`;
  $('#recipe-dialog').showModal();
  history.replaceState(null, '', `${location.pathname}${location.search}${formatRecipeShare(id)}`);
}
$('#theme-toggle').onclick = () => { themePreference = nextThemePreference(themePreference); localStorage.setItem(THEME_STORAGE_KEY, themePreference); applyTheme(); };
const updateSystemTheme = () => { if (themePreference === 'system') applyTheme(); };
if (systemTheme.addEventListener) systemTheme.addEventListener('change', updateSystemTheme);
else systemTheme.addListener(updateSystemTheme);
$('#clear-inventory').onclick = () => { Object.keys(inventory).forEach(key => delete inventory[key]); saveInventory(); render(); };
$('#ingredient-search').oninput = event => { state.ingredientSearch = event.target.value; renderIngredients(); };
$('#ingredient-category').onchange = event => { state.ingredientCategory = event.target.value; renderIngredients(); };
$('#recipe-search').oninput = event => { state.search = event.target.value; renderRecipes(); };
$('#recipe-category').onchange = event => { state.category = event.target.value; renderRecipes(); };
$('#effect-filter').onchange = event => { state.effect = event.target.value; renderRecipes(); };
$('#sort-recipes').onchange = event => { state.sort = event.target.value; renderRecipes(); };
$('#makeable-first').onchange = event => { state.makeableFirst = event.target.checked; renderRecipes(); };
$('#favorites-only').onchange = event => { state.favoritesOnly = event.target.checked; renderRecipes(); };
$('#discovered-only').onchange = event => { state.discoveredOnly = event.target.checked; renderRecipes(); };
$('#close-dialog').onclick = () => { $('#recipe-dialog').close(); history.replaceState(null, '', location.pathname + location.search); };
$('#recipe-dialog').onclick = event => { if (event.target === event.currentTarget) $('#close-dialog').click(); };
$('#ingredient-list').onclick = event => { if (event.target.matches('input[type="number"]')) return; const row = event.target.closest('.ingredient'); if (!row) return; const id = row.dataset.id; const delta = event.target.closest('[data-action]')?.dataset.action === 'minus' ? -1 : 1; inventory[id] = Math.max(0, (inventory[id] || 0) + delta); if (!inventory[id]) delete inventory[id]; saveInventory(); render(); };
$('#ingredient-list').onfocusin = event => { if (event.target.matches('input[type="number"]') && event.target.value === '0') event.target.value = ''; };
$('#ingredient-list').onfocusout = event => { if (event.target.matches('input[type="number"]') && event.target.value === '') event.target.value = '0'; };
$('#ingredient-list').onchange = event => { if (!event.target.matches('input[type="number"]')) return; const row = event.target.closest('.ingredient'); const value = Math.min(999, Math.max(0, Number.parseInt(event.target.value, 10) || 0)); if (value) inventory[row.dataset.id] = value; else delete inventory[row.dataset.id]; saveInventory(); render(); };
$('#recipe-grid').onclick = event => { const favorite = event.target.closest('[data-favorite]'); if (favorite) { toggleFavorite(favorite.dataset.favorite); return; } const opener = event.target.closest('[data-open-recipe]'); if (opener) openRecipe(opener.dataset.openRecipe); };
$('#dialog-content').onclick = event => { const discoveredButton = event.target.closest('[data-dialog-discovered]'); if (discoveredButton) { toggleDiscovered(discoveredButton.dataset.dialogDiscovered); openRecipe(discoveredButton.dataset.dialogDiscovered); return; } const favorite = event.target.closest('[data-dialog-favorite]'); if (favorite) { toggleFavorite(favorite.dataset.dialogFavorite); openRecipe(favorite.dataset.dialogFavorite); return; } const share = event.target.closest('[data-share]'); if (share) { shareRecipe(share.dataset.share, recipes.find(recipe => recipe.id === share.dataset.share).name); return; } const cook = event.target.closest('[data-cook]'); if (cook) { renderCookConfirmation(recipes.find(recipe => recipe.id === cook.dataset.cook)); return; } const cancel = event.target.closest('[data-cook-cancel]'); if (cancel) { openRecipe(cancel.dataset.cookCancel); return; } const confirm = event.target.closest('[data-cook-confirm]'); if (confirm) { const recipe = recipes.find(item => item.id === confirm.dataset.cookConfirm); const choices = Object.fromEntries([...$('#dialog-content').querySelectorAll('[data-cook-choice]')].map(select => [select.dataset.cookChoice, select.value])); const consumption = resolveRecipeConsumption(recipe, inventory, ingredients, recipes, choices); if (!consumption.valid) return openRecipe(recipe.id); Object.keys(inventory).forEach(key => delete inventory[key]); Object.assign(inventory, consumption.inventory); if (!discovered.has(recipe.id)) { discovered.add(recipe.id); saveDiscovered(); } saveInventory(); $('#recipe-dialog').close(); render(); } };
$('#dialog-content').onchange = event => { if (!event.target.matches('[data-cook-choice]')) return; const recipeId = $('#dialog-content [data-cook-confirm]')?.dataset.cookConfirm; const recipe = recipes.find(item => item.id === recipeId); const choices = Object.fromEntries([...$('#dialog-content').querySelectorAll('[data-cook-choice]')].map(select => [select.dataset.cookChoice, select.value])); renderCookConfirmation(recipe, choices); };
window.addEventListener('hashchange', () => { const id = parseRecipeShare(location.href); if (id) openRecipe(id); });
fillOptions();
applyTheme();
const catalogValidation = validateRecipes(recipes, ingredients); if (!catalogValidation.valid) console.error(catalogValidation.reason);
render();
const initialRecipe = parseRecipeShare(location.href); if (initialRecipe) openRecipe(initialRecipe);
