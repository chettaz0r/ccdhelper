import { setNativeSystemBarsTheme } from './appUpdate';

export type ThemeMode = 'dark' | 'light' | 'system' | 'schedule';
export type ResolvedTheme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'ccdplanet_theme_v1';

export const THEME_OPTIONS: { id: ThemeMode; label: string; hint: string }[] = [
  { id: 'dark', label: 'Тёмная', hint: 'Всегда тёмная' },
  { id: 'light', label: 'Светлая', hint: 'Всегда светлая' },
  { id: 'system', label: 'Авто (система)', hint: 'Как в системе' },
  { id: 'schedule', label: 'Авто (время)', hint: '22:00–07:00 тёмная, 07:01–21:59 светлая' },
];

export function loadThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'system' || saved === 'schedule') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function saveThemeMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Временной режим:
 * с 22:00 до 07:00 — тёмная тема,
 * с 07:01 до 21:59 — светлая тема.
 */
export function resolveTheme(mode: ThemeMode, now: Date = new Date()): ResolvedTheme {
  if (mode === 'dark' || mode === 'light') return mode;

  if (mode === 'system') {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return 'dark';
  }

  const minutes = now.getHours() * 60 + now.getMinutes();
  const isNight = minutes >= 22 * 60 || minutes <= 7 * 60;
  return isNight ? 'dark' : 'light';
}

export function applyResolvedTheme(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved === 'light' ? '#f4f5f7' : '#0e0e0e');
  }

  void setNativeSystemBarsTheme(resolved);
}
