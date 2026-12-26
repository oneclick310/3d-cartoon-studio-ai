import type { CharacterExpression } from './character';

export type AspectRatio = '16:9' | '9:16' | '1:1';
export type VideoResolution = '720p' | '1080p';
export type AppLanguage = 'km' | 'en';

export type StudioModuleId =
  | 'stage'
  | 'story'
  | 'character'
  | 'library'
  | 'environment'
  | 'animation'
  | 'audio'
  | 'timeline'
  | 'export';

export type EnvironmentPresetId =
  | 'sunny-meadow'
  | 'cozy-village'
  | 'magic-forest'
  | 'bedroom-studio'
  | 'sunny-beach'
  | 'classroom';

export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';

export type CameraShotPreset = 'wide' | 'medium' | 'closeup' | 'low-angle';
export type CameraMotionPreset = 'static' | 'zoom-in' | 'pan-right' | 'orbit-gentle';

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
  | 'gift-box';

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

export type BgmTrackId = 'none' | 'happy-day' | 'gentle-lullaby' | 'adventure' | 'playful-mystery';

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
  scenes: SceneItem[];
  characterIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ProjectCreateInput {
  title: string;
  description: string;
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  targetMinutes: number;
}

export interface ProjectBackupPayload {
  format: '3d-cartoon-studio-backup';
  schemaVersion: number;
  exportedAt: number;
  project: CartoonProject;
}
