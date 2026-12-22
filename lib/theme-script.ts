export const THEME_KEY = "roadmap-theme";

/** Runs in <head> before the first paint, so a saved theme never flashes the wrong colours. */
export const THEME_SCRIPT = `try {
  const t = localStorage.getItem("${THEME_KEY}");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
} catch {}`;
