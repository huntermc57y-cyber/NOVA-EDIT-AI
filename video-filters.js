
/* =====================================
   NOVA EDIT AI - VIDEO FILTERS
   File: video-filters.js
===================================== */

(function () {
  "use strict";

  const videoFilters = {
    normal: {
      name: "Normal",
      css: "none"
    },

    vintage: {
      name: "Vintage",
      css: "sepia(35%) contrast(110%) saturate(85%)"
    },

    cinematic: {
      name: "Cinematic",
      css: "contrast(115%) saturate(90%) brightness(95%)"
    },

    blackWhite: {
      name: "Black & White",
      css: "grayscale(100%) contrast(110%)"
    },

    warm: {
      name: "Warm",
      css: "sepia(20%) saturate(125%)"
    },

    cool: {
      name: "Cool",
      css: "hue-rotate(10deg) saturate(90%)"
    },

    dramatic: {
      name: "Dramatic",
      css: "contrast(135%) saturate(115%) brightness(90%)"
    },

    bright: {
      name: "Bright",
      css: "brightness(115%) contrast(105%)"
    }
  };

  function getVideo() {
    return document.getElementById("videoPreview");
  }

  function applyFilter(filterName) {
    const video = getVideo();

    if (!video) {
      console.warn("Video preview not found.");
      return false;
    }

    const filter = videoFilters[filterName];

    if (!filter) {
      console.warn("Unknown filter:", filterName);
      return false;
    }

    video.style.filter = filter.css;

    return true;
  }

  function resetFilter() {
    const video = getVideo();

    if (!video) return false;

    video.style.filter = "none";

    return true;
  }

  function getAvailableFilters() {
    return Object.keys(videoFilters).map((key) => ({
      id: key,
      name: videoFilters[key].name
    }));
  }

  window.NovaVideoFilters = {
    applyFilter,
    resetFilter,
    getAvailableFilters
  };

})();
