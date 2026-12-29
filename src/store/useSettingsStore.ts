import { create } from 'zustand';
import type { StudioSettings } from '../types/project';
import { DEFAULT_CARTOON_STYLE } from '../engine/prompts/promptEngine';

const SETTINGS_STORAGE_KEY = '3dcs-studio-settings-v2';

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  language: (typeof localStorage !== 'undefined' &&
    (localStorage.getItem('3dcs-lang') as StudioSettings['language'])) || 'km',
  defaultAspectRatio: '16:9',
  defaultResolution: '720p',
  defaultVideoDuration: 6,
  defaultCartoonStyle: DEFAULT_CARTOON_STYLE,
  aiProvider: 'demo',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  customApiBaseUrl: '',
  customApiKey: '',
  customApiModel: 'gpt-4o-mini',
  exportIncludeNegativePrompts: true,
  exportIncludeSubtitles: true,
};

function loadInitialSettings(): StudioSettings {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_STUDIO_SETTINGS };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<StudioSettings>;
    return { ...DEFAULT_STUDIO_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_STUDIO_SETTINGS };
  }
}

function persistSettings(next: StudioSettings): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem('3dcs-lang', next.language);
  } catch {
    // Ignore storage quota errors
  }
}

interface SettingsStoreState {
  settings: StudioSettings;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  updateSettings: (partial: Partial<StudioSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStoreState>((set) => ({
  settings: loadInitialSettings(),
  isSettingsOpen: false,

  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  updateSettings: (partial) =>
    set((state) => {
      const next = { ...state.settings, ...partial };
      persistSettings(next);
      return { settings: next };
    }),

  resetSettings: () => {
    const fresh = { ...DEFAULT_STUDIO_SETTINGS };
    persistSettings(fresh);
    set({ settings: fresh });
  },
}));
