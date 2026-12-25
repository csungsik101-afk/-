import { AdminSettings, DEFAULT_ADMIN_SETTINGS } from '../types/admin';

const ADMIN_STORAGE_KEY = 'byulbit_admin_settings_v1';

export function getStoredAdminSettings(): AdminSettings {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_SETTINGS;
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_ADMIN_SETTINGS,
      ...parsed,
      skillStats: {
        ...DEFAULT_ADMIN_SETTINGS.skillStats,
        ...(parsed.skillStats || {}),
      },
    };
  } catch (e) {
    console.warn('Failed to parse admin settings:', e);
    return DEFAULT_ADMIN_SETTINGS;
  }
}

export function saveAdminSettings(settings: AdminSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save admin settings:', e);
  }
}

export function resetAdminSettingsToDefault(): AdminSettings {
  saveAdminSettings(DEFAULT_ADMIN_SETTINGS);
  return DEFAULT_ADMIN_SETTINGS;
}
