import { useSyncExternalStore } from 'react';
import type { AppSettings } from '../types';

const KEY = 'pm.settings.v1';
const DEFAULTS: AppSettings = { theme: 'dark', sidebarCollapsed: false, customPlatformName: '', customPlatformUrl: '', defaultLevel: 'advanced' };

let state: AppSettings = load();
const listeners = new Set<() => void>();

function load(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export function getSettings() {
  return state;
}

export function setSettings(patch: Partial<AppSettings>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* bộ nhớ đầy hoặc bị chặn — vẫn giữ trong phiên */
  }
  applyTheme();
  listeners.forEach((l) => l());
}

export function reloadSettings() {
  state = load();
  applyTheme();
  listeners.forEach((l) => l());
}

export function applyTheme() {
  document.documentElement.classList.toggle('dark', state.theme === 'dark');
}

export function useSettings(): AppSettings {
  return useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => state);
}

/** Tùy chọn giao diện nhỏ lưu localStorage (pm.ui.*) */
export function uiGet<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(`pm.ui.${key}`);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
export function uiSet(key: string, value: unknown) {
  try {
    localStorage.setItem(`pm.ui.${key}`, JSON.stringify(value));
  } catch {
    /* bỏ qua */
  }
}
