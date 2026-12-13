
/* =========================================
   NOVA EDIT AI
   VIDEO PREVIEW SYSTEM
   File: preview.js
   Version: 1.0
========================================= */

"use strict";

(function () {

  // =====================================
  // 1. PREVIEW STATE
  // =====================================

  const state = {
    muted: false,
    aspectRatio: "original",
    quality: "auto"
  };


  // =====================================
  // 2. ELEMENTS
  // =====================================

  const video = document.getElementById("videoPreview");

  const fullscreenBtn =
    document.getElementById("fullscreenBtn");

  const muteBtn =
    document.getElementById("muteBtn");

  const aspectControl =
    document.getElementById("aspectRatio");

  const qualityControl =
    document.getElementById("previewQuality");


  // =====================================
  // 3. CHECK VIDEO
  // =====================================

  function checkVideo() {

    if (!video || !video.src) {
      return false;
    }

    return true;

  }


  // =====================================
  // 4. FULLSCREEN
  // =====================================

  async function toggleFullscreen() {

    if (!checkVideo()) {
      return false;
    }

    const container =
      video.closest(".preview-container") || video;

    try {

      if (!document.fullscreenElement) {

        await container.requestFullscreen();

      } else {

        await document.exitFullscreen();

      }

      return true;

    } catch (error) {

      console.error("Fullscreen error:", error);

      return false;

    }

  }


  // =====================================
  // 5. MUTE / UNMUTE
  // =====================================

  function toggleMute() {

    if (!video) return false;

    state.muted = !video.muted;

    video.muted = state.muted;

    updateMuteButton();

    return state.muted;

  }


  function updateMuteButton() {

    if (!muteBtn) return;

    muteBtn.textContent =
      state.muted ? "Unmute" : "Mute";

  }


  // =====================================
  // 6. ASPECT RATIO
  // =====================================

  function setAspectRatio(ratio) {

    const allowedRatios = [
      "original",
      "16:9",
      "9:16",
      "1:1",
      "4:3"
    ];

    if (!allowedRatios.includes(ratio)) {
      return false;
    }

    state.aspectRatio = ratio;

    if (video) {

      if (ratio === "original") {

        video.style.aspectRatio = "auto";

      } else {

        video.style.aspectRatio =
          ratio.replace(":", " / ");

      }

      video.style.objectFit = "contain";

    }

    return true;

  }


  // =====================================
  // 7. PREVIEW QUALITY
  // =====================================

  function setQuality(quality) {

    const allowedQualities = [
      "auto",
      "low",
      "medium",
      "high"
    ];

    if (!allowedQualities.includes(quality)) {
      return false;
    }

    state.quality = quality;

    /*
      This setting stores the user's preference.
      Actual decoding quality depends on the browser
      and the source video.
    */

    return true;

  }


  // =====================================
  // 8. TAKE SNAPSHOT
  // =====================================

  function takeSnapshot() {

    if (!checkVideo()) {
      throw new Error("No video loaded.");
    }

    if (
      !video.videoWidth ||
      !video.videoHeight
    ) {
      throw new Error("Video is not ready.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvas is unavailable.");
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return new Promise((resolve, reject) => {

      canvas.toBlob((blob) => {

        if (!blob) {
          reject(new Error("Snapshot failed."));
          return;
        }

        resolve(blob);

      }, "image/png");

    });

  }


  // =====================================
  // 9. DOWNLOAD SNAPSHOT
  // =====================================

  async function downloadSnapshot() {

    const blob = await takeSnapshot();

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "nova-edit-snapshot.png";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

  }


  // =====================================
  // 10. RESET PREVIEW
  // =====================================

  function resetPreview() {

    if (!video) return;

    video.pause();

    video.currentTime = 0;

    video.muted = false;

    state.muted = false;

    state.aspectRatio = "original";

    state.quality = "auto";

    video.style.aspectRatio = "auto";

    updateMuteButton();

  }


  // =====================================
  // 11. BUTTON EVENTS
  // =====================================

  if (fullscreenBtn) {

    fullscreenBtn.addEventListener(
      "click",
      toggleFullscreen
    );

  }

  if (muteBtn) {

    muteBtn.addEventListener(
      "click",
      toggleMute
    );

  }

  if (aspectControl) {

    aspectControl.addEventListener("change", () => {

      setAspectRatio(aspectControl.value);

    });

  }

  if (qualityControl) {

    qualityControl.addEventListener("change", () => {

      setQuality(qualityControl.value);

    });

  }


  // =====================================
  // 12. PUBLIC PREVIEW API
  // =====================================

  window.NovaPreview = {

    toggleFullscreen,

    toggleMute,

    setAspectRatio,

    setQuality,

    takeSnapshot,

    downloadSnapshot,

    resetPreview,

    getState: function () {
      return { ...state };
    }

  };


  // =====================================
  // 13. INITIALIZATION
  // =====================================

  console.log(
    "NOVA EDIT AI Preview System loaded."
  );

})();
