
/* =========================================
   NOVA EDIT AI
   Main Application JavaScript
   Version: 1.0
========================================= */

"use strict";

// =========================================
// 1. ELEMENT SELECTORS
// =========================================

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


// =========================================
// 2. PAGE CONFIGURATION
// =========================================

const pages = {
  home: {
    title: "Dashboard"
  },

  editor: {
    title: "Video Editor"
  },

  ai: {
    title: "AI Master Editor"
  },

  projects: {
    title: "My Projects"
  },

  effects: {
    title: "Effects & Filters"
  },

  audio: {
    title: "Audio Studio"
  },

  export: {
    title: "Export Studio"
  }
};


// =========================================
// 3. PAGE NAVIGATION
// =========================================

function openPage(pageName) {

  const page = pages[pageName];

  if (!page) {
    console.warn("Page not found:", pageName);
    return;
  }

  const allPages = document.querySelectorAll(".page");

  allPages.forEach((item) => {
    item.classList.remove("active");
  });

  const targetPage =
    document.getElementById(pageName + "Page") ||
    document.querySelector(
      '.page[data-page="' + pageName + '"]'
    );

  if (targetPage) {
    targetPage.classList.add("active");
  } else {
    console.warn(
      "Page container missing for:",
      pageName
    );
  }

  if (pageTitle) {
    pageTitle.textContent = page.title;
  }

  const navItems = document.querySelectorAll(".nav-item");

  navItems.forEach((item) => {
    item.classList.remove("active");

    const target =
      item.dataset.page ||
      item.getAttribute("href")?.replace("#", "");

    if (target === pageName) {
      item.classList.add("active");
    }
  });

  if (sidebar) {
    sidebar.classList.remove("open");
  }

}


// =========================================
// 4. NAVIGATION BUTTON EVENTS
// =========================================

document.querySelectorAll(".nav-item").forEach((item) => {

  item.addEventListener("click", (event) => {

    const target =
      item.dataset.page ||
      item.getAttribute("href")?.replace("#", "");

    if (target && pages[target]) {
      event.preventDefault();
      openPage(target);
      return;
    }

    const label = item.textContent
      .trim()
      .toLowerCase();

    const pageMap = {
      "home": "home",
      "video editor": "editor",
      "ai master editor": "ai",
      "my projects": "projects",
      "effects & filters": "effects",
      "audio studio": "audio",
      "export studio": "export"
    };

    const matchedPage = pageMap[label];

    if (matchedPage) {
      event.preventDefault();
      openPage(matchedPage);
    }

  });

});


// =========================================
// 5. MOBILE SIDEBAR
// =========================================

if (menuBtn && sidebar) {

  menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", (event) => {

    const clickedInsideSidebar =
      sidebar.contains(event.target);

    const clickedMenu =
      menuBtn.contains(event.target);

    if (
      window.innerWidth <= 700 &&
      !clickedInsideSidebar &&
      !clickedMenu
    ) {
      sidebar.classList.remove("open");
    }

  });

}


// =========================================
// 6. VIDEO FILE SELECTION
// =========================================

if (videoInput) {

  videoInput.addEventListener("change", () => {

    const file = videoInput.files[0];

    if (!file) {
      return;
    }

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

    if (uploadStatus) {
      uploadStatus.textContent =
        "Selected: " + file.name;
    }

    console.log("Video selected:", file.name);

    const preview = document.getElementById("videoPreview");

    if (preview) {
      preview.src = videoObjectURL;
      preview.load();
    }

  });

}


// =========================================
// 7. UPLOAD BUTTON
// =========================================

if (uploadBtn) {

  uploadBtn.addEventListener("click", () => {

    if (!selectedVideo) {

      if (videoInput) {
        videoInput.click();
      }

      return;
    }

    if (uploadStatus) {
      uploadStatus.textContent =
        "Video ready for editing: " +
        selectedVideo.name;
    }

  });

}


// =========================================
// 8. AI MASTER EDITOR
// =========================================

if (generateBtn) {

  generateBtn.addEventListener("click", () => {

    const prompt = aiPrompt
      ? aiPrompt.value.trim()
      : "";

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

      if (aiPrompt) {
        aiPrompt.focus();
      }

      return;
    }

    if (aiResult) {
      aiResult.textContent =
        "Your video and editing instructions are ready.\n\n" +
        "Video: " + selectedVideo.name + "\n\n" +
        "Your instructions: " + prompt +
        "\n\nGemini AI integration and automatic video processing will be added in the next development phase.";
    }

    console.log("AI editing prompt:", prompt);

  });

}


// =========================================
// 9. PAGE INITIALIZATION
// =========================================

function initializeApp() {

  openPage("home");

  console.log(
    "NOVA EDIT AI initialized successfully."
  );

}


// =========================================
// 10. START APPLICATION
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  initializeApp
);

// If this script loads after the page,
// initialize immediately.
if (document.readyState !== "loading") {
  initializeApp();
    }
