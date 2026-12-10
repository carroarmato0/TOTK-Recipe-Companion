import { writeFile } from 'node:fs/promises';

const source = 'https://zeldacentral.com/games/tears-of-the-kingdom/recipes/';
const html = await fetch(source, { headers: { 'User-Agent': 'TOTK-Recipe-Companion/1.0' } }).then(response => {
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  return response.text();
});

const tables = [...html.matchAll(/<table.*?<\/table>/gis)].map(match => match[0]);
const rows = tables.slice(2).flatMap(table => [...table.matchAll(/<tr.*?<\/tr>/gis)].slice(1).map(match => match[0]));
const clean = value => value.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/&#8211;/g, '–').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();
const cells = row => [...row.matchAll(/<t[dh].*?<\/t[dh]>/gis)].map(match => match[0]);
const image = row => row.match(/<img[^>]+src=["']([^"']+)/i)?.[1] || null;
const slug = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const groupFor = value => {
  const normalized = value.toLowerCase();
  if (/^mushroom$|shroom/.test(normalized)) return 'mushroom';
  if (/^meat$|^raw meat|^raw bird|^raw whole bird|^tier [123] meat/.test(normalized)) return normalized.startsWith('tier ') ? normalized.replaceAll(' ', '-') : 'meat';
  if (/^fish$|bass|trout|carp|porgy|salmon|arowana|cave fish/.test(normalized)) return 'fish';
  if (/^seafood$|crab|snail/.test(normalized)) return 'seafood';
  if (/^fruit$|apple|berry|banana|melon|voltfruit|palm fruit/.test(normalized)) return 'fruit';
  if (/^plant$|pepper|thistle|carrot|radish|pumpkin|tomato|stambulb/.test(normalized)) return 'plant';
  if (/^nut$|acorn|tree nut/.test(normalized)) return 'nut';
  if (/^enemy$|monster|beetle|butterfly|darner|frog|lizard|firefly|cricket|fairy/.test(normalized)) return 'monster-part';
  if (/^ore$|salt/.test(normalized)) return 'ore';
  return null;
};
const groupLabel = value => value.replaceAll('-', ' ').replace(/\b\w/g, character => character.toUpperCase());
const specialGroups = new Map();
const exactNames = new Set();
const parseTerm = raw => {
  const term = raw.trim();
  const alternatives = term.split(/\s+\/\s+|\s+or\s+/i).map(value => value.trim());
  if (alternatives.length > 1) {
    const group = `choice-${slug(alternatives.join('-'))}`;
    specialGroups.set(group, alternatives);
    alternatives.forEach(value => exactNames.add(value));
    return { group, label: alternatives.join(' or '), qty: 1 };
  }
  const generic = groupFor(term);
  if (generic && ['mushroom', 'meat', 'fish', 'seafood', 'fruit', 'plant', 'nut', 'enemy', 'ore'].includes(term.toLowerCase())) {
    return { group: generic, label: `Any ${groupLabel(generic)}`, qty: 1 };
  }
  exactNames.add(term);
  return { id: slug(term), qty: 1 };
};
const parseIngredients = value => {
  const requirements = [];
  for (const term of value.split(' + ')) {
    const requirement = parseTerm(term);
    const existing = requirements.find(item => item.id === requirement.id && item.group === requirement.group);
    if (existing) existing.qty += 1;
    else requirements.push(requirement);
  }
  return requirements;
};
const parsed = rows.map(row => {
  const values = cells(row);
  const text = values.map(clean);
  const number = Number(text[2]);
  const effectText = text[4] === '—' ? null : text[4];
  const effectMatch = effectText?.match(/^(.*?)(?: \(Lv (\d+)\))?$/);
  return {
    number,
    id: `recipe-${String(number).padStart(3, '0')}-${slug(text[1])}`,
    name: text[1],
    category: number >= 215 ? 'Elixir' : 'Food',
    resultImage: image(row),
    ingredients: parseIngredients(text[3]),
    hearts: text[5] === '—' ? 0 : Number(text[5]),
    sellPrice: text[6] === '—' ? null : Number(text[6]),
    effect: effectMatch ? { name: effectMatch[1], ...(effectMatch[2] ? { level: Number(effectMatch[2]) } : {}) } : null,
    notes: `Recipe book entry ${String(number).padStart(3, '0')}. Source: Zelda Central recipe table.`
  };
}).sort((a, b) => a.number - b.number);
if (parsed.length !== 228 || parsed.some((recipe, index) => recipe.number !== index + 1)) throw new Error(`Expected recipe numbers 1-228, got ${parsed.length}`);

const allExact = [...exactNames].sort((a, b) => a.localeCompare(b));
const ingredients = allExact.map(name => {
  const groups = new Set();
  const broad = groupFor(name);
  if (broad) groups.add(broad);
  if (/^raw meat$/i.test(name)) groups.add('tier-1-meat');
  if (/^raw prime meat$/i.test(name)) groups.add('tier-2-meat');
  if (/^raw gourmet meat$/i.test(name)) groups.add('tier-3-meat');
  for (const [group, alternatives] of specialGroups) if (alternatives.includes(name)) groups.add(group);
  const category = broad === 'monster-part' ? 'Critters & Monster Parts' : broad ? groupLabel(broad) : 'Ingredients';
  return { id: slug(name), name, category, emoji: '✦', ...(groups.size ? { groups: [...groups] } : {}) };
});
const supplementalIngredients = [
  { id: 'ice-fruit', name: 'Ice Fruit', category: 'Fruit', emoji: '❄️', groups: ['fruit'], image: 'https://cdn.wikimg.net/en/zeldawiki/images/d/da/TotK_Ice_Fruit_Icon.png' },
  { id: 'fire-fruit', name: 'Fire Fruit', category: 'Fruit', emoji: '🔥', groups: ['fruit'], image: 'https://cdn.wikimg.net/en/zeldawiki/images/2/2d/TotK_Fire_Fruit_Icon.png' },
  { id: 'shock-fruit', name: 'Shock Fruit', category: 'Fruit', emoji: '⚡', groups: ['fruit'], image: 'https://cdn.wikimg.net/en/zeldawiki/images/5/59/TotK_Shock_Fruit_Icon.png' },
  { id: 'dazzlefruit', name: 'Dazzlefruit', category: 'Fruit', emoji: '✨', groups: ['fruit'], image: 'https://cdn.wikimg.net/en/zeldawiki/images/a/af/TotK_Dazzlefruit_Icon.png' },
  { id: 'splash-fruit', name: 'Splash Fruit', category: 'Fruit', emoji: '💧', groups: ['fruit'], image: 'https://cdn.wikimg.net/en/zeldawiki/images/6/61/TotK_Splash_Fruit_Icon.png' },
  { id: 'sundelion', name: 'Sundelion', category: 'Plant', emoji: '☀️', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/sundelion.webp' },
  { id: 'hyrule-herb', name: 'Hyrule Herb', category: 'Plant', emoji: '🌿', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/hyrule-herb.webp' },
  { id: 'silent-princess', name: 'Silent Princess', category: 'Plant', emoji: '🌼', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/silent-princess.webp' },
  { id: 'cool-safflina', name: 'Cool Safflina', category: 'Plant', emoji: '❄️', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/cool-safflina.webp' },
  { id: 'warm-safflina', name: 'Warm Safflina', category: 'Plant', emoji: '🔥', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/warm-safflina.webp' },
  { id: 'blue-nightshade', name: 'Blue Nightshade', category: 'Plant', emoji: '🌙', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/blue-nightshade.webp' },
  { id: 'electric-safflina', name: 'Electric Safflina', category: 'Plant', emoji: '⚡', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/electric-safflina.webp' },
  { id: 'swift-violet', name: 'Swift Violet', category: 'Plant', emoji: '💜', groups: ['plant'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/swift-violet.webp' },
  { id: 'hyrule-bass', name: 'Hyrule Bass', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/hyrule-bass.webp' },
  { id: 'staminoka-bass', name: 'Staminoka Bass', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/staminoka-bass.webp' },
  { id: 'chillfin-trout', name: 'Chillfin Trout', category: 'Fish', emoji: '❄️', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/chillfin-trout.webp' },
  { id: 'sizzlefin-trout', name: 'Sizzlefin Trout', category: 'Fish', emoji: '🔥', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/sizzlefin-trout.webp' },
  { id: 'voltfin-trout', name: 'Voltfin Trout', category: 'Fish', emoji: '⚡', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/voltfin-trout.webp' },
  { id: 'stealthfin-trout', name: 'Stealthfin Trout', category: 'Fish', emoji: '🌙', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/stealthfin-trout.webp' },
  { id: 'mighty-carp', name: 'Mighty Carp', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/mighty-carp.webp' },
  { id: 'armored-carp', name: 'Armored Carp', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/armored-carp.webp' },
  { id: 'sanke-carp', name: 'Sanke Carp', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/sanke-carp.webp' },
  { id: 'mighty-porgy', name: 'Mighty Porgy', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/mighty-porgy.webp' },
  { id: 'armored-porgy', name: 'Armored Porgy', category: 'Fish', emoji: '🐟', groups: ['fish'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/armored-porgy.webp' },
  { id: 'razorclaw-crab', name: 'Razorclaw Crab', category: 'Seafood', emoji: '🦀', groups: ['seafood'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/razorclaw-crab.webp' },
  { id: 'ironshell-crab', name: 'Ironshell Crab', category: 'Seafood', emoji: '🦀', groups: ['seafood'], image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/ironshell-crab.webp' },
  { id: 'star-fragment', name: 'Star Fragment', category: 'Ingredients', emoji: '⭐', image: 'https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/star-fragment.webp' }
];
const monsterPartNames = ['Bokoblin Horn', 'Blue Bokoblin Horn', 'Black Bokoblin Horn', 'Silver Bokoblin Horn', 'Boss Bokoblin Horn', 'Bokoblin Fang', 'Bokoblin Guts', 'Moblin Horn', 'Blue Moblin Horn', 'Black Moblin Horn', 'Silver Moblin Horn', 'Moblin Fang', 'Moblin Guts', 'Lizalfos Horn', 'Blue Lizalfos Horn', 'Fire-Breath Lizalfos Horn', 'Ice-Breath Lizalfos Horn', 'Electric Lizalfos Horn', 'Lizalfos Talon', 'Lizalfos Tail', 'Keese Eyeball', 'Fire Keese Eyeball', 'Ice Keese Eyeball', 'Electric Keese Eyeball', 'Keese Wing', 'Chuchu Jelly', 'Red Chuchu Jelly', 'White Chuchu Jelly', 'Yellow Chuchu Jelly', 'Octorok Tentacle', 'Hinox Horn', 'Hinox Tooth', 'Hinox Guts', 'Horriblin Horn', 'Horriblin Claw', 'Horriblin Guts', 'Gibdo Bone', 'Gibdo Guts'];
const monsterPartSupplemental = monsterPartNames.map(name => ({ id: slug(name), name, category: 'Monster Parts', emoji: '✦', groups: ['monster-part'], image: `https://zeldacentral.com/wp-content/uploads/totk/images/icons/materials/${slug(name)}.webp` }));
const completeIngredients = [...supplementalIngredients, ...monsterPartSupplemental, ...ingredients];
for (const [group, alternatives] of specialGroups) {
  if (!ingredients.some(item => item.groups?.includes(group))) throw new Error(`Unresolved group ${group}`);
  if (alternatives.length < 2) throw new Error(`Invalid alternatives for ${group}`);
}
const js = value => JSON.stringify(value, null, 2).replace(/"([a-zA-Z_$][\w$]*)":/g, '$1:');
await writeFile('data/ingredients.js', `export const ingredients = ${js(completeIngredients)};\n`);
await writeFile('data/recipes.js', `export const recipes = ${js(parsed)};\n`);
console.log(`Imported ${parsed.length} recipes and ${completeIngredients.length} ingredients from ${source}`);
