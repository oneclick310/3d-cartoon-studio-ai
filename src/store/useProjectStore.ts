import { create } from 'zustand';
import type {
  ActorActionId,
  ActorKeyframe,
  AppLanguage,
  CartoonProject,
  EnvironmentPresetId,
  ProjectCreateInput,
  PropTypeId,
  SceneActorPlacement,
  SceneItem,
  ScenePropItem,
  StudioModuleId,
} from '../types/project';
import {
  deleteProjectById,
  getAllProjects,
  requestPersistentStorage,
  saveProject,
} from '../storage/db';

const CARD_COLORS = ['#F06548', '#2589F5', '#1EA66D', '#E69516', '#E05688', '#2E9CA6'];

export function makeStudioId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Ensures legacy Phase 1/2 scenes loaded from IndexedDB have all Phase 3-6 defaults */
export function normalizeScene(scene: Partial<SceneItem>, index: number): SceneItem {
  return {
    id: scene.id || makeStudioId('scene'),
    order: scene.order ?? index + 1,
    title: scene.title || `Scene ${index + 1}`,
    durationSec: scene.durationSec ?? 20,
    environmentPreset: scene.environmentPreset ?? 'sunny-meadow',
    timeOfDay: scene.timeOfDay ?? 'day',
    cameraShot: scene.cameraShot ?? 'wide',
    cameraMotion: scene.cameraMotion ?? 'static',
    bgmTrack: scene.bgmTrack ?? 'happy-day',
    bgmVolume: scene.bgmVolume ?? 0.35,
    props: Array.isArray(scene.props) ? scene.props : [],
    actors: Array.isArray(scene.actors) ? scene.actors : [],
    notes: scene.notes ?? '',
  };
}

function normalizeProject(proj: CartoonProject): CartoonProject {
  return {
    ...proj,
    characterIds: Array.isArray(proj.characterIds) ? proj.characterIds : [],
    scenes: (proj.scenes ?? []).map((s, idx) => normalizeScene(s, idx)),
  };
}

function buildDefaultActorPlacement(
  characterId: string,
  index: number,
  total: number
): SceneActorPlacement {
  const spacing = total > 3 ? 1.05 : 1.3;
  const x = Number(((index - (total - 1) / 2) * spacing).toFixed(2));
  return {
    characterId,
    x,
    y: 0,
    z: Number((Math.abs(index - (total - 1) / 2) * 0.18).toFixed(2)),
    rotY: Number((-x * 0.12).toFixed(2)),
    scale: 1,
    action: 'idle',
    expression: 'happy',
    keyframes: [],
  };
}

interface ProjectStoreState {
  projects: CartoonProject[];
  activeProjectId: string | null;
  activeSceneId: string | null;
  activeModule: StudioModuleId;
  selectedActorCharId: string | null;
  selectedPropId: string | null;
  language: AppLanguage;
  isLoading: boolean;
  toastMessage: string | null;

  loadProjects: () => Promise<void>;
  createProject: (input: ProjectCreateInput) => Promise<CartoonProject>;
  duplicateProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  importProject: (project: CartoonProject) => Promise<void>;
  openProject: (id: string) => void;
  closeProject: () => void;
  selectScene: (sceneId: string) => void;
  setSelectedActorCharId: (charId: string | null) => void;
  setSelectedPropId: (propId: string | null) => void;

  addSceneToActiveProject: () => Promise<void>;
  deleteSceneFromActiveProject: (sceneId: string) => Promise<void>;
  updateActiveScene: (partial: Partial<SceneItem>) => Promise<void>;
  replaceActiveProjectScenes: (scenes: SceneItem[], ensureCharIds?: string[]) => Promise<void>;

  addPropToActiveScene: (type: PropTypeId) => Promise<ScenePropItem | null>;
  updatePropInActiveScene: (propId: string, partial: Partial<ScenePropItem>) => Promise<void>;
  deletePropFromActiveScene: (propId: string) => Promise<void>;

  updateActorInActiveScene: (
    characterId: string,
    partial: Partial<SceneActorPlacement>
  ) => Promise<void>;
  addKeyframeForActor: (characterId: string, timeSec: number) => Promise<void>;
  deleteKeyframeForActor: (characterId: string, keyframeId: string) => Promise<void>;

  toggleCharacterInActiveProject: (characterId: string) => Promise<boolean>;
  setActiveModule: (moduleId: StudioModuleId) => void;
  setLanguage: (lang: AppLanguage) => void;
  showToast: (msg: string) => void;
}

let toastTimer: number | null = null;

export const useProjectStore = create<ProjectStoreState>((set, get) => {
  async function commitUpdatedProject(updated: CartoonProject) {
    await saveProject(updated);
    set((state) => ({
      projects: state.projects.map((p) => (p.id === updated.id ? updated : p)),
    }));
  }

  function getActiveProjectAndScene(): {
    project: CartoonProject;
    scene: SceneItem;
  } | null {
    const { activeProjectId, activeSceneId, projects } = get();
    const project = projects.find((p) => p.id === activeProjectId);
    if (!project) return null;
    const scene =
      project.scenes.find((s) => s.id === activeSceneId) ?? project.scenes[0];
    if (!scene) return null;
    return { project, scene };
  }

  return {
    projects: [],
    activeProjectId: null,
    activeSceneId: null,
    activeModule: 'stage',
    selectedActorCharId: null,
    selectedPropId: null,
    language: (localStorage.getItem('3dcs-lang') as AppLanguage) || 'km',
    isLoading: true,
    toastMessage: null,

    showToast: (msg) => {
      if (toastTimer) window.clearTimeout(toastTimer);
      set({ toastMessage: msg });
      toastTimer = window.setTimeout(() => {
        set({ toastMessage: null });
      }, 2800);
    },

    setLanguage: (lang) => {
      localStorage.setItem('3dcs-lang', lang);
      document.documentElement.lang = lang;
      set({ language: lang });
    },

    loadProjects: async () => {
      set({ isLoading: true });
      try {
        await requestPersistentStorage();
        const raw = await getAllProjects();
        const list = raw.map(normalizeProject);
        set({ projects: list, isLoading: false });
      } catch {
        set({ projects: [], isLoading: false });
      }
    },

    createProject: async (input) => {
      const now = Date.now();
      const initialScene = normalizeScene(
        {
          id: makeStudioId('scene'),
          order: 1,
          title: get().language === 'km' ? 'ឈុតទី ១ — បើកឆាក' : 'Scene 1 — Opening',
          durationSec: 20,
          environmentPreset: 'sunny-meadow',
          timeOfDay: 'day',
        },
        0
      );

      const project: CartoonProject = {
        id: makeStudioId('proj'),
        schemaVersion: 2,
        title: input.title.trim(),
        description: input.description.trim(),
        aspectRatio: input.aspectRatio,
        resolution: input.resolution,
        targetMinutes: input.targetMinutes,
        accentColor: CARD_COLORS[get().projects.length % CARD_COLORS.length],
        scenes: [initialScene],
        characterIds: ['starter-mali', 'starter-bobo'],
        createdAt: now,
        updatedAt: now,
      };
      // Pre-place starter cast cleanly on Scene 1 so new users immediately see living characters
      project.scenes[0].actors = project.characterIds.map((cid, idx) =>
        buildDefaultActorPlacement(cid, idx, project.characterIds.length)
      );

      await saveProject(project);
      set((state) => ({
        projects: [project, ...state.projects],
        activeProjectId: project.id,
        activeSceneId: initialScene.id,
        selectedActorCharId: project.characterIds[0] ?? null,
        selectedPropId: null,
        activeModule: 'stage',
      }));
      return project;
    },

    duplicateProject: async (id) => {
      const original = get().projects.find((p) => p.id === id);
      if (!original) return;
      const now = Date.now();
      const copy: CartoonProject = {
        ...original,
        id: makeStudioId('proj'),
        title: `${original.title} (Copy)`,
        scenes: original.scenes.map((s) => ({
          ...s,
          id: makeStudioId('scene'),
          props: s.props.map((pr) => ({ ...pr, id: makeStudioId('prop') })),
          actors: s.actors.map((ac) => ({
            ...ac,
            keyframes: ac.keyframes.map((kf) => ({ ...kf, id: makeStudioId('kf') })),
          })),
        })),
        createdAt: now,
        updatedAt: now,
      };
      await saveProject(copy);
      set((state) => ({ projects: [copy, ...state.projects] }));
    },

    deleteProject: async (id) => {
      await deleteProjectById(id);
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
        activeSceneId: state.activeProjectId === id ? null : state.activeSceneId,
      }));
    },

    importProject: async (project) => {
      const normalized = normalizeProject(project);
      await saveProject(normalized);
      set((state) => ({
        projects: [normalized, ...state.projects],
      }));
    },

    openProject: (id) => {
      const proj = get().projects.find((p) => p.id === id);
      if (!proj) return;
      set({
        activeProjectId: proj.id,
        activeSceneId: proj.scenes[0]?.id ?? null,
        selectedActorCharId: proj.characterIds[0] ?? null,
        selectedPropId: null,
        activeModule: 'stage',
      });
    },

    closeProject: () => {
      set({
        activeProjectId: null,
        activeSceneId: null,
        selectedActorCharId: null,
        selectedPropId: null,
        activeModule: 'stage',
      });
    },

    selectScene: (sceneId) => {
      set({ activeSceneId: sceneId, selectedPropId: null });
    },

    setSelectedActorCharId: (charId) =>
      set({ selectedActorCharId: charId, selectedPropId: null }),

    setSelectedPropId: (propId) =>
      set({ selectedPropId: propId, selectedActorCharId: null }),

    addSceneToActiveProject: async () => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project } = found;

      const nextNum = project.scenes.length + 1;
      const presets: EnvironmentPresetId[] = [
        'sunny-meadow',
        'cozy-village',
        'magic-forest',
        'bedroom-studio',
        'sunny-beach',
        'classroom',
      ];
      const newScene = normalizeScene(
        {
          id: makeStudioId('scene'),
          order: nextNum,
          title: get().language === 'km' ? `ឈុតទី ${nextNum}` : `Scene ${nextNum}`,
          durationSec: 20,
          environmentPreset: presets[(nextNum - 1) % presets.length],
          actors: project.characterIds.map((cid, idx) =>
            buildDefaultActorPlacement(cid, idx, project.characterIds.length)
          ),
        },
        nextNum - 1
      );

      const updated: CartoonProject = {
        ...project,
        scenes: [...project.scenes, newScene],
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
      set({ activeSceneId: newScene.id, selectedPropId: null });
    },

    deleteSceneFromActiveProject: async (sceneId) => {
      const found = getActiveProjectAndScene();
      if (!found || found.project.scenes.length <= 1) return;
      const { project } = found;

      const remaining = project.scenes
        .filter((s) => s.id !== sceneId)
        .map((s, idx) => ({ ...s, order: idx + 1 }));

      const updated: CartoonProject = {
        ...project,
        scenes: remaining,
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
      set((state) => ({
        activeSceneId:
          state.activeSceneId === sceneId ? remaining[0]?.id ?? null : state.activeSceneId,
      }));
    },

    updateActiveScene: async (partial) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project, scene } = found;

      const updatedScene: SceneItem = { ...scene, ...partial };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
    },

    replaceActiveProjectScenes: async (scenes, ensureCharIds) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project } = found;

      const mergedCharIds = ensureCharIds
        ? Array.from(new Set([...project.characterIds, ...ensureCharIds]))
        : project.characterIds;

      const normalized = scenes.map((s, idx) => normalizeScene(s, idx));
      const updated: CartoonProject = {
        ...project,
        characterIds: mergedCharIds,
        scenes: normalized,
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
      set({
        activeSceneId: normalized[0]?.id ?? null,
        selectedActorCharId: mergedCharIds[0] ?? null,
        selectedPropId: null,
      });
    },

    addPropToActiveScene: async (type) => {
      const found = getActiveProjectAndScene();
      if (!found) return null;
      const { project, scene } = found;

      const angle = (scene.props.length * 1.15) % (Math.PI * 2);
      const radius = 1.65 + (scene.props.length % 3) * 0.45;
      const newProp: ScenePropItem = {
        id: makeStudioId('prop'),
        type,
        x: Number((Math.cos(angle) * radius).toFixed(2)),
        y: 0,
        z: Number((-0.8 + Math.sin(angle) * 1.1).toFixed(2)),
        rotY: 0,
        scale: 1,
      };

      const updatedScene: SceneItem = {
        ...scene,
        props: [...scene.props, newProp],
      };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
      set({ selectedPropId: newProp.id, selectedActorCharId: null });
      return newProp;
    },

    updatePropInActiveScene: async (propId, partial) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project, scene } = found;

      const updatedScene: SceneItem = {
        ...scene,
        props: scene.props.map((p) => (p.id === propId ? { ...p, ...partial } : p)),
      };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
    },

    deletePropFromActiveScene: async (propId) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project, scene } = found;

      const updatedScene: SceneItem = {
        ...scene,
        props: scene.props.filter((p) => p.id !== propId),
      };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
      set((state) => ({
        selectedPropId: state.selectedPropId === propId ? null : state.selectedPropId,
      }));
    },

    updateActorInActiveScene: async (characterId, partial) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project, scene } = found;

      const existing = scene.actors.find((a) => a.characterId === characterId);
      const nextActors = existing
        ? scene.actors.map((a) =>
            a.characterId === characterId ? { ...a, ...partial } : a
          )
        : [
            ...scene.actors,
            {
              ...buildDefaultActorPlacement(
                characterId,
                scene.actors.length,
                scene.actors.length + 1
              ),
              ...partial,
            },
          ];

      const updatedScene: SceneItem = { ...scene, actors: nextActors };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
    },

    addKeyframeForActor: async (characterId, timeSec) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project, scene } = found;

      const clampedTime = Number(Math.max(0, Math.min(scene.durationSec, timeSec)).toFixed(1));
      const idx = Math.max(0, project.characterIds.indexOf(characterId));
      const existingActor =
        scene.actors.find((a) => a.characterId === characterId) ??
        buildDefaultActorPlacement(characterId, idx, Math.max(1, project.characterIds.length));

      const newKf: ActorKeyframe = {
        id: makeStudioId('kf'),
        timeSec: clampedTime,
        x: existingActor.x,
        z: existingActor.z,
        rotY: existingActor.rotY,
        action: existingActor.action as ActorActionId,
        expression: existingActor.expression,
      };

      const filtered = existingActor.keyframes.filter(
        (k) => Math.abs(k.timeSec - clampedTime) > 0.15
      );
      const nextKfs = [...filtered, newKf].sort((a, b) => a.timeSec - b.timeSec);

      const nextActors = scene.actors.some((a) => a.characterId === characterId)
        ? scene.actors.map((a) =>
            a.characterId === characterId ? { ...a, keyframes: nextKfs } : a
          )
        : [...scene.actors, { ...existingActor, keyframes: nextKfs }];

      const updatedScene: SceneItem = { ...scene, actors: nextActors };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
    },

    deleteKeyframeForActor: async (characterId, keyframeId) => {
      const found = getActiveProjectAndScene();
      if (!found) return;
      const { project, scene } = found;

      const nextActors = scene.actors.map((a) =>
        a.characterId === characterId
          ? { ...a, keyframes: a.keyframes.filter((k) => k.id !== keyframeId) }
          : a
      );
      const updatedScene: SceneItem = { ...scene, actors: nextActors };
      const updated: CartoonProject = {
        ...project,
        scenes: project.scenes.map((s) => (s.id === scene.id ? updatedScene : s)),
        updatedAt: Date.now(),
      };
      await commitUpdatedProject(updated);
    },

    toggleCharacterInActiveProject: async (characterId) => {
      const { activeProjectId, projects } = get();
      const project = projects.find((p) => p.id === activeProjectId);
      if (!project) return false;

      const exists = project.characterIds.includes(characterId);
      const nextIds = exists
        ? project.characterIds.filter((id) => id !== characterId)
        : [...project.characterIds, characterId];

      // Keep each scene's actors list synchronized cleanly
      const nextScenes = project.scenes.map((scene) => {
        if (exists) {
          return {
            ...scene,
            actors: scene.actors.filter((a) => a.characterId !== characterId),
          };
        }
        const alreadyPlaced = scene.actors.some((a) => a.characterId === characterId);
        if (alreadyPlaced) return scene;
        return {
          ...scene,
          actors: [
            ...scene.actors,
            buildDefaultActorPlacement(characterId, scene.actors.length, nextIds.length),
          ],
        };
      });

      const updated: CartoonProject = {
        ...project,
        characterIds: nextIds,
        scenes: nextScenes,
        updatedAt: Date.now(),
      };

      await commitUpdatedProject(updated);
      if (!exists) {
        set({ selectedActorCharId: characterId });
      }
      return !exists;
    },

    setActiveModule: (moduleId) => set({ activeModule: moduleId }),
  };
});
