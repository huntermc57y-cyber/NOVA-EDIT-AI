
/* =========================================
   NOVA EDIT AI
   VIDEO EDITOR CORE
   File: editor.js
   Version: 1.0
========================================= */

"use strict";

(function () {

  // =====================================
  // 1. EDITOR STATE
  // =====================================

  const editorState = {
    video: null,
    videoURL: null,
    isPlaying: false,
    duration: 0,
    currentTime: 0,
    volume: 1,
    playbackRate: 1,
    trimStart: 0,
    trimEnd: 0
  };


  // =====================================
  // 2. ELEMENTS
  // =====================================

  const getElement = (id) =>
    document.getElementById(id);

  const preview = getElement("videoPreview");
  const playBtn = getElement("playBtn");
  const seekBar = getElement("seekBar");
  const volumeControl = getElement("volumeControl");
  const speedControl = getElement("speedControl");

  const currentTimeDisplay =
    getElement("currentTime");

  const durationDisplay =
    getElement("duration");

  const trimStartInput =
    getElement("trimStart");

  const trimEndInput =
    getElement("trimEnd");


  // =====================================
  // 3. TIME FORMATTER
  // =====================================

  function formatTime(seconds) {

    if (!Number.isFinite(seconds) || seconds < 0) {
      seconds = 0;
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds =
      Math.floor(seconds % 60);

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );

  }


  // =====================================
  // 4. LOAD VIDEO
  // =====================================

  function loadVideo(file) {

    if (!file || !file.type.startsWith("video/")) {
      throw new Error("Please select a valid video file.");
    }

    if (editorState.videoURL) {
      URL.revokeObjectURL(editorState.videoURL);
    }

    editorState.videoURL = URL.createObjectURL(file);
    editorState.video = file;

    if (preview) {
      preview.src = editorState.videoURL;
      preview.load();
    }

    editorState.isPlaying = false;
    editorState.currentTime = 0;
    editorState.duration = 0;
    editorState.trimStart = 0;
    editorState.trimEnd = 0;

    console.log("Editor video loaded:", file.name);

    return editorState.videoURL;

  }


  // =====================================
  // 5. PLAY VIDEO
  // =====================================

  async function playVideo() {

    if (!preview || !preview.src) {
      console.warn("No video loaded.");
      return;
    }

    try {

      await preview.play();

      editorState.isPlaying = true;
      updatePlayButton();

    } catch (error) {

      console.error("Playback failed:", error);
      editorState.isPlaying = false;
      updatePlayButton();

    }

  }


  // =====================================
  // 6. PAUSE VIDEO
  // =====================================

  function pauseVideo() {

    if (!preview) return;

    preview.pause();

    editorState.isPlaying = false;

    updatePlayButton();

  }


  // =====================================
  // 7. TOGGLE PLAYBACK
  // =====================================

  function togglePlayback() {

    if (!preview) return;

    if (preview.paused) {
      playVideo();
    } else {
      pauseVideo();
    }

  }


  // =====================================
  // 8. UPDATE PLAY BUTTON
  // =====================================

  function updatePlayButton() {

    if (!playBtn) return;

    playBtn.textContent =
      editorState.isPlaying ? "Pause" : "Play";

  }


  // =====================================
  // 9. SEEK VIDEO
  // =====================================

  function seekTo(time) {

    if (!preview || !Number.isFinite(preview.duration)) {
      return;
    }

    const safeTime = Math.max(
      0,
      Math.min(time, preview.duration)
    );

    preview.currentTime = safeTime;

    editorState.currentTime = safeTime;

    updateTimeDisplay();

  }


  // =====================================
  // 10. SET VOLUME
  // =====================================

  function setVolume(value) {

    if (!preview) return;

    const volume = Math.max(
      0,
      Math.min(Number(value), 1)
    );

    preview.volume = volume;

    editorState.volume = volume;

  }


  // =====================================
  // 11. SET PLAYBACK SPEED
  // =====================================

  function setPlaybackSpeed(value) {

    if (!preview) return;

    const allowedSpeeds = [
      0.25,
      0.5,
      0.75,
      1,
      1.25,
      1.5,
      2
    ];

    const speed = Number(value);

    if (!allowedSpeeds.includes(speed)) {
      console.warn("Unsupported playback speed.");
      return;
    }

    preview.playbackRate = speed;

    editorState.playbackRate = speed;

  }


  // =====================================
  // 12. UPDATE TIME DISPLAY
  // =====================================

  function updateTimeDisplay() {

    if (currentTimeDisplay) {
      currentTimeDisplay.textContent =
        formatTime(editorState.currentTime);
    }

    if (durationDisplay) {
      durationDisplay.textContent =
        formatTime(editorState.duration);
    }

    if (seekBar && editorState.duration > 0) {

      seekBar.value =
        (
          editorState.currentTime /
          editorState.duration
        ) * 100;

    }

  }


  // =====================================
  // 13. SET TRIM START
  // =====================================

  function setTrimStart(time) {

    if (!editorState.video) return false;

    const start = Number(time);

    if (
      !Number.isFinite(start) ||
      start < 0 ||
      start >= editorState.trimEnd
    ) {
      return false;
    }

    editorState.trimStart = start;

    if (trimStartInput) {
      trimStartInput.value = start;
    }

    return true;

  }


  // =====================================
  // 14. SET TRIM END
  // =====================================

  function setTrimEnd(time) {

    if (!editorState.video) return false;

    const end = Number(time);

    if (
      !Number.isFinite(end) ||
      end <= editorState.trimStart ||
      end > editorState.duration
    ) {
      return false;
    }

    editorState.trimEnd = end;

    if (trimEndInput) {
      trimEndInput.value = end;
    }

    return true;

  }


  // =====================================
  // 15. VIDEO EVENTS
  // =====================================

  if (preview) {

    preview.addEventListener("loadedmetadata", () => {

      editorState.duration = preview.duration;

      editorState.trimStart = 0;
      editorState.trimEnd = preview.duration;

      updateTimeDisplay();

    });

    preview.addEventListener("timeupdate", () => {

      editorState.currentTime = preview.currentTime;

      updateTimeDisplay();

    });

    preview.addEventListener("play", () => {

      editorState.isPlaying = true;
      updatePlayButton();

    });

    preview.addEventListener("pause", () => {

      editorState.isPlaying = false;
      updatePlayButton();

    });

    preview.addEventListener("ended", () => {

      editorState.isPlaying = false;
      updatePlayButton();

    });

  }


  // =====================================
  // 16. BUTTON EVENTS
  // =====================================

  if (playBtn) {
    playBtn.addEventListener(
      "click",
      togglePlayback
    );
  }

  if (seekBar) {

    seekBar.addEventListener("input", () => {

      if (editorState.duration > 0) {

        const time =
          (Number(seekBar.value) / 100) *
          editorState.duration;

        seekTo(time);

      }

    });

  }

  if (volumeControl) {
    volumeControl.addEventListener("input", () => {
      setVolume(volumeControl.value);
    });
  }

  if (speedControl) {
    speedControl.addEventListener("change", () => {
      setPlaybackSpeed(speedControl.value);
    });
  }

  if (trimStartInput) {
    trimStartInput.addEventListener("change", () => {
      setTrimStart(trimStartInput.value);
    });
  }

  if (trimEndInput) {
    trimEndInput.addEventListener("change", () => {
      setTrimEnd(trimEndInput.value);
    });
  }


  // =====================================
  // 17. PUBLIC EDITOR API
  // =====================================

  window.NovaEditor = {

    loadVideo,

    play: playVideo,

    pause: pauseVideo,

    togglePlayback,

    seekTo,

    setVolume,

    setPlaybackSpeed,

    setTrimStart,

    setTrimEnd,

    getState: function () {
      return { ...editorState };
    },

    formatTime

  };


  // =====================================
  // 18. INITIALIZATION
  // =====================================

  console.log(
    "NOVA EDIT AI Video Editor Core loaded."
  );

})();
  
