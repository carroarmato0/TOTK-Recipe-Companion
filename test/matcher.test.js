import test from 'node:test';
import assert from 'node:assert/strict';
import { getRecipeMatch, filterAndSortRecipes, validateCatalog } from '../src/matcher.js';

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
test('validates catalog shape and unique ingredient ids', () => {
  assert.equal(validateCatalog([{id:'a',name:'A',category:'Food',ingredients:[]}]).valid, true);
  assert.equal(validateCatalog([{id:'a',name:'A'}, {id:'a',name:'B'}]).valid, false);
});
