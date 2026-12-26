import { create } from 'zustand';

interface TimelineStoreState {
  currentTimeSec: number;
  isPlaying: boolean;
  loop: boolean;
  /** Optional external recording override so video export drives deterministic time */
  isExporting: boolean;

  setCurrentTime: (sec: number) => void;
  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  toggleLoop: () => void;
  setExporting: (exporting: boolean) => void;
  resetPlayhead: () => void;
}

export const useTimelineStore = create<TimelineStoreState>((set) => ({
  currentTimeSec: 0,
  isPlaying: false,
  loop: true,
  isExporting: false,

  setCurrentTime: (sec) => set({ currentTimeSec: Math.max(0, sec) }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
  toggleLoop: () => set((s) => ({ loop: !s.loop })),
  setExporting: (exporting) => set({ isExporting: exporting }),
  resetPlayhead: () => set({ currentTimeSec: 0, isPlaying: false }),
}));
