/** "Mod+B" becomes "Ctrl+B" on Windows and "⌘B" on Mac. Only call this in the browser (e.g. inside a tooltip). */
export function formatShortcut(shortcut: string): string {
  const mac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform);
  return shortcut
    .replace("Mod", mac ? "⌘" : "Ctrl")
    .replace(/\+/g, mac ? "" : "+");
}
