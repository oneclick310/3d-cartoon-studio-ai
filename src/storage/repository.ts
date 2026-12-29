import type { CharacterAsset } from '../types/character';
import type {
  CartoonProject,
  RenderedSceneRecord,
  StoredAudioClip,
  UploadedMediaAsset,
} from '../types/project';
import {
  clearAllStudioData,
  deleteAudioClipById,
  deleteCharacterById,
  deleteMediaAssetById,
  deleteProjectById,
  deleteRenderedSceneById,
  getAllAudioClips,
  getAllCharacters,
  getAllMediaAssets,
  getAllProjects,
  getAllRenderedScenes,
  saveAudioClip,
  saveCharacter,
  saveMediaAsset,
  saveProject,
  saveRenderedScene,
} from './db';

/**
 * Storage Repository abstraction so local IndexedDB persistence can later be
 * swapped or synchronized with a cloud backend (e.g., Firestore / Supabase)
 * without refactoring UI modules or stores.
 */
export interface StudioStorageRepository {
  readonly driverName: 'indexeddb' | 'cloud';
  listProjects: () => Promise<CartoonProject[]>;
  saveProject: (project: CartoonProject) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  listCharacters: () => Promise<CharacterAsset[]>;
  saveCharacter: (character: CharacterAsset) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  listAudioClips: () => Promise<StoredAudioClip[]>;
  saveAudioClip: (clip: StoredAudioClip) => Promise<void>;
  deleteAudioClip: (id: string) => Promise<void>;
  listMediaAssets: () => Promise<UploadedMediaAsset[]>;
  saveMediaAsset: (asset: UploadedMediaAsset) => Promise<void>;
  deleteMediaAsset: (id: string) => Promise<void>;
  listRenderedScenes: () => Promise<RenderedSceneRecord[]>;
  saveRenderedScene: (record: RenderedSceneRecord) => Promise<void>;
  deleteRenderedScene: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export const localStudioRepository: StudioStorageRepository = {
  driverName: 'indexeddb',
  listProjects: getAllProjects,
  saveProject,
  deleteProject: deleteProjectById,
  listCharacters: getAllCharacters,
  saveCharacter,
  deleteCharacter: deleteCharacterById,
  listAudioClips: getAllAudioClips,
  saveAudioClip,
  deleteAudioClip: deleteAudioClipById,
  listMediaAssets: getAllMediaAssets,
  saveMediaAsset,
  deleteMediaAsset: deleteMediaAssetById,
  listRenderedScenes: getAllRenderedScenes,
  saveRenderedScene,
  deleteRenderedScene: deleteRenderedSceneById,
  clearAll: clearAllStudioData,
};
