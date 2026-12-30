import { create } from 'zustand';
import type {
  CharacterAsset,
  CharacterConsistencyProfile,
  ProceduralCharacterConfig,
} from '../types/character';
import { localStudioRepository } from '../storage/repository';
import {
  createBraveGreenParrotAsset,
  createKhmerToonCharacters,
  createStarterCharacters,
  DEFAULT_CHARACTER_CONFIG,
  generateRandomCharacterConfig,
  KHMER_SAMNANG_ID,
  KIKI_PARROT_ID,
} from '../data/starterCharacters';
import {
  buildCharacterMasterPrompt,
  DEFAULT_CARTOON_STYLE,
  ensureCharacterProfile,
} from '../engine/prompts/promptEngine';

function makeCharId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `char-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function createFreshDraftProfile(
  name: string,
  role: string,
  config: ProceduralCharacterConfig
): CharacterConsistencyProfile {
  return ensureCharacterProfile({
    id: 'draft',
    name,
    role,
    sourceType: 'procedural',
    procedural: config,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
}

interface CharacterStoreState {
  characters: CharacterAsset[];
  isLoaded: boolean;

  /** Currently edited character draft in 3D Character Creator */
  editingCharacterId: string | null;
  draftName: string;
  draftRole: string;
  draftConfig: ProceduralCharacterConfig;
  draftProfile: CharacterConsistencyProfile;

  /** Character selected for preview inside Character Library */
  previewLibraryCharId: string | null;

  loadCharacters: () => Promise<void>;
  startNewCharacter: () => void;
  loadCharacterIntoCreator: (char: CharacterAsset) => void;
  setDraftName: (name: string) => void;
  setDraftRole: (role: string) => void;
  updateDraftConfig: (partial: Partial<ProceduralCharacterConfig>) => void;
  updateDraftProfile: (partial: Partial<CharacterConsistencyProfile>) => void;
  rebuildDraftMasterPrompt: (visualStyle?: string) => void;
  randomizeDraft: () => void;
  saveDraftCharacter: (visualStyle?: string) => Promise<CharacterAsset>;
  toggleLockCharacter: (id: string) => Promise<boolean>;
  duplicateCharacter: (id: string) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  importGlbCharacter: (file: File) => Promise<CharacterAsset>;
  setPreviewLibraryCharId: (id: string | null) => void;
}

const initialDraftConfig = { ...DEFAULT_CHARACTER_CONFIG };
const initialDraftProfile = createFreshDraftProfile(
  'តួអង្គថ្មី',
  'តួអង្គដើម',
  initialDraftConfig
);

export const useCharacterStore = create<CharacterStoreState>((set, get) => ({
  characters: [],
  isLoaded: false,
  editingCharacterId: null,
  draftName: 'តួអង្គថ្មី',
  draftRole: 'តួអង្គដើម',
  draftConfig: initialDraftConfig,
  draftProfile: initialDraftProfile,
  previewLibraryCharId: null,

  loadCharacters: async () => {
    try {
      let list = await localStudioRepository.listCharacters();
      const seededV2 = localStorage.getItem('3dcs-starter-chars-v2');
      const seededKhmerToon = localStorage.getItem('3dcs-khmer-toon-chars-v1');

      if (list.length === 0 && !seededV2) {
        const starters = createStarterCharacters();
        for (const ch of starters) {
          await localStudioRepository.saveCharacter(ch);
        }
        localStorage.setItem('3dcs-starter-chars-v2', '1');
        localStorage.setItem('3dcs-khmer-toon-chars-v1', '1');
        list = starters;
      } else {
        if (!seededV2 && !list.some((c) => c.id === KIKI_PARROT_ID)) {
          const kiki = createBraveGreenParrotAsset();
          await localStudioRepository.saveCharacter(kiki);
          localStorage.setItem('3dcs-starter-chars-v2', '1');
          list = [kiki, ...list];
        }
        if (!seededKhmerToon && !list.some((c) => c.id === KHMER_SAMNANG_ID)) {
          const khmerChars = createKhmerToonCharacters();
          for (const ch of khmerChars) {
            await localStudioRepository.saveCharacter(ch);
          }
          localStorage.setItem('3dcs-khmer-toon-chars-v1', '1');
          list = [...khmerChars, ...list];
        }
      }

      // Normalize consistency profile on all loaded characters
      const normalized = list.map((ch) => ({
        ...ch,
        profile: ensureCharacterProfile(ch),
      }));

      set({
        characters: normalized,
        isLoaded: true,
        previewLibraryCharId: normalized[0]?.id ?? null,
      });
    } catch {
      set({ characters: [], isLoaded: true });
    }
  },

  startNewCharacter: () => {
    const cfg = generateRandomCharacterConfig();
    const prof = createFreshDraftProfile('តួអង្គថ្មី', 'តួអង្គដើម', cfg);
    set({
      editingCharacterId: null,
      draftName: 'តួអង្គថ្មី',
      draftRole: 'តួអង្គដើម',
      draftConfig: cfg,
      draftProfile: prof,
    });
  },

  loadCharacterIntoCreator: (char) => {
    if (char.sourceType !== 'procedural' || !char.procedural) return;
    const prof = ensureCharacterProfile(char);
    set({
      editingCharacterId: char.id,
      draftName: char.name,
      draftRole: char.role,
      draftConfig: { ...char.procedural },
      draftProfile: { ...prof, colorPalette: [...prof.colorPalette] },
    });
  },

  setDraftName: (name) => set({ draftName: name }),
  setDraftRole: (role) => set({ draftRole: role }),

  updateDraftConfig: (partial) =>
    set((state) => {
      const nextConfig = { ...state.draftConfig, ...partial };
      const nextPalette = Array.from(
        new Set([
          nextConfig.skinColor,
          nextConfig.secondaryFurColor,
          nextConfig.outfitPrimaryColor,
          nextConfig.outfitSecondaryColor,
        ])
      );
      return {
        draftConfig: nextConfig,
        draftProfile: {
          ...state.draftProfile,
          colorPalette: nextPalette,
        },
      };
    }),

  updateDraftProfile: (partial) =>
    set((state) => ({
      draftProfile: { ...state.draftProfile, ...partial },
    })),

  rebuildDraftMasterPrompt: (visualStyle = DEFAULT_CARTOON_STYLE) => {
    const { editingCharacterId, draftName, draftRole, draftConfig, draftProfile } = get();
    const tempAsset: CharacterAsset = {
      id: editingCharacterId || 'new-char',
      name: draftName.trim() || 'Character',
      role: draftRole.trim() || 'Hero',
      sourceType: 'procedural',
      procedural: draftConfig,
      profile: draftProfile,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const masterPrompt = buildCharacterMasterPrompt(tempAsset, visualStyle);
    set((state) => ({
      draftProfile: { ...state.draftProfile, masterPrompt },
    }));
  },

  randomizeDraft: () => {
    const cfg = generateRandomCharacterConfig();
    const { draftName, draftRole } = get();
    set({
      draftConfig: cfg,
      draftProfile: createFreshDraftProfile(draftName, draftRole, cfg),
    });
  },

  saveDraftCharacter: async (visualStyle = DEFAULT_CARTOON_STYLE) => {
    const {
      editingCharacterId,
      draftName,
      draftRole,
      draftConfig,
      draftProfile,
      characters,
    } = get();
    const now = Date.now();
    const existing = editingCharacterId
      ? characters.find((c) => c.id === editingCharacterId)
      : undefined;

    const id = existing ? existing.id : makeCharId();
    const cleanName = draftName.trim() || 'តួអង្គ 3D';
    const cleanRole = draftRole.trim() || 'តួអង្គដើម';

    const asset: CharacterAsset = {
      id,
      name: cleanName,
      role: cleanRole,
      sourceType: 'procedural',
      procedural: { ...draftConfig },
      profile: {
        ...draftProfile,
        colorPalette:
          draftProfile.colorPalette.length > 0
            ? [...draftProfile.colorPalette]
            : [draftConfig.skinColor, draftConfig.secondaryFurColor, draftConfig.outfitPrimaryColor],
      },
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };

    if (!asset.profile!.masterPrompt.trim()) {
      asset.profile!.masterPrompt = buildCharacterMasterPrompt(asset, visualStyle);
    }

    await localStudioRepository.saveCharacter(asset);
    set((state) => {
      const others = state.characters.filter((c) => c.id !== asset.id);
      return {
        characters: [asset, ...others],
        editingCharacterId: asset.id,
        draftProfile: { ...asset.profile! },
        previewLibraryCharId: asset.id,
      };
    });
    return asset;
  },

  toggleLockCharacter: async (id) => {
    const char = get().characters.find((c) => c.id === id);
    if (!char) return false;
    const prof = ensureCharacterProfile(char);
    const nextLocked = !prof.isLocked;
    const updated: CharacterAsset = {
      ...char,
      profile: { ...prof, isLocked: nextLocked },
      updatedAt: Date.now(),
    };
    await localStudioRepository.saveCharacter(updated);
    set((state) => ({
      characters: state.characters.map((c) => (c.id === id ? updated : c)),
      draftProfile:
        state.editingCharacterId === id
          ? { ...state.draftProfile, isLocked: nextLocked }
          : state.draftProfile,
    }));
    return nextLocked;
  },

  duplicateCharacter: async (id) => {
    const original = get().characters.find((c) => c.id === id);
    if (!original) return;
    const now = Date.now();
    const prof = ensureCharacterProfile(original);
    const copyId = makeCharId();
    const copy: CharacterAsset = {
      ...original,
      id: copyId,
      name: `${original.name} (Copy)`,
      procedural: original.procedural ? { ...original.procedural } : undefined,
      profile: {
        ...prof,
        isLocked: false,
        colorPalette: [...prof.colorPalette],
      },
      glbBuffer: original.glbBuffer ? original.glbBuffer.slice(0) : undefined,
      createdAt: now,
      updatedAt: now,
    };
    copy.profile!.masterPrompt = buildCharacterMasterPrompt(copy);
    await localStudioRepository.saveCharacter(copy);
    set((state) => ({
      characters: [copy, ...state.characters],
      previewLibraryCharId: copy.id,
    }));
  },

  deleteCharacter: async (id) => {
    await localStudioRepository.deleteCharacter(id);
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
    asset.profile = ensureCharacterProfile(asset);

    await localStudioRepository.saveCharacter(asset);
    set((state) => ({
      characters: [asset, ...state.characters],
      previewLibraryCharId: asset.id,
    }));
    return asset;
  },

  setPreviewLibraryCharId: (id) => set({ previewLibraryCharId: id }),
}));
