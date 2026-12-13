
/* =====================================
   NOVA EDIT AI - EFFECTS ENGINE
   File: effects.js
===================================== */

(function () {
  "use strict";

  const effects = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: 0,
    sepia: 0,
    blur: 0,
    hue: 0,
    invert: 0
  };

  function getVideo() {
    return document.getElementById("videoPreview");
  }

  function applyEffects() {
    const video = getVideo();
    if (!video) return;

    video.style.filter = `
      brightness(${effects.brightness}%)
      contrast(${effects.contrast}%)
      saturate(${effects.saturation}%)
      grayscale(${effects.grayscale}%)
      sepia(${effects.sepia}%)
      blur(${effects.blur}px)
      hue-rotate(${effects.hue}deg)
      invert(${effects.invert}%)
    `;
  }

  function setEffect(name, value) {
    if (!(name in effects)) {
      console.warn("Unknown effect:", name);
      return;
    }

    const number = Number(value);
    if (!Number.isFinite(number)) return;

    const limits = {
      brightness: [0, 200],
      contrast: [0, 200],
      saturation: [0, 200],
      grayscale: [0, 100],
      sepia: [0, 100],
      blur: [0, 20],
      hue: [0, 360],
      invert: [0, 100]
    };

    const [min, max] = limits[name];
    effects[name] = Math.min(max, Math.max(min, number));

    applyEffects();
  }

  function resetEffects() {
    effects.brightness = 100;
    effects.contrast = 100;
    effects.saturation = 100;
    effects.grayscale = 0;
    effects.sepia = 0;
    effects.blur = 0;
    effects.hue = 0;
    effects.invert = 0;

    applyEffects();
  }

  function getEffects() {
    return { ...effects };
  }

  window.NovaEffects = {
    setEffect,
    applyEffects,
    resetEffects,
    getEffects
  };

})();
