import { create } from 'zustand';
import type { CharacterAsset, ProceduralCharacterConfig } from '../types/character';
import {
  deleteCharacterById,
  getAllCharacters,
  saveCharacter,
} from '../storage/db';
import {
  createStarterCharacters,
  DEFAULT_CHARACTER_CONFIG,
  generateRandomCharacterConfig,
} from '../data/starterCharacters';

function makeCharId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `char-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface CharacterStoreState {
  characters: CharacterAsset[];
  isLoaded: boolean;

  /** Currently edited character draft in 3D Character Creator */
  editingCharacterId: string | null;
  draftName: string;
  draftRole: string;
  draftConfig: ProceduralCharacterConfig;

  /** Character selected for preview inside Character Library */
  previewLibraryCharId: string | null;

  loadCharacters: () => Promise<void>;
  startNewCharacter: () => void;
  loadCharacterIntoCreator: (char: CharacterAsset) => void;
  setDraftName: (name: string) => void;
  setDraftRole: (role: string) => void;
  updateDraftConfig: (partial: Partial<ProceduralCharacterConfig>) => void;
  randomizeDraft: () => void;
  saveDraftCharacter: () => Promise<CharacterAsset>;
  duplicateCharacter: (id: string) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  importGlbCharacter: (file: File) => Promise<CharacterAsset>;
  setPreviewLibraryCharId: (id: string | null) => void;
}

export const useCharacterStore = create<CharacterStoreState>((set, get) => ({
  characters: [],
  isLoaded: false,
  editingCharacterId: null,
  draftName: 'តួអង្គថ្មី',
  draftRole: 'មិត្តភក្តិ',
  draftConfig: { ...DEFAULT_CHARACTER_CONFIG },
  previewLibraryCharId: null,

  loadCharacters: async () => {
    try {
      let list = await getAllCharacters();
      const seededFlag = localStorage.getItem('3dcs-starter-chars-v1');
      if (list.length === 0 && !seededFlag) {
        const starters = createStarterCharacters();
        for (const ch of starters) {
          await saveCharacter(ch);
        }
        localStorage.setItem('3dcs-starter-chars-v1', '1');
        list = starters;
      }
      set({
        characters: list,
        isLoaded: true,
        previewLibraryCharId: list[0]?.id ?? null,
      });
    } catch {
      set({ characters: [], isLoaded: true });
    }
  },

  startNewCharacter: () => {
    set({
      editingCharacterId: null,
      draftName: 'តួអង្គថ្មី',
      draftRole: 'តួអង្គដើម',
      draftConfig: generateRandomCharacterConfig(),
    });
  },

  loadCharacterIntoCreator: (char) => {
    if (char.sourceType !== 'procedural' || !char.procedural) return;
    set({
      editingCharacterId: char.id,
      draftName: char.name,
      draftRole: char.role,
      draftConfig: { ...char.procedural },
    });
  },

  setDraftName: (name) => set({ draftName: name }),
  setDraftRole: (role) => set({ draftRole: role }),

  updateDraftConfig: (partial) =>
    set((state) => ({
      draftConfig: { ...state.draftConfig, ...partial },
    })),

  randomizeDraft: () =>
    set({
      draftConfig: generateRandomCharacterConfig(),
    }),

  saveDraftCharacter: async () => {
    const { editingCharacterId, draftName, draftRole, draftConfig, characters } = get();
    const now = Date.now();
    const existing = editingCharacterId
      ? characters.find((c) => c.id === editingCharacterId)
      : undefined;

    const asset: CharacterAsset = {
      id: existing ? existing.id : makeCharId(),
      name: draftName.trim() || 'តួអង្គ 3D',
      role: draftRole.trim() || 'តួអង្គដើម',
      sourceType: 'procedural',
      procedural: { ...draftConfig },
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };

    await saveCharacter(asset);
    set((state) => {
      const others = state.characters.filter((c) => c.id !== asset.id);
      return {
        characters: [asset, ...others],
        editingCharacterId: asset.id,
        previewLibraryCharId: asset.id,
      };
    });
    return asset;
  },

  duplicateCharacter: async (id) => {
    const original = get().characters.find((c) => c.id === id);
    if (!original) return;
    const now = Date.now();
    const copy: CharacterAsset = {
      ...original,
      id: makeCharId(),
      name: `${original.name} (Copy)`,
      procedural: original.procedural ? { ...original.procedural } : undefined,
      glbBuffer: original.glbBuffer ? original.glbBuffer.slice(0) : undefined,
      createdAt: now,
      updatedAt: now,
    };
    await saveCharacter(copy);
    set((state) => ({
      characters: [copy, ...state.characters],
      previewLibraryCharId: copy.id,
    }));
  },

  deleteCharacter: async (id) => {
    await deleteCharacterById(id);
    set((state) => {
      const remaining = state.characters.filter((c) => c.id !== id);
      return {
        characters: remaining,
        editingCharacterId:
          state.editingCharacterId === id ? null : state.editingCharacterId,
        previewLibraryCharId:
          state.previewLibraryCharId === id
            ? remaining[0]?.id ?? null
            : state.previewLibraryCharId,
      };
    });
  },

  importGlbCharacter: async (file) => {
    const MAX_BYTES = 15 * 1024 * 1024; // 15MB safety cap for iPhone Safari RAM
    if (file.size > MAX_BYTES) {
      throw new Error('FILE_TOO_LARGE');
    }
    const buffer = await file.arrayBuffer();
    // Validate GLB binary magic header ('glTF' = 0x46546C67)
    if (buffer.byteLength < 12) {
      throw new Error('INVALID_GLB');
    }
    const header = new DataView(buffer).getUint32(0, true);
    if (header !== 0x46546c67) {
      throw new Error('INVALID_GLB');
    }

    const now = Date.now();
    const baseName = file.name.replace(/\.(glb|gltf)$/i, '') || 'Imported 3D Model';
    const asset: CharacterAsset = {
      id: makeCharId(),
      name: baseName,
      role: 'GLB 3D Model',
      sourceType: 'glb',
      glbFileName: file.name,
      glbSizeBytes: file.size,
      glbBuffer: buffer,
      glbScale: 1,
      createdAt: now,
      updatedAt: now,
    };

    await saveCharacter(asset);
    set((state) => ({
      characters: [asset, ...state.characters],
      previewLibraryCharId: asset.id,
    }));
    return asset;
  },

  setPreviewLibraryCharId: (id) => set({ previewLibraryCharId: id }),
}));
