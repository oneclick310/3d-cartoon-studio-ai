import type { CharacterExpression } from '../../types/character';
import type {
  ActorActionId,
  SceneActorPlacement,
  SceneAudioClipMeta,
} from '../../types/project';

export interface EvaluatedActorPose {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  action: ActorActionId;
  expression: CharacterExpression;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function evaluateActorAtTime(
  actor: SceneActorPlacement,
  timeSec: number,
  useKeyframes: boolean
): EvaluatedActorPose {
  const kfs = actor.keyframes;
  if (!useKeyframes || !kfs || kfs.length === 0) {
    return {
      x: actor.x,
      y: actor.y,
      z: actor.z,
      rotY: actor.rotY,
      scale: actor.scale,
      action: actor.action,
      expression: actor.expression,
    };
  }

  if (kfs.length === 1 || timeSec <= kfs[0].timeSec) {
    const first = kfs[0];
    return {
      x: first.x,
      y: actor.y,
      z: first.z,
      rotY: first.rotY,
      scale: actor.scale,
      action: first.action,
      expression: first.expression,
    };
  }

  const last = kfs[kfs.length - 1];
  if (timeSec >= last.timeSec) {
    return {
      x: last.x,
      y: actor.y,
      z: last.z,
      rotY: last.rotY,
      scale: actor.scale,
      action: last.action,
      expression: last.expression,
    };
  }

  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (timeSec >= a.timeSec && timeSec <= b.timeSec) {
      const span = Math.max(0.001, b.timeSec - a.timeSec);
      const rawT = (timeSec - a.timeSec) / span;
      const t = easeInOutCubic(rawT);
      return {
        x: a.x + (b.x - a.x) * t,
        y: actor.y,
        z: a.z + (b.z - a.z) * t,
        rotY: lerpAngle(a.rotY, b.rotY, t),
        scale: actor.scale,
        action: a.action,
        expression: a.expression,
      };
    }
  }

  return {
    x: actor.x,
    y: actor.y,
    z: actor.z,
    rotY: actor.rotY,
    scale: actor.scale,
    action: actor.action,
    expression: actor.expression,
  };
}

/**
 * Evaluates 0..1 mouth openness for a character at the given scene timestamp
 * from recorded/imported voice clips' 20Hz lip-sync amplitude envelopes.
 */
export function evaluateLipSyncAtTime(
  characterId: string,
  sceneClips: SceneAudioClipMeta[],
  timeSec: number,
  isPlayingOrExporting: boolean
): number {
  if (!isPlayingOrExporting) return 0;

  let maxOpen = 0;
  for (const clip of sceneClips) {
    if (clip.characterId !== characterId) continue;
    const localTime = timeSec - clip.startTimeSec;
    if (localTime < 0 || localTime > clip.durationSec) continue;
    if (!clip.lipSyncEnvelope || clip.lipSyncEnvelope.length === 0) continue;

    const sampleIdx = Math.min(
      clip.lipSyncEnvelope.length - 1,
      Math.max(0, Math.floor(localTime * 20))
    );
    const amp = clip.lipSyncEnvelope[sampleIdx] ?? 0;
    if (amp > maxOpen) maxOpen = amp;
  }
  return maxOpen;
}
