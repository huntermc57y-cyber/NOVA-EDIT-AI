
/* =====================================
   NOVA EDIT AI - EXPORT MANAGER
   File: export.js
===================================== */

(function () {
  "use strict";

  let lastExport = null;

  function validateExport(result) {
    if (
      !result ||
      !(result.blob instanceof Blob) ||
      !result.blob.size
    ) {
      throw new Error("Invalid export file.");
    }

    return true;
  }

  function downloadExport(result) {
    validateExport(result);

    const url = URL.createObjectURL(result.blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = result.filename || "nova-edit-export.mp4";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);

    lastExport = {
      filename: link.download,
      size: result.blob.size,
      format: result.format || "unknown",
      exportedAt: new Date().toISOString()
    };

    return true;
  }

  function getExportInfo() {
    return lastExport
      ? { ...lastExport }
      : null;
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) {
      return "Unknown";
    }

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function clearExportInfo() {
    lastExport = null;
  }

  window.NovaExport = {
    downloadExport,
    getExportInfo,
    formatFileSize,
    clearExportInfo
  };

})();
