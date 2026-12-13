
/* =========================================
   NOVA EDIT AI
   MEDIA MANAGEMENT SYSTEM
   File: media.js
   Version: 1.0
========================================= */

"use strict";

(function () {

  // =====================================
  // 1. MEDIA LIBRARY STATE
  // =====================================

  const mediaLibrary = [];

  const allowedTypes = {
    video: ["video/"],
    audio: ["audio/"],
    image: ["image/"]
  };

  const maxFileSize = 2 * 1024 * 1024 * 1024;


  // =====================================
  // 2. UNIQUE ID
  // =====================================

  function createId() {

    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    return (
      "media-" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2, 8)
    );

  }


  // =====================================
  // 3. GET MEDIA TYPE
  // =====================================

  function getMediaType(file) {

    if (!file || !file.type) {
      return null;
    }

    for (const type in allowedTypes) {

      const matches = allowedTypes[type].some(
        prefix => file.type.startsWith(prefix)
      );

      if (matches) {
        return type;
      }

    }

    return null;

  }


  // =====================================
  // 4. FORMAT FILE SIZE
  // =====================================

  function formatFileSize(bytes) {

    if (!Number.isFinite(bytes) || bytes < 0) {
      return "Unknown";
    }

    if (bytes === 0) {
      return "0 Bytes";
    }

    const units = [
      "Bytes",
      "KB",
      "MB",
      "GB",
      "TB"
    ];

    const index = Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1
    );

    const size =
      bytes / Math.pow(1024, index);

    return size.toFixed(2) + " " + units[index];

  }


  // =====================================
  // 5. GET MEDIA DURATION
  // =====================================

  function getDuration(file) {

    return new Promise((resolve) => {

      const type = getMediaType(file);

      if (type !== "video" && type !== "audio") {
        resolve(0);
        return;
      }

      const element = document.createElement(
        type === "video" ? "video" : "audio"
      );

      const url = URL.createObjectURL(file);

      element.preload = "metadata";

      element.onloadedmetadata = () => {

        const duration = Number.isFinite(element.duration)
          ? element.duration
          : 0;

        URL.revokeObjectURL(url);

        resolve(duration);

      };

      element.onerror = () => {

        URL.revokeObjectURL(url);

        resolve(0);

      };

      element.src = url;

    });

  }


  // =====================================
  // 6. IMPORT ONE FILE
  // =====================================

  async function importFile(file) {

    if (!(file instanceof File)) {
      throw new Error("Invalid file.");
    }

    const type = getMediaType(file);

    if (!type) {
      throw new Error("Unsupported media format.");
    }

    if (file.size > maxFileSize) {
      throw new Error("File is larger than 2 GB.");
    }

    const duration = await getDuration(file);

    const item = {

      id: createId(),

      name: file.name,

      type,

      mimeType: file.type,

      size: file.size,

      formattedSize: formatFileSize(file.size),

      duration,

      file,

      url: URL.createObjectURL(file),

      importedAt: new Date().toISOString()

    };

    mediaLibrary.push(item);

    console.log("Media imported:", item.name);

    return getPublicItem(item);

  }


  // =====================================
  // 7. PUBLIC MEDIA INFORMATION
  // =====================================

  function getPublicItem(item) {

    return {

      id: item.id,

      name: item.name,

      type: item.type,

      mimeType: item.mimeType,

      size: item.size,

      formattedSize: item.formattedSize,

      duration: item.duration,

      url: item.url,

      importedAt: item.importedAt

    };

  }


  // =====================================
  // 8. IMPORT MULTIPLE FILES
  // =====================================

  async function importFiles(files) {

    const results = [];

    for (const file of Array.from(files || [])) {

      try {

        const item = await importFile(file);

        results.push({
          success: true,
          item
        });

      } catch (error) {

        results.push({
          success: false,
          name: file.name,
          error: error.message
        });

      }

    }

    return results;

  }


  // =====================================
  // 9. GET ALL MEDIA
  // =====================================

  function getAllMedia() {

    return mediaLibrary.map(getPublicItem);

  }


  // =====================================
  // 10. GET MEDIA BY TYPE
  // =====================================

  function getMediaByType(type) {

    return mediaLibrary
      .filter(item => item.type === type)
      .map(getPublicItem);

  }


  // =====================================
  // 11. FIND MEDIA
  // =====================================

  function findMedia(id) {

    const item = mediaLibrary.find(
      media => media.id === id
    );

    return item ? getPublicItem(item) : null;

  }


  // =====================================
  // 12. GET ORIGINAL FILE
  // =====================================

  function getFile(id) {

    const item = mediaLibrary.find(
      media => media.id === id
    );

    return item ? item.file : null;

  }


  // =====================================
  // 13. REMOVE MEDIA
  // =====================================

  function removeMedia(id) {

    const index = mediaLibrary.findIndex(
      item => item.id === id
    );

    if (index === -1) {
      return false;
    }

    const item = mediaLibrary[index];

    URL.revokeObjectURL(item.url);

    mediaLibrary.splice(index, 1);

    return true;

  }


  // =====================================
  // 14. CLEAR MEDIA LIBRARY
  // =====================================

  function clearLibrary() {

    mediaLibrary.forEach(item => {
      URL.revokeObjectURL(item.url);
    });

    mediaLibrary.length = 0;

  }


  // =====================================
  // 15. CREATE VIDEO THUMBNAIL
  // =====================================

  function createVideoThumbnail(id, time = 1) {

    return new Promise((resolve, reject) => {

      const item = mediaLibrary.find(
        media => media.id === id
      );

      if (!item || item.type !== "video") {
        reject(new Error("Video not found."));
        return;
      }

      const video = document.createElement("video");

      video.preload = "metadata";
      video.muted = true;
      video.playsInline = true;
      video.src = item.url;

      video.onloadedmetadata = () => {

        const safeTime = Math.max(
          0,
          Math.min(Number(time) || 0, Math.max(0, video.duration - 0.1))
        );

        video.currentTime = safeTime;

      };

      video.onseeked = () => {

        try {

          const canvas = document.createElement("canvas");

          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;

          const context = canvas.getContext("2d");

          if (!context) {
            reject(new Error("Canvas is unavailable."));
            return;
          }

          context.drawImage(
            video,
            0,
            0,
            canvas.width,
            canvas.height
          );

          canvas.toBlob((blob) => {

            if (!blob) {
              reject(new Error("Thumbnail creation failed."));
              return;
            }

            resolve(blob);

          }, "image/jpeg", 0.85);

        } catch (error) {

          reject(error);

        }

      };

      video.onerror = () => {
        reject(new Error("Unable to read video."));
      };

    });

  }


  // =====================================
  // 16. PUBLIC MEDIA API
  // =====================================

  window.NovaMedia = {

    importFile,

    importFiles,

    getAllMedia,

    getMediaByType,

    findMedia,

    getFile,

    removeMedia,

    clearLibrary,

    createVideoThumbnail,

    formatFileSize,

    getDuration

  };


  // =====================================
  // 17. INITIALIZATION
  // =====================================

  console.log(
    "NOVA EDIT AI Media System loaded."
  );

})();
