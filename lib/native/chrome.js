"use client";

/**
 * Configure native chrome (status bar + keyboard) once Capacitor is available.
 */
export async function applyNativeChrome() {
  if (typeof window === "undefined") return;
  try {
    const statusMod = await import("@capacitor/status-bar").catch(() => null);
    const StatusBar = statusMod?.StatusBar;
    if (StatusBar) {
      await StatusBar.setStyle?.({ style: "DARK" }).catch(() => {});
      await StatusBar.setBackgroundColor?.({ color: "#0B0B0C" }).catch(() => {});
      await StatusBar.show?.().catch(() => {});
    }
  } catch {
    /* ignore */
  }
  try {
    const kbMod = await import("@capacitor/keyboard").catch(() => null);
    const Keyboard = kbMod?.Keyboard;
    const KeyboardResize = kbMod?.KeyboardResize;
    if (Keyboard?.setResizeMode && KeyboardResize?.Body) {
      await Keyboard.setResizeMode({ mode: KeyboardResize.Body }).catch(() => {});
    }
  } catch {
    /* ignore */
  }
}
