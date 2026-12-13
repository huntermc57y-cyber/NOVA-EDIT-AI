
window.NovaDownloadManager = (() => {
  function downloadBlob(blob, filename) {
    if (!(blob instanceof Blob)) {
      throw new Error("Invalid download file.");
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename || "nova-export";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function downloadText(content, filename = "nova-project.json") {
    const blob = new Blob([content], {
      type: "application/json"
    });

    downloadBlob(blob, filename);
  }

  return {
    downloadBlob,
    downloadText
  };
})();
