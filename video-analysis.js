
/* =====================================
   NOVA EDIT AI - VIDEO ANALYSIS
   File: video-analysis.js
===================================== */

(function () {
  "use strict";

  function analyzeVideo(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("video/")) {
        reject(new Error("Please select a valid video file."));
        return;
      }

      const video = document.createElement("video");
      const url = URL.createObjectURL(file);

      video.preload = "metadata";
      video.muted = true;

      video.onloadedmetadata = () => {
        const result = {
          name: file.name,
          type: file.type,
          size: file.size,
          sizeMB: Number((file.size / (1024 * 1024)).toFixed(2)),
          duration: Number(video.duration.toFixed(2)),
          width: video.videoWidth,
          height: video.videoHeight,
          aspectRatio: video.videoWidth / video.videoHeight,
          lastModified: file.lastModified
        };

        URL.revokeObjectURL(url);
        video.remove();

        resolve(result);
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        video.remove();

        reject(new Error("Could not read video metadata."));
      };

      video.src = url;
    });
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "00:00";
    }

    const total = Math.floor(seconds);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const remaining = total % 60;

    const pad = (value) => String(value).padStart(2, "0");

    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(remaining)}`;
    }

    return `${pad(minutes)}:${pad(remaining)}`;
  }

  function getVideoSummary(info) {
    if (!info) return "";

    return [
      `Video: ${info.name}`,
      `Duration: ${formatDuration(info.duration)}`,
      `Resolution: ${info.width} x ${info.height}`,
      `File Size: ${info.sizeMB} MB`,
      `Format: ${info.type}`
    ].join("\n");
  }

  window.NovaVideoAnalysis = {
    analyzeVideo,
    formatDuration,
    getVideoSummary
  };

})();
