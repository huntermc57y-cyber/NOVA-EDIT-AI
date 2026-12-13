/* =========================================
   NOVA EDIT AI
   Main Application JavaScript
   Version: 1.1
========================================= */

"use strict";

window.NovaApp = (() => {

  // ELEMENTS
  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.querySelector(".sidebar");
  const pageTitle = document.getElementById("pageTitle");

  const videoInput = document.getElementById("videoInput");
  const uploadBtn = document.getElementById("uploadBtn");
  const uploadStatus = document.getElementById("uploadStatus");

  const aiPrompt = document.getElementById("aiPrompt");
  const generateBtn = document.getElementById("generateBtn");
  const aiResult = document.getElementById("aiResult");

  let selectedVideo = null;
  let videoObjectURL = null;

  const pages = {
    home: "Dashboard",
    editor: "Video Editor",
    ai: "AI Master Editor",
    projects: "My Projects",
    effects: "Effects & Filters",
    audio: "Audio Studio",
    export: "Export Studio"
  };

  // PAGE NAVIGATION
  function openPage(pageName) {
    if (!pages[pageName]) {
      console.warn("Page not found:", pageName);
      return;
    }

    document.querySelectorAll(".page").forEach((page) => {
      page.classList.remove("active");
    });

    const targetPage =
      document.getElementById(pageName) ||
      document.getElementById(pageName + "Page") ||
      document.querySelector(
        '.page[data-page="' + pageName + '"]'
      );

    if (targetPage) {
      targetPage.classList.add("active");
    } else {
      console.warn("Page container missing:", pageName);
    }

    if (pageTitle) {
      pageTitle.textContent = pages[pageName];
    }

    document.querySelectorAll(".nav-item").forEach((item) => {
      const target =
        item.dataset.page ||
        item.getAttribute("href")?.replace("#", "");

      item.classList.toggle("active", target === pageName);
    });

    sidebar?.classList.remove("open");
  }

  // NAVIGATION EVENTS
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (event) => {
      const target =
        item.dataset.page ||
        item.getAttribute("href")?.replace("#", "");

      if (target && pages[target]) {
        event.preventDefault();
        openPage(target);
      }
    });
  });

  // MOBILE SIDEBAR
  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });

    document.addEventListener("click", (event) => {
      if (
        window.innerWidth <= 700 &&
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        sidebar.classList.remove("open");
      }
    });
  }

  // VIDEO SELECTION
  if (videoInput) {
    videoInput.addEventListener("change", () => {
      const file = videoInput.files?.[0];

      if (!file) return;

      if (!file.type.startsWith("video/")) {
        if (uploadStatus) {
          uploadStatus.textContent =
            "Please select a valid video file.";
        }

        videoInput.value = "";
        selectedVideo = null;
        return;
      }

      selectedVideo = file;

      if (videoObjectURL) {
        URL.revokeObjectURL(videoObjectURL);
      }

      videoObjectURL = URL.createObjectURL(file);

      const preview = document.getElementById("videoPreview");

      if (preview) {
        preview.src = videoObjectURL;
        preview.load();
      }

      if (uploadStatus) {
        uploadStatus.textContent = "Selected: " + file.name;
      }

      console.log("Video selected:", file.name);
    });
  }

  // UPLOAD BUTTON
  if (uploadBtn) {
    uploadBtn.addEventListener("click", () => {
      if (!selectedVideo) {
        videoInput?.click();
        return;
      }

      if (uploadStatus) {
        uploadStatus.textContent =
          "Video ready for editing: " + selectedVideo.name;
      }
    });
  }

  // AI MASTER EDITOR
  if (generateBtn) {
    generateBtn.addEventListener("click", () => {
      const prompt = aiPrompt?.value.trim() || "";

      if (!selectedVideo) {
        if (aiResult) {
          aiResult.textContent = "Please select a video first.";
        }
        return;
      }

      if (!prompt) {
        if (aiResult) {
          aiResult.textContent =
            "Please describe how you want your video edited.";
        }

        aiPrompt?.focus();
        return;
      }

      if (aiResult) {
        aiResult.textContent =
          "Your video and instructions are ready.\n\n" +
          "Video: " + selectedVideo.name + "\n\n" +
          "Instructions: " + prompt +
          "\n\nAutomatic AI video editing is not connected yet.";
      }

      console.log("AI editing prompt:", prompt);
    });
  }

  // INITIALIZATION
  function initializeApp() {
    openPage("home");

    console.log("NOVA EDIT AI initialized successfully.");
  }

  return {
    openPage,
    initializeApp,
    getSelectedVideo: () => selectedVideo,
    getVideoObjectURL: () => videoObjectURL
  };

})();

// START ONCE
if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    window.NovaApp.initializeApp,
    { once: true }
  );
} else {
  window.NovaApp.initializeApp();
}
