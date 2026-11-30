export const THEME_STORAGE_KEY = 'totk-theme';
export const THEME_PREFERENCES = ['system', 'light', 'dark'];

export function normalizeThemePreference(value) {
  return THEME_PREFERENCES.includes(value) ? value : 'system';
}

export function resolveTheme(preference, systemPrefersDark) {
  const normalized = normalizeThemePreference(preference);
  return normalized === 'system' ? (systemPrefersDark ? 'dark' : 'light') : normalized;
}

export function nextThemePreference(preference) {
  const index = THEME_PREFERENCES.indexOf(normalizeThemePreference(preference));
  return THEME_PREFERENCES[(index + 1) % THEME_PREFERENCES.length];
}
