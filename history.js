
/* =====================================
   NOVA EDIT AI - HISTORY SYSTEM
   File: history.js
===================================== */

(function () {
  "use strict";

  const MAX_HISTORY = 100;

  let historyStack = [];
  let currentIndex = -1;

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state));
  }

  function saveState(state) {
    if (state === undefined) return false;

    // Remove states after the current position.
    historyStack = historyStack.slice(0, currentIndex + 1);

    historyStack.push(cloneState(state));

    // Keep history within the limit.
    if (historyStack.length > MAX_HISTORY) {
      historyStack.shift();
    }

    currentIndex = historyStack.length - 1;

    return true;
  }

  function undo() {
    if (currentIndex <= 0) {
      return null;
    }

    currentIndex--;

    return cloneState(historyStack[currentIndex]);
  }

  function redo() {
    if (currentIndex >= historyStack.length - 1) {
      return null;
    }

    currentIndex++;

    return cloneState(historyStack[currentIndex]);
  }

  function getCurrentState() {
    if (currentIndex < 0) return null;

    return cloneState(historyStack[currentIndex]);
  }

  function clearHistory() {
    historyStack = [];
    currentIndex = -1;
  }

  function getHistoryInfo() {
    return {
      total: historyStack.length,
      currentPosition: currentIndex,
      canUndo: currentIndex > 0,
      canRedo: currentIndex < historyStack.length - 1
    };
  }

  window.NovaHistory = {
    saveState,
    undo,
    redo,
    getCurrentState,
    clearHistory,
    getHistoryInfo
  };

})();
