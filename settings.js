
/* =====================================
   NOVA EDIT AI - SETTINGS MANAGER
   File: settings.js
===================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "nova_edit_ai_settings";

  const defaultSettings = {
    theme: "dark",
    accentColor: "purple",
    resolution: "1080p",
    frameRate: 30,
    exportFormat: "mp4",
    exportQuality: "high",
    autoSave: true,
    soundEffects: true,
    previewVolume: 1
  };

  let settings = { ...defaultSettings };

  function loadSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      settings = saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : { ...defaultSettings };

      return getSettings();
    } catch (error) {
      console.error("Settings loading failed:", error);
      settings = { ...defaultSettings };
      return getSettings();
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings)
      );

      return true;
    } catch (error) {
      console.error("Settings saving failed:", error);
      return false;
    }
  }

  function updateSetting(key, value) {
    if (!Object.prototype.hasOwnProperty.call(
      defaultSettings,
      key
    )) {
      throw new Error("Unknown setting: " + key);
    }

    const allowedValues = {
      theme: ["dark", "light"],
      accentColor: ["purple", "blue", "red", "green"],
      resolution: ["720p", "1080p", "1440p", "2160p"],
      frameRate: [24, 30, 60],
      exportFormat: ["mp4", "webm"],
      exportQuality: ["low", "medium", "high"]
    };

    if (allowedValues[key]) {
      const valid = allowedValues[key].includes(
        key === "frameRate" ? Number(value) : value
      );

      if (!valid) {
        throw new Error("Invalid value for " + key);
      }
    }

    if (key === "autoSave" || key === "soundEffects") {
      if (typeof value !== "boolean") {
        throw new Error("This setting requires true or false.");
      }
    }

    if (key === "previewVolume") {
      const volume = Number(value);

      if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
        throw new Error("Volume must be between 0 and 1.");
      }

      value = volume;
    }

    if (key === "frameRate") {
      value = Number(value);
    }

    settings[key] = value;

    return saveSettings();
  }

  function getSettings() {
    return { ...settings };
  }

  function resetSettings() {
    settings = { ...defaultSettings };
    saveSettings();

    return getSettings();
  }

  loadSettings();

  window.NovaSettings = {
    loadSettings,
    saveSettings,
    updateSetting,
    getSettings,
    resetSettings
  };

})();
