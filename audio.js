
/* =====================================
   NOVA EDIT AI - AUDIO ENGINE
   File: audio.js
===================================== */

(function () {
  "use strict";

  let audioPlayer = null;
  let audioUrl = null;

  function createAudio(file) {
    if (!file || !file.type.startsWith("audio/")) {
      console.warn("Please select a valid audio file.");
      return false;
    }

    removeAudio();

    audioUrl = URL.createObjectURL(file);
    audioPlayer = new Audio(audioUrl);

    audioPlayer.preload = "metadata";
    audioPlayer.loop = false;
    audioPlayer.volume = 1;

    return true;
  }

  function playAudio() {
    if (!audioPlayer) return Promise.resolve(false);

    return audioPlayer.play()
      .then(() => true)
      .catch((error) => {
        console.error("Audio playback failed:", error);
        return false;
      });
  }

  function pauseAudio() {
    if (!audioPlayer) return;
    audioPlayer.pause();
  }

  function stopAudio() {
    if (!audioPlayer) return;

    audioPlayer.pause();
    audioPlayer.currentTime = 0;
  }

  function setVolume(value) {
    if (!audioPlayer) return;

    const volume = Number(value);

    if (!Number.isFinite(volume)) return;

    audioPlayer.volume = Math.min(1, Math.max(0, volume));
  }

  function setLoop(enabled) {
    if (!audioPlayer) return;

    audioPlayer.loop = Boolean(enabled);
  }

  function removeAudio() {
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.src = "";
      audioPlayer.load();
      audioPlayer = null;
    }

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      audioUrl = null;
    }
  }

  function getAudioInfo() {
    if (!audioPlayer) return null;

    return {
      currentTime: audioPlayer.currentTime,
      duration: Number.isFinite(audioPlayer.duration)
        ? audioPlayer.duration
        : 0,
      volume: audioPlayer.volume,
      paused: audioPlayer.paused,
      loop: audioPlayer.loop
    };
  }

  window.NovaAudio = {
    createAudio,
    playAudio,
    pauseAudio,
    stopAudio,
    setVolume,
    setLoop,
    removeAudio,
    getAudioInfo
  };

})();
