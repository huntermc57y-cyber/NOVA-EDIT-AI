
/* =====================================
   NOVA EDIT AI - TRANSITIONS ENGINE
   File: transitions.js
===================================== */

(function () {
  "use strict";

  const video = () => document.getElementById("videoPreview");

  const transitions = {
    fade: {
      name: "Fade",
      css: "nova-fade"
    },
    zoom: {
      name: "Zoom",
      css: "nova-zoom"
    },
    slideLeft: {
      name: "Slide Left",
      css: "nova-slide-left"
    },
    slideRight: {
      name: "Slide Right",
      css: "nova-slide-right"
    },
    blur: {
      name: "Blur",
      css: "nova-blur"
    }
  };

  let activeTransition = null;
  let transitionDuration = 0.5;

  function clearTransition() {
    const element = video();
    if (!element) return;

    Object.values(transitions).forEach((item) => {
      element.classList.remove(item.css);
    });

    element.style.transition = "";
    element.style.opacity = "";
    element.style.transform = "";
    element.style.filter = "";

    activeTransition = null;
  }

  function applyTransition(name, duration = 0.5) {
    const element = video();

    if (!element || !transitions[name]) {
      console.warn("Invalid transition:", name);
      return false;
    }

    clearTransition();

    const seconds = Number(duration);

    if (!Number.isFinite(seconds)) return false;

    transitionDuration = Math.min(3, Math.max(0.1, seconds));

    element.style.transition =
      `all ${transitionDuration}s ease-in-out`;

    element.classList.add(transitions[name].css);

    activeTransition = name;

    return true;
  }

  function getTransitions() {
    return Object.keys(transitions).map((key) => ({
      id: key,
      name: transitions[key].name
    }));
  }

  function getActiveTransition() {
    return {
      name: activeTransition,
      duration: transitionDuration
    };
  }

  window.NovaTransitions = {
    applyTransition,
    clearTransition,
    getTransitions,
    getActiveTransition
  };

})();
