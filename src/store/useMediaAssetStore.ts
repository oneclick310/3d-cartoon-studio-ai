import { create } from 'zustand';
import type { UploadedMediaAsset, UploadedMediaKind } from '../types/project';
import { localStudioRepository } from '../storage/repository';

const MAX_SIZE_BY_KIND: Record<UploadedMediaKind, number> = {
  image: 15 * 1024 * 1024, // 15 MB
  audio: 30 * 1024 * 1024, // 30 MB
  video: 120 * 1024 * 1024, // 120 MB
};

const ALLOWED_PREFIX_BY_KIND: Record<UploadedMediaKind, string> = {
  image: 'image/',
  audio: 'audio/',
  video: 'video/',
};

const objectUrlCache = new Map<string, string>();

export function getMediaObjectUrl(asset: UploadedMediaAsset): string {
  const existing = objectUrlCache.get(asset.id);
  if (existing) return existing;
  const created = URL.createObjectURL(asset.blob);
  objectUrlCache.set(asset.id, created);
  return created;
}

function revokeMediaObjectUrl(id: string): void {
  const existing = objectUrlCache.get(id);
  if (existing) {
    URL.revokeObjectURL(existing);
    objectUrlCache.delete(id);
  }
}

function makeMediaId(kind: UploadedMediaKind): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${kind}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface MediaAssetStoreState {
  assets: UploadedMediaAsset[];
  renderedCount: number;
  isLoaded: boolean;
  loadMediaAssets: () => Promise<void>;
  refreshRenderedCount: () => Promise<void>;
  uploadSceneMedia: (params: {
    projectId: string;
    sceneId: string;
    kind: UploadedMediaKind;
    file: File;
  }) => Promise<UploadedMediaAsset>;
  deleteMediaAsset: (id: string) => Promise<void>;
}

export const useMediaAssetStore = create<MediaAssetStoreState>((set) => ({
  assets: [],
  renderedCount: 0,
  isLoaded: false,

  loadMediaAssets: async () => {
    try {
      const [assets, renders] = await Promise.all([
        localStudioRepository.listMediaAssets(),
        localStudioRepository.listRenderedScenes(),
      ]);
      set({ assets, renderedCount: renders.length, isLoaded: true });
    } catch {
      set({ assets: [], renderedCount: 0, isLoaded: true });
    }
  },

  refreshRenderedCount: async () => {
    try {
      const renders = await localStudioRepository.listRenderedScenes();
      set({ renderedCount: renders.length });
    } catch {
      // Ignore
    }
  },

  uploadSceneMedia: async ({ projectId, sceneId, kind, file }) => {
    const maxBytes = MAX_SIZE_BY_KIND[kind];
    if (file.size === 0) {
      throw new Error('EMPTY_FILE');
    }
    if (file.size > maxBytes) {
      throw new Error('FILE_TOO_LARGE');
    }
    const requiredPrefix = ALLOWED_PREFIX_BY_KIND[kind];
    if (file.type && !file.type.startsWith(requiredPrefix)) {
      throw new Error('INVALID_FILE_TYPE');
    }

    const asset: UploadedMediaAsset = {
      id: makeMediaId(kind),
      projectId,
      sceneId,
      kind,
      fileName: file.name,
      mimeType: file.type || `${requiredPrefix}octet-stream`,
      sizeBytes: file.size,
      blob: file,
      createdAt: Date.now(),
    };

    await localStudioRepository.saveMediaAsset(asset);
    set((state) => ({ assets: [asset, ...state.assets] }));
    return asset;
  },

  deleteMediaAsset: async (id) => {
    await localStudioRepository.deleteMediaAsset(id);
    revokeMediaObjectUrl(id);
    set((state) => ({
      assets: state.assets.filter((a) => a.id !== id),
    }));
  },
}));
