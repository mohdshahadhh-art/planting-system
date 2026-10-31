// LocalStorage persistence and JSON Backup / Restore utilities

import { INITIAL_ACTIVITY_LOGS, INITIAL_PLANTS } from '../data/initialData';

const PLANTS_KEY = 'plant_care_plants_data_v1';
const LOGS_KEY = 'plant_care_activity_logs_v1';
const SETTINGS_KEY = 'plant_care_user_settings_v1';

export function loadPlants() {
  try {
    const raw = localStorage.getItem(PLANTS_KEY);
    if (!raw) {
      savePlants(INITIAL_PLANTS);
      return INITIAL_PLANTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load plants from storage:', err);
    return INITIAL_PLANTS;
  }
}

export function savePlants(plants) {
  try {
    localStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
  } catch (err) {
    console.error('Failed to save plants:', err);
  }
}

export function loadActivityLogs() {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (!raw) {
      saveActivityLogs(INITIAL_ACTIVITY_LOGS);
      return INITIAL_ACTIVITY_LOGS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load logs:', err);
    return INITIAL_ACTIVITY_LOGS;
  }
}

export function saveActivityLogs(logs) {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch (err) {
    console.error('Failed to save logs:', err);
  }
}

export function loadSettings() {
  const defaults = {
    winterMode: false,
    soundEnabled: true,
    notificationsEnabled: true,
    reminderTime: '09:00',
    theme: 'system'
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch (err) {
    return defaults;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

// Export full database as a timestamped JSON file
export function exportUserData() {
  const plants = loadPlants();
  const logs = loadActivityLogs();
  const settings = loadSettings();

  const exportPayload = {
    app: 'Plant Care Reminder',
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    plants,
    activityLogs: logs,
    settings
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `plant_care_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Import JSON file and restore state
export function importUserData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.plants || !Array.isArray(data.plants)) {
      throw new Error('Invalid backup file format: missing plants collection');
    }

    savePlants(data.plants);
    if (data.activityLogs && Array.isArray(data.activityLogs)) {
      saveActivityLogs(data.activityLogs);
    }
    if (data.settings) {
      saveSettings(data.settings);
    }
    return { success: true, count: data.plants.length };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export function resetToDemoData() {
  savePlants(INITIAL_PLANTS);
  saveActivityLogs(INITIAL_ACTIVITY_LOGS);
  localStorage.removeItem('plant_notified_cache_v1');
  return { plants: INITIAL_PLANTS, logs: INITIAL_ACTIVITY_LOGS };
}
