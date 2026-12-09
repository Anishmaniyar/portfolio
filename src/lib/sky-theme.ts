export type SkyThemeName = "ocean" | "sunset" | "autumn";

export const SKY_THEME_EVENT = "skychange";

const SKY_THEME_KEY = "sky-theme";
const SKY_THEMES: readonly SkyThemeName[] = ["ocean", "sunset", "autumn"];

function isSkyTheme(value: string | null): value is SkyThemeName {
  return value === "ocean" || value === "sunset" || value === "autumn";
}

function syncFromStorage() {
  try {
    const stored = window.localStorage.getItem(SKY_THEME_KEY);
    if (isSkyTheme(stored)) {
      document.documentElement.dataset.sky = stored;
    }
  } catch {}
}

export function subscribeSkyTheme(onChange: () => void) {
  const onStorage = () => {
    syncFromStorage();
    onChange();
  };

  window.addEventListener(SKY_THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener(SKY_THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getSkyTheme(): SkyThemeName {
  const value = document.documentElement.dataset.sky;
  return value === "ocean" || value === "sunset" || value === "autumn"
    ? value
    : SKY_THEMES[0];
}

export function getServerSkyTheme(): SkyThemeName {
  return "ocean";
}

export function applySkyTheme(next: SkyThemeName) {
  document.documentElement.dataset.sky = next;
  try {
    window.localStorage.setItem(SKY_THEME_KEY, next);
  } catch {}
  window.dispatchEvent(new Event(SKY_THEME_EVENT));
}
