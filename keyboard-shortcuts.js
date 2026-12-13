
window.NovaKeyboardShortcuts = (() => {
  const shortcuts = new Map();
  let enabled = true;

  function register(key, callback, options = {}) {
    if (typeof callback !== "function") {
      throw new Error("Shortcut callback must be a function.");
    }

    const normalizedKey = key.toLowerCase();

    shortcuts.set(normalizedKey, {
      callback,
      ctrl: Boolean(options.ctrl),
      shift: Boolean(options.shift),
      alt: Boolean(options.alt)
    });
  }

  function handleKeydown(event) {
    if (!enabled || event.repeat) return;

    const target = event.target;

    if (
      target &&
      (target.isContentEditable ||
       ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    ) {
      return;
    }

    const shortcut = shortcuts.get(event.key.toLowerCase());

    if (!shortcut) return;

    if (
      shortcut.ctrl !== (event.ctrlKey || event.metaKey) ||
      shortcut.shift !== event.shiftKey ||
      shortcut.alt !== event.altKey
    ) {
      return;
    }

    event.preventDefault();
    shortcut.callback(event);
  }

  document.addEventListener("keydown", handleKeydown);

  function enable() {
    enabled = true;
  }

  function disable() {
    enabled = false;
  }

  function remove(key) {
    shortcuts.delete(key.toLowerCase());
  }

  return {
    register,
    enable,
    disable,
    remove
  };
})();
