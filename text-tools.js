
/* =====================================
   NOVA EDIT AI - TEXT TOOLS
   File: text-tools.js
===================================== */

(function () {
  "use strict";

  let textItems = [];
  let nextId = 1;

  function getContainer() {
    return document.querySelector(".preview-container");
  }

  function addText(content, options = {}) {
    const container = getContainer();

    if (!container) {
      console.warn("Preview container not found.");
      return null;
    }

    const text = document.createElement("div");
    const id = nextId++;

    text.className = "nova-text-overlay";
    text.textContent = String(content || "New Text");

    Object.assign(text.style, {
      position: "absolute",
      left: "50%",
      top: "50%",
      transform: "translate(-50%, -50%)",
      color: options.color || "#ffffff",
      fontSize: `${options.fontSize || 32}px`,
      fontWeight: options.fontWeight || "bold",
      fontFamily: options.fontFamily || "Arial",
      textAlign: options.textAlign || "center",
      textShadow: "2px 2px 5px #000000",
      zIndex: "10",
      maxWidth: "90%",
      overflowWrap: "anywhere",
      pointerEvents: "auto"
    });

    container.appendChild(text);

    textItems.push({
      id,
      element: text,
      content: text.textContent
    });

    return id;
  }

  function updateText(id, content) {
    const item = textItems.find((text) => text.id === id);
    if (!item) return false;

    item.element.textContent = String(content);
    item.content = item.element.textContent;

    return true;
  }

  function styleText(id, styles = {}) {
    const item = textItems.find((text) => text.id === id);
    if (!item) return false;

    const allowed = [
      "color",
      "fontSize",
      "fontWeight",
      "fontFamily",
      "textAlign",
      "opacity"
    ];

    allowed.forEach((property) => {
      if (styles[property] !== undefined) {
        item.element.style[property] = String(styles[property]);
      }
    });

    return true;
  }

  function removeText(id) {
    const index = textItems.findIndex((text) => text.id === id);
    if (index === -1) return false;

    textItems[index].element.remove();
    textItems.splice(index, 1);

    return true;
  }

  function clearAllText() {
    textItems.forEach((item) => item.element.remove());
    textItems = [];
  }

  function getTextItems() {
    return textItems.map((item) => ({
      id: item.id,
      content: item.content
    }));
  }

  window.NovaTextTools = {
    addText,
    updateText,
    styleText,
    removeText,
    clearAllText,
    getTextItems
  };

})();
