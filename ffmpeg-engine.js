
/* =====================================
   NOVA EDIT AI - FFMPEG ENGINE
   File: ffmpeg-engine.js
===================================== */

(function () {
  "use strict";

  let ffmpeg = null;
  let loadingPromise = null;
  let isLoaded = false;

  const CDN_BASE =
    "https://cdn.jsdelivr.net/npm/@ffmpeg";

  async function loadFFmpeg() {
    if (isLoaded && ffmpeg) {
      return ffmpeg;
    }

    if (loadingPromise) {
      return loadingPromise;
    }

    loadingPromise = (async () => {
      if (!window.FFmpegWASM) {
        throw new Error(
          "FFmpeg library is not available. Load its browser scripts first."
        );
      }

      const { FFmpeg } = window.FFmpegWASM;
      const instance = new FFmpeg();

      instance.on("log", ({ message }) => {
        console.log("[NOVA FFmpeg]", message);
      });

      instance.on("progress", ({ progress }) => {
        window.dispatchEvent(
          new CustomEvent("nova:render-progress", {
            detail: {
              progress: Math.max(
                0,
                Math.min(100, Math.round(progress * 100))
              )
            }
          })
        );
      });

      await instance.load({
        coreURL:
          `${CDN_BASE}-core@0.12.10/dist/umd/ffmpeg-core.js`,
        wasmURL:
          `${CDN_BASE}-core@0.12.10/dist/umd/ffmpeg-core.wasm`
      });

      ffmpeg = instance;
      isLoaded = true;

      return ffmpeg;
    })();

    try {
      return await loadingPromise;
    } catch (error) {
      loadingPromise = null;
      throw error;
    }
  }

  async function writeFile(name, data) {
    const engine = await loadFFmpeg();

    if (!name || !(data instanceof Uint8Array)) {
      throw new Error("Invalid input file data.");
    }

    await engine.writeFile(name, data);
  }

  async function executeCommand(argumentsList) {
    const engine = await loadFFmpeg();

    if (
      !Array.isArray(argumentsList) ||
      argumentsList.some((arg) => typeof arg !== "string")
    ) {
      throw new Error("Invalid FFmpeg command.");
    }

    const exitCode = await engine.exec(argumentsList);

    if (exitCode !== 0) {
      throw new Error(`FFmpeg failed with exit code ${exitCode}.`);
    }

    return true;
  }

  async function readFile(name) {
    const engine = await loadFFmpeg();
    return await engine.readFile(name);
  }

  async function deleteFile(name) {
    if (!ffmpeg || !isLoaded) return;

    try {
      await ffmpeg.deleteFile(name);
    } catch (error) {
      console.warn("Could not delete temporary file:", error);
    }
  }

  function getStatus() {
    return {
      loaded: isLoaded,
      loading: Boolean(loadingPromise && !isLoaded)
    };
  }

  window.NovaFFmpeg = {
    loadFFmpeg,
    writeFile,
    executeCommand,
    readFile,
    deleteFile,
    getStatus
  };

})();
