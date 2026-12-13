
/* =====================================
   NOVA EDIT AI - RENDER MANAGER
   File: render.js
===================================== */

(function () {
  "use strict";

  let isRendering = false;
  let cancelRequested = false;

  const VIDEO_FORMATS = {
    mp4: "mp4",
    webm: "webm"
  };

  function validateFile(file) {
    if (!file || !file.type.startsWith("video/")) {
      throw new Error("Please select a valid video file.");
    }
  }

  function validateOptions(options) {
    const format = options.format || "mp4";

    if (!VIDEO_FORMATS[format]) {
      throw new Error("Unsupported export format.");
    }

    const quality = Number(options.quality ?? 23);

    if (!Number.isFinite(quality) || quality < 0 || quality > 51) {
      throw new Error("Quality must be between 0 and 51.");
    }

    return { format, quality };
  }

  async function renderVideo(file, options = {}) {
    if (isRendering) {
      throw new Error("A rendering task is already running.");
    }

    validateFile(file);

    const { format, quality } = validateOptions(options);

    if (!window.NovaFFmpeg) {
      throw new Error("FFmpeg engine is not connected.");
    }

    isRendering = true;
    cancelRequested = false;

    const inputName = "nova-input";
    const outputName = `nova-output.${format}`;

    try {
      const engine = await window.NovaFFmpeg.loadFFmpeg();

      if (cancelRequested) {
        throw new Error("Rendering cancelled.");
      }

      const inputData = new Uint8Array(
        await file.arrayBuffer()
      );

      await engine.writeFile(inputName, inputData);

      if (cancelRequested) {
        throw new Error("Rendering cancelled.");
      }

      const command = [
        "-i",
        inputName,
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        String(quality),
        "-c:a",
        "aac",
        "-movflags",
        "+faststart",
        outputName
      ];

      if (format === "webm") {
        command.splice(
          command.indexOf("libx264"),
          1,
          "libvpx-vp9"
        );

        command.splice(
          command.indexOf("aac"),
          1,
          "libopus"
        );
      }

      await engine.executeCommand(command);

      if (cancelRequested) {
        throw new Error("Rendering cancelled.");
      }

      const outputData = await engine.readFile(outputName);

      const mimeType =
        format === "mp4" ? "video/mp4" : "video/webm";

      const blob = new Blob([outputData], {
        type: mimeType
      });

      return {
        blob,
        url: URL.createObjectURL(blob),
        filename: `nova-edit-export.${format}`,
        size: blob.size,
        format
      };

    } finally {
      await window.NovaFFmpeg.deleteFile(inputName);
      await window.NovaFFmpeg.deleteFile(outputName);

      isRendering = false;
      cancelRequested = false;
    }
  }

  function cancelRender() {
    if (!isRendering) return false;

    cancelRequested = true;
    return true;
  }

  function getRenderStatus() {
    return {
      rendering: isRendering,
      cancelRequested
    };
  }

  window.NovaRender = {
    renderVideo,
    cancelRender,
    getRenderStatus
  };

})();
