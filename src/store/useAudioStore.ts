import { create } from 'zustand';
import type { StoredAudioClip, VoiceEffectId } from '../types/project';
import {
  deleteAudioClipById,
  getAllAudioClips,
  saveAudioClip,
} from '../storage/db';
import { makeStudioId } from './useProjectStore';
import { studioAudioEngine } from '../engine/audio/AudioEngine';

interface AudioStoreState {
  clips: StoredAudioClip[];
  isLoaded: boolean;

  loadAudioClips: () => Promise<void>;
  addAudioBlobClip: (params: {
    sceneId: string;
    label: string;
    characterId: string | null;
    startTimeSec: number;
    effect: VoiceEffectId;
    blob: Blob;
  }) => Promise<StoredAudioClip>;
  updateAudioClip: (
    clipId: string,
    partial: Partial<Pick<StoredAudioClip, 'label' | 'characterId' | 'startTimeSec' | 'effect'>>
  ) => Promise<void>;
  deleteAudioClip: (clipId: string) => Promise<void>;
}

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  clips: [],
  isLoaded: false,

  loadAudioClips: async () => {
    try {
      const list = await getAllAudioClips();
      set({ clips: list, isLoaded: true });
    } catch {
      set({ clips: [], isLoaded: true });
    }
  },

  addAudioBlobClip: async ({
    sceneId,
    label,
    characterId,
    startTimeSec,
    effect,
    blob,
  }) => {
    const { durationSec, lipSyncEnvelope } =
      await studioAudioEngine.analyzeAudioBlob(blob);

    const clip: StoredAudioClip = {
      id: makeStudioId('aud'),
      sceneId,
      label: label.trim() || 'Voice Clip',
      characterId,
      startTimeSec: Number(Math.max(0, startTimeSec).toFixed(1)),
      durationSec,
      effect,
      lipSyncEnvelope,
      mimeType: blob.type || 'audio/webm',
      createdAt: Date.now(),
      blob,
    };

    await saveAudioClip(clip);
    set((state) => ({
      clips: [...state.clips, clip].sort((a, b) => a.startTimeSec - b.startTimeSec),
    }));
    return clip;
  },

  updateAudioClip: async (clipId, partial) => {
    const existing = get().clips.find((c) => c.id === clipId);
    if (!existing) return;
    const updated: StoredAudioClip = { ...existing, ...partial };
    await saveAudioClip(updated);
    set((state) => ({
      clips: state.clips
        .map((c) => (c.id === clipId ? updated : c))
        .sort((a, b) => a.startTimeSec - b.startTimeSec),
    }));
  },

  deleteAudioClip: async (clipId) => {
    await deleteAudioClipById(clipId);
    set((state) => ({
      clips: state.clips.filter((c) => c.id !== clipId),
    }));
  },
}));
