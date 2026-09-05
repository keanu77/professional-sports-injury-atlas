// Runs before first paint from the same origin; no inline-script CSP exception.
(() => {
  const root = document.documentElement;
  let theme = "light";
  let scale = 1;
  try {
    if (window.localStorage.getItem("atlas-theme") === "dark") theme = "dark";
    const raw = Number.parseFloat(
      window.localStorage.getItem("atlas-font-scale") ?? "1",
    );
    if (Number.isFinite(raw)) scale = Math.min(1.5, Math.max(0.875, raw));
  } catch {
    // Storage unavailable: retain the default theme and font size.
  }
  root.dataset.theme = theme;
  root.dataset.fontScale = String(scale);
  root.style.setProperty("--font-scale", String(scale));
})();
