/* =========================================
   NOVA EDIT AI
   Main Application JavaScript
   Version: 1.2
========================================= */

"use strict";

window.NovaApp = (() => {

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

  // FIND AND OPEN PAGE
  function openPage(pageName) {

    if (!pages[pageName]) {
      console.warn("Unknown page:", pageName);
      return;
    }

    const targetPage =
      document.getElementById(pageName) ||
      document.getElementById(pageName + "Page") ||
      document.querySelector(
        '.page[data-page="' + pageName + '"]'
      );

    if (!targetPage) {
      console.error("Page section missing:", pageName);
      return;
    }

    document.querySelectorAll(".page").forEach(page => {
      page.classList.remove("active");
    });

    targetPage.classList.add("active");

    if (pageTitle) {
      pageTitle.textContent = pages[pageName];
    }

    document.querySelectorAll(".nav-item").forEach(item => {
      const itemPage =
        item.dataset.page ||
        item.getAttribute("href")?.replace("#", "");

      item.classList.toggle("active", itemPage === pageName);
    });

    sidebar?.classList.remove("open");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    console.log("Opened page:", pageName);
  }

  // NAVIGATION BUTTON DETECTION
  function getPageFromButton(element) {

    if (!element) return null;

    const dataPage =
      element.dataset.page ||
      element.dataset.target ||
      element.dataset.section;

    if (dataPage && pages[dataPage]) {
      return dataPage;
    }

    const href = element.getAttribute("href");

    if (href && href.startsWith("#")) {
      const page = href.substring(1);

      if (pages[page]) return page;
    }

    const id = (element.id || "").toLowerCase();
    const text = (element.innerText || element.textContent || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");

    if (
      id.includes("openeditor") ||
      id.includes("manualeditor") ||
      text.includes("open editor") ||
      text.includes("manual editor")
    ) {
      return "editor";
    }

    if (
      id.includes("openai") ||
      id.includes("aieditor") ||
      id.includes("aimaster") ||
      text.includes("ai master editor") ||
      text.includes("ai editor")
    ) {
      return "ai";
    }

    if (text.includes("my projects")) return "projects";
    if (text.includes("effects")) return "effects";
    if (text.includes("audio studio")) return "audio";
    if (text.includes("export studio")) return "export";
    if (text.includes("dashboard")) return "home";

    return null;
  }

  // GLOBAL CLICK HANDLER
  document.addEventListener("click", event => {

    const button = event.target.closest(
      "button, a, [role='button'], .nav-item"
    );

    if (!button) return;

    const page = getPageFromButton(button);

    if (page) {
      event.preventDefault();
      openPage(page);
    }

  });

  // MOBILE SIDEBAR
  if (menuBtn && sidebar) {

    menuBtn.addEventListener("click", event => {
      event.stopPropagation();
      sidebar.classList.toggle("open");
    });

    document.addEventListener("click", event => {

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

      openPage("editor");

    });
  }

  // AI MASTER EDITOR
  if (generateBtn) {

    generateBtn.addEventListener("click", () => {

      const prompt = aiPrompt?.value.trim() || "";

      if (!selectedVideo) {

        if (aiResult) {
          aiResult.textContent =
            "Please select a video first.";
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

    console.log(
      "NOVA EDIT AI initialized successfully."
    );

  }

  return {
    openPage,
    initializeApp,

    getSelectedVideo: () => selectedVideo,

    getVideoObjectURL: () => videoObjectURL
  };

})();

// START APPLICATION
if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    window.NovaApp.initializeApp,
    { once: true }
  );

} else {

  window.NovaApp.initializeApp();

}
