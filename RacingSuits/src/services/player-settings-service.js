const DEFAULT_SETTINGS = Object.freeze({
  animationsEnabled: true,
  soundEnabled: true,
  instantWinEnabled: false,
  tutorialCompleted: false,
});

function normalizeBoolean(value, fallback) {
  if (typeof value === "boolean") {
    return value;
  }
  return fallback;
}

function normalizeSettings(rawSettings) {
  return {
    animationsEnabled: normalizeBoolean(rawSettings?.animationsEnabled, DEFAULT_SETTINGS.animationsEnabled),
    soundEnabled: normalizeBoolean(rawSettings?.soundEnabled, DEFAULT_SETTINGS.soundEnabled),
    instantWinEnabled: normalizeBoolean(rawSettings?.instantWinEnabled, DEFAULT_SETTINGS.instantWinEnabled),
    tutorialCompleted: normalizeBoolean(rawSettings?.tutorialCompleted, DEFAULT_SETTINGS.tutorialCompleted),
  };
}

export class PlayerSettingsService {
  constructor({ storageKey } = {}) {
    this.storageKey = String(storageKey || "racing-suits-player-settings-v1");
  }

  getDefaults() {
    return {
      ...DEFAULT_SETTINGS,
    };
  }

  readSettings() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      const parsed = raw ? JSON.parse(raw) : {};
      return normalizeSettings(parsed);
    } catch {
      return this.getDefaults();
    }
  }

  writeSettings(settings) {
    const normalized = normalizeSettings(settings);
    localStorage.setItem(this.storageKey, JSON.stringify(normalized));
    return normalized;
  }

  updateSettings(partial) {
    const current = this.readSettings();
    return this.writeSettings({
      ...current,
      ...partial,
    });
  }

  markTutorialCompleted(value = true) {
    return this.updateSettings({
      tutorialCompleted: Boolean(value),
    });
  }
}
