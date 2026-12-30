import type { CharacterExpression } from './character';

export type AspectRatio = '16:9' | '9:16' | '1:1';
export type VideoResolution = '720p' | '1080p';
export type AppLanguage = 'km' | 'en';

export type StudioModuleId =
  | 'stage'
  | 'story'
  | 'character'
  | 'library'
  | 'prompts'
  | 'storyboard'
  | 'environment'
  | 'animation'
  | 'audio'
  | 'timeline'
  | 'export';

export type RenderVisualMode = 'cute-3d' | 'khmer-toon-3d';

export type EnvironmentPresetId =
  | 'sunny-meadow'
  | 'cozy-village'
  | 'magic-forest'
  | 'bedroom-studio'
  | 'sunny-beach'
  | 'classroom'
  | 'khmer-funeral-village'
  | 'khmer-night-well';

export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';

export type CameraShotPreset = 'wide' | 'medium' | 'closeup' | 'low-angle';
export type CameraMotionPreset = 'static' | 'zoom-in' | 'pan-right' | 'orbit-gentle';
export type SceneTransitionType = 'cut' | 'fade' | 'dissolve' | 'wipe' | 'zoom';
export type AnimationSpeed = 'slow' | 'normal' | 'dynamic';

export type StoryGenre =
  | 'adventure'
  | 'comedy'
  | 'fantasy'
  | 'family'
  | 'educational'
  | 'animal-stories'
  | 'friendship'
  | 'moral-stories'
  | 'khmer-horror';

export type TargetAudience = 'kids-3-6' | 'kids-7-10' | 'family' | 'youth';
export type StoryStructure = 'three-act' | 'heros-journey' | 'fable-moral' | 'episodic';
export type StoryOutputLanguage = 'km' | 'en' | 'bilingual';

export type StorySectionKey =
  | 'openingHook'
  | 'introduction'
  | 'mainConflict'
  | 'excitingEvents'
  | 'climax'
  | 'ending'
  | 'moralLesson';

export interface BilingualText {
  km: string;
  en: string;
}

export interface ProjectStoryData {
  idea: string;
  titleKm: string;
  titleEn: string;
  genre: StoryGenre;
  targetAudience: TargetAudience;
  outputLanguage: StoryOutputLanguage;
  durationMinutes: number;
  structure: StoryStructure;
  generatedBy: 'demo' | 'gemini' | 'openai-compatible' | 'manual';
  sections: Record<StorySectionKey, BilingualText>;
  updatedAt: number;
}

export interface DialogueLine {
  id: string;
  characterId: string | null;
  characterName: string;
  textKm: string;
  textEn: string;
  emotion: CharacterExpression;
}

export type PropTypeId =
  | 'cottage'
  | 'round-tree'
  | 'pine-tree'
  | 'flowers'
  | 'bench'
  | 'campfire'
  | 'table-set'
  | 'street-lamp'
  | 'rock'
  | 'gift-box'
  | 'loudspeaker-pole'
  | 'khmer-coffin'
  | 'village-well'
  | 'stilt-house'
  | 'tamarind-tree'
  | 'woven-mat';

export type ActorActionId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'wave'
  | 'dance'
  | 'sit'
  | 'talk'
  | 'celebrate';

export type VoiceEffectId = 'normal' | 'cute-kid' | 'chipmunk' | 'deep-giant' | 'robot';

export type BgmTrackId =
  | 'none'
  | 'happy-day'
  | 'gentle-lullaby'
  | 'adventure'
  | 'playful-mystery'
  | 'khmer-horror-drone';

export interface ScenePropItem {
  id: string;
  type: PropTypeId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  color?: string;
}

export interface ActorKeyframe {
  id: string;
  timeSec: number;
  x: number;
  z: number;
  rotY: number;
  action: ActorActionId;
  expression: CharacterExpression;
}

export interface SceneActorPlacement {
  characterId: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  action: ActorActionId;
  expression: CharacterExpression;
  keyframes: ActorKeyframe[];
}

export interface SceneAudioClipMeta {
  id: string;
  sceneId: string;
  label: string;
  characterId: string | null;
  startTimeSec: number;
  durationSec: number;
  effect: VoiceEffectId;
  /** Downsampled 20Hz RMS lip-sync amplitude envelope (0..1) */
  lipSyncEnvelope: number[];
  mimeType: string;
  createdAt: number;
}

export interface StoredAudioClip extends SceneAudioClipMeta {
  blob: Blob;
}

export type UploadedMediaKind = 'image' | 'video' | 'audio';

export interface UploadedMediaAsset {
  id: string;
  projectId: string;
  sceneId: string;
  kind: UploadedMediaKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  blob: Blob;
  createdAt: number;
}

export interface RenderedSceneRecord {
  id: string; // `${projectId}:${sceneId}` or `${projectId}:full`
  projectId: string;
  sceneId: string;
  label: string;
  mimeType: string;
  resolution: VideoResolution;
  aspectRatio: AspectRatio;
  durationSec: number;
  sizeBytes: number;
  blob: Blob;
  createdAt: number;
}

export interface SceneItem {
  id: string;
  order: number;
  title: string;
  durationSec: number;
  environmentPreset: EnvironmentPresetId;
  timeOfDay: TimeOfDay;
  cameraShot: CameraShotPreset;
  cameraMotion: CameraMotionPreset;
  bgmTrack: BgmTrackId;
  bgmVolume: number;
  props: ScenePropItem[];
  actors: SceneActorPlacement[];
  notes: string;
  // Extended AI Production Fields (backward-compatible via normalizeScene)
  location: string;
  characterActions: string;
  facialExpressions: string;
  lighting: string;
  background: string;
  mood: string;
  dialogue: DialogueLine[];
  narrationKm: string;
  narrationEn: string;
  subtitleText: string;
  imagePrompt: string;
  imageNegativePrompt: string;
  videoPrompt: string;
  videoNegativePrompt: string;
  transition: SceneTransitionType;
  animationSpeed: AnimationSpeed;
  environmentalMovement: string;
  /** Optional captured 3D viewport snapshot (lightweight JPEG data URL) */
  snapshotDataUrl?: string;
}

export interface CartoonProject {
  id: string;
  schemaVersion: number;
  title: string;
  description: string;
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  targetMinutes: number;
  accentColor: string;
  visualStyle: string;
  renderStyle?: RenderVisualMode;
  story?: ProjectStoryData;
  scenes: SceneItem[];
  characterIds: string[];
  isSample?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ProjectCreateInput {
  title: string;
  description: string;
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  targetMinutes: number;
  visualStyle?: string;
  renderStyle?: RenderVisualMode;
}

export interface ProjectBackupPayload {
  format: '3d-cartoon-studio-backup';
  schemaVersion: number;
  exportedAt: number;
  project: CartoonProject;
}

export type AiProviderId = 'demo' | 'gemini' | 'openai-compatible';

export interface StudioSettings {
  language: AppLanguage;
  defaultAspectRatio: AspectRatio;
  defaultResolution: VideoResolution;
  defaultVideoDuration: number;
  defaultCartoonStyle: string;
  aiProvider: AiProviderId;
  /** Optional runtime key stored only in user's own browser storage; env vars supported too */
  geminiApiKey: string;
  geminiModel: string;
  customApiBaseUrl: string;
  customApiKey: string;
  customApiModel: string;
  exportIncludeNegativePrompts: boolean;
  exportIncludeSubtitles: boolean;
}
