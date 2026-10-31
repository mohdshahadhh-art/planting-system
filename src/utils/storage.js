// LocalStorage persistence and JSON Backup / Restore utilities with Multi-User Isolation

import { INITIAL_ACTIVITY_LOGS, INITIAL_PLANTS } from '../data/initialData';

const LEGACY_PLANTS_KEY = 'plant_care_plants_data_v1';
const LEGACY_LOGS_KEY = 'plant_care_activity_logs_v1';
const LEGACY_SETTINGS_KEY = 'plant_care_user_settings_v1';

export function getUserStorageKey(baseKey, userId) {
  if (!userId) return `${baseKey}_guest`;
  const safeId = String(userId).toLowerCase().trim().replace(/[^a-z0-9_.-]/g, '_');
  return `${baseKey}_user_${safeId}`;
}

export function loadPlants(userId = null) {
  try {
    const userKey = getUserStorageKey('plant_care_plants', userId);
    const raw = localStorage.getItem(userKey);
    if (raw) {
      return JSON.parse(raw);
    }

    // If no scoped user data exists yet:
    // Check if there is legacy un-scoped data we can migrate for the very first user
    const legacyRaw = localStorage.getItem(LEGACY_PLANTS_KEY);
    if (legacyRaw && userId && !localStorage.getItem('plant_care_migrated_legacy')) {
      const migrated = JSON.parse(legacyRaw);
      savePlants(migrated, userId);
      localStorage.setItem('plant_care_migrated_legacy', 'true');
      return migrated;
    }

    // Otherwise, this is a fresh user account: initialize a pristine botanical collection
    const freshPlants = JSON.parse(JSON.stringify(INITIAL_PLANTS));
    savePlants(freshPlants, userId);
    return freshPlants;
  } catch (err) {
    console.error('Failed to load plants from storage:', err);
    return JSON.parse(JSON.stringify(INITIAL_PLANTS));
  }
}

export function savePlants(plants, userId = null) {
  try {
    const userKey = getUserStorageKey('plant_care_plants', userId);
    localStorage.setItem(userKey, JSON.stringify(plants));
  } catch (err) {
    console.error('Failed to save plants:', err);
  }
}

export function loadActivityLogs(userId = null) {
  try {
    const userKey = getUserStorageKey('plant_care_activity_logs', userId);
    const raw = localStorage.getItem(userKey);
    if (raw) {
      return JSON.parse(raw);
    }

    const legacyRaw = localStorage.getItem(LEGACY_LOGS_KEY);
    if (legacyRaw && userId && !localStorage.getItem('plant_care_logs_migrated_legacy')) {
      const migrated = JSON.parse(legacyRaw);
      saveActivityLogs(migrated, userId);
      localStorage.setItem('plant_care_logs_migrated_legacy', 'true');
      return migrated;
    }

    const freshLogs = JSON.parse(JSON.stringify(INITIAL_ACTIVITY_LOGS));
    saveActivityLogs(freshLogs, userId);
    return freshLogs;
  } catch (err) {
    console.error('Failed to load logs:', err);
    return JSON.parse(JSON.stringify(INITIAL_ACTIVITY_LOGS));
  }
}

export function saveActivityLogs(logs, userId = null) {
  try {
    const userKey = getUserStorageKey('plant_care_activity_logs', userId);
    localStorage.setItem(userKey, JSON.stringify(logs));
  } catch (err) {
    console.error('Failed to save logs:', err);
  }
}

export function loadSettings(userId = null) {
  const defaults = {
    winterMode: false,
    soundEnabled: true,
    notificationsEnabled: true,
    reminderTime: '09:00',
    theme: 'system'
  };
  try {
    const userKey = getUserStorageKey('plant_care_user_settings', userId);
    const raw = localStorage.getItem(userKey);
    if (raw) {
      return { ...defaults, ...JSON.parse(raw) };
    }

    const legacyRaw = localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (legacyRaw) {
      const migrated = { ...defaults, ...JSON.parse(legacyRaw) };
      saveSettings(migrated, userId);
      return migrated;
    }

    return defaults;
  } catch (err) {
    return defaults;
  }
}

export function saveSettings(settings, userId = null) {
  try {
    const userKey = getUserStorageKey('plant_care_user_settings', userId);
    localStorage.setItem(userKey, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

// Export full database as a timestamped JSON file
export function exportUserData(userId = null) {
  const plants = loadPlants(userId);
  const logs = loadActivityLogs(userId);
  const settings = loadSettings(userId);

  const exportPayload = {
    app: 'Plant Care Reminder',
    version: '2.0.0',
    userId: userId || 'guest',
    exportDate: new Date().toISOString(),
    plants,
    activityLogs: logs,
    settings
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  const safeName = userId ? String(userId).split('@')[0] : 'garden';
  downloadAnchor.setAttribute('download', `plant_care_backup_${safeName}_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Import JSON file and restore state
export function importUserData(jsonString, userId = null) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.plants || !Array.isArray(data.plants)) {
      throw new Error('Invalid backup file format: missing plants collection');
    }

    savePlants(data.plants, userId);
    if (data.activityLogs && Array.isArray(data.activityLogs)) {
      saveActivityLogs(data.activityLogs, userId);
    }
    if (data.settings) {
      saveSettings(data.settings, userId);
    }
    return { success: true, count: data.plants.length };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export function resetToDemoData(userId = null) {
  const freshPlants = JSON.parse(JSON.stringify(INITIAL_PLANTS));
  const freshLogs = JSON.parse(JSON.stringify(INITIAL_ACTIVITY_LOGS));
  savePlants(freshPlants, userId);
  saveActivityLogs(freshLogs, userId);
  localStorage.removeItem(`plant_notified_cache_${userId || 'guest'}`);
  return { plants: freshPlants, logs: freshLogs };
}
