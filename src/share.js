export function formatRecipeShare(id) {
  return `#recipe=${encodeURIComponent(id)}`;
}

export function parseRecipeShare(url = '') {
  try {
    const hash = new URL(url, 'https://totk-recipe-companion.invalid').hash;
    const match = hash.match(/^#recipe=([^&]+)$/);
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}
