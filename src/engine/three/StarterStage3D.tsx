import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type {
  CameraMotionPreset,
  CameraShotPreset,
  RenderVisualMode,
  SceneAudioClipMeta,
  SceneItem,
} from '../../types/project';
import type { CharacterAsset, ProceduralCharacterConfig } from '../../types/character';
import { CartoonCharacter3D } from './CartoonCharacter3D';
import { ImportedGlbCharacter } from './ImportedGlbCharacter';
import { EnvironmentBuilder3D } from './EnvironmentBuilder3D';
import {
  evaluateActorAtTime,
  evaluateLipSyncAtTime,
} from '../animation/keyframeEvaluator';
import { useTimelineStore } from '../../store/useTimelineStore';

export type ViewportMode = 'scene' | 'character-creator' | 'character-library';

interface StarterStage3DProps {
  mode: ViewportMode;
  scene: SceneItem;
  renderStyle?: RenderVisualMode;
  resetTrigger: number;
  draftConfig?: ProceduralCharacterConfig;
  previewCharacter?: CharacterAsset | null;
  castCharacters?: CharacterAsset[];
  sceneAudioClips?: SceneAudioClipMeta[];
  selectedActorCharId?: string | null;
  selectedPropId?: string | null;
  onSelectActor?: (charId: string) => void;
  onSelectProp?: (propId: string) => void;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

const CAMERA_SHOTS: Record<
  CameraShotPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  wide: { pos: [0, 2.35, 5.95], target: [0, 1.05, 0] },
  medium: { pos: [0, 1.75, 4.1], target: [0, 1.1, 0] },
  closeup: { pos: [0, 1.55, 2.55], target: [0, 1.28, 0] },
  'low-angle': { pos: [0.9, 0.88, 4.4], target: [0, 1.25, 0] },
};

function CuteStarMascot() {
  const groupRef = useRef<THREE.Group>(null);
  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.65 : 0.34;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) shape.moveTo(Math.cos(a) * r, -Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, -Math.sin(a) * r);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => () => starGeometry.dispose(), [starGeometry]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = 1.05 + Math.sin(t * 2.1) * 0.12;
      groupRef.current.rotation.y = Math.sin(t * 0.85) * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={[0, 1.05, 0]}>
      <mesh geometry={starGeometry} castShadow>
        <meshStandardMaterial color="#FFD257" roughness={0.45} />
      </mesh>
    </group>
  );
}

function TimelineClockDriver({ durationSec }: { durationSec: number }) {
  useFrame((_, delta) => {
    const { isPlaying, isExporting, currentTimeSec, loop, setCurrentTime, setPlaying } =
      useTimelineStore.getState();
    if (!isPlaying || isExporting) return;
    const next = currentTimeSec + Math.min(delta, 0.1);
    if (next >= durationSec) {
      if (loop) {
        setCurrentTime(0);
      } else {
        setCurrentTime(durationSec);
        setPlaying(false);
      }
    } else {
      setCurrentTime(next);
    }
  });
  return null;
}

function resolveCameraShot(
  cameraShot: CameraShotPreset,
  isKhmerNight: boolean
): { pos: [number, number, number]; target: [number, number, number] } {
  if (isKhmerNight && cameraShot === 'wide') {
    return { pos: [1.55, 2.35, 6.45], target: [-0.12, 1.28, -0.55] };
  }
  if (isKhmerNight && cameraShot === 'medium') {
    return { pos: [1.25, 1.85, 4.35], target: [-0.1, 1.15, -0.25] };
  }
  return CAMERA_SHOTS[cameraShot] ?? CAMERA_SHOTS.wide;
}

function CameraController({
  mode,
  cameraShot,
  cameraMotion,
  durationSec,
  resetTrigger,
  environmentPreset,
}: {
  mode: ViewportMode;
  cameraShot: CameraShotPreset;
  cameraMotion: CameraMotionPreset;
  durationSec: number;
  resetTrigger: number;
  environmentPreset?: string;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const isKhmerNight =
    environmentPreset === 'khmer-funeral-village' ||
    environmentPreset === 'khmer-night-well';

  useEffect(() => {
    if (mode === 'character-creator' || mode === 'character-library') {
      camera.position.set(0.65, 1.55, 3.75);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 1.06, 0);
        controlsRef.current.update();
      }
    } else {
      const shot = resolveCameraShot(cameraShot, isKhmerNight);
      camera.position.set(...shot.pos);
      if (controlsRef.current) {
        controlsRef.current.target.set(...shot.target);
        controlsRef.current.update();
      }
    }
  }, [mode, cameraShot, resetTrigger, camera, isKhmerNight]);

  useFrame(() => {
    if (mode !== 'scene' || cameraMotion === 'static') return;
    const { isPlaying, isExporting, currentTimeSec } = useTimelineStore.getState();
    if (!isPlaying && !isExporting) return;

    const shot = resolveCameraShot(cameraShot, isKhmerNight);
    const progress = Math.min(1, currentTimeSec / Math.max(1, durationSec));
    const [bx, by, bz] = shot.pos;

    if (cameraMotion === 'zoom-in') {
      camera.position.set(
        bx * (1 - progress * 0.25),
        by - progress * 0.2,
        bz - progress * 1.15
      );
    } else if (cameraMotion === 'pan-right') {
      camera.position.set(bx - 1.1 + progress * 2.2, by, bz);
    } else if (cameraMotion === 'orbit-gentle') {
      const baseAngle = Math.atan2(bx, bz);
      const angle = baseAngle - 0.22 + progress * 0.44;
      const radius = Math.hypot(bx, bz) * (1 - progress * 0.14);
      camera.position.set(
        Math.sin(angle) * radius,
        by - progress * 0.12,
        Math.cos(angle) * radius
      );
    }
    camera.lookAt(...shot.target);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.7}
      maxDistance={14}
      maxPolarAngle={Math.PI / 2 - 0.04}
      target={[0, 1.05, 0]}
    />
  );
}

export function StarterStage3D({
  mode,
  scene,
  renderStyle = 'cute-3d',
  resetTrigger,
  draftConfig,
  previewCharacter,
  castCharacters = [],
  sceneAudioClips = [],
  selectedActorCharId,
  selectedPropId,
  onSelectActor,
  onSelectProp,
  onCanvasReady,
}: StarterStage3DProps) {
  const { currentTimeSec, isPlaying, isExporting } = useTimelineStore();
  const isCharacterStudio = mode === 'character-creator' || mode === 'character-library';
  const showSelectionRings = mode === 'scene' && !isExporting && !isPlaying;
  const isKhmerToon = renderStyle === 'khmer-toon-3d';

  return (
    <Canvas
      shadows="percentage"
      dpr={[2, 2.5]}
      camera={{ position: [1.55, 2.35, 6.45], fov: 42 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={({ gl }) => {
        onCanvasReady?.(gl.domElement);
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <TimelineClockDriver durationSec={scene.durationSec} />

      {isCharacterStudio ? (
        <>
          <color attach="background" args={[isKhmerToon ? '#161926' : '#FFF4E8']} />
          <hemisphereLight
            args={[
              isKhmerToon ? '#CBD6F5' : '#ffffff',
              isKhmerToon ? '#231F29' : '#F3DFC8',
              isKhmerToon ? 0.78 : 0.92,
            ]}
          />
          <directionalLight
            position={[3.5, 6.5, 4.8]}
            intensity={isKhmerToon ? 1.3 : 1.45}
            color={isKhmerToon ? '#FFE8C2' : '#FFF6E8'}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight
            position={[-4, 3, -3]}
            intensity={0.5}
            color={isKhmerToon ? '#A482D6' : '#CBE4FF'}
          />

          <mesh position={[0, -0.12, 0]} receiveShadow>
            <cylinderGeometry args={[1.15, 1.3, 0.24, 36]} />
            <meshStandardMaterial color={isKhmerToon ? '#2B2B36' : '#FFFFFF'} roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.25, 0]} receiveShadow>
            <cylinderGeometry args={[1.45, 1.55, 0.08, 36]} />
            <meshStandardMaterial color={isKhmerToon ? '#1D1D26' : '#FFE3CC'} roughness={0.82} />
          </mesh>

          {mode === 'character-creator' && draftConfig && (
            <CartoonCharacter3D
              config={draftConfig}
              position={[0, 0, 0]}
              renderStyle={renderStyle}
            />
          )}

          {mode === 'character-library' && previewCharacter && (
            <>
              {previewCharacter.sourceType === 'procedural' && previewCharacter.procedural && (
                <CartoonCharacter3D
                  key={previewCharacter.id}
                  config={previewCharacter.procedural}
                  position={[0, 0, 0]}
                  renderStyle={renderStyle}
                />
              )}
              {previewCharacter.sourceType === 'glb' && previewCharacter.glbBuffer && (
                <ImportedGlbCharacter
                  key={previewCharacter.id}
                  buffer={previewCharacter.glbBuffer}
                  position={[0, 0, 0]}
                  scale={previewCharacter.glbScale ?? 1}
                />
              )}
            </>
          )}
        </>
      ) : (
        <>
          <EnvironmentBuilder3D
            preset={scene.environmentPreset}
            timeOfDay={scene.timeOfDay}
            propsList={scene.props}
            selectedPropId={showSelectionRings ? selectedPropId ?? null : null}
            onSelectProp={onSelectProp}
            renderStyle={renderStyle}
          />

          {castCharacters.length > 0 ? (
            castCharacters.map((char, idx) => {
              const placement = scene.actors.find((a) => a.characterId === char.id) ?? {
                characterId: char.id,
                x: (idx - (castCharacters.length - 1) / 2) * 1.3,
                y: 0,
                z: 0,
                rotY: 0,
                scale: 1,
                action: 'idle' as const,
                expression: char.procedural?.expression ?? ('happy' as const),
                keyframes: [],
              };

              const useKeyframes = isPlaying || isExporting || currentTimeSec > 0;
              const pose = evaluateActorAtTime(placement, currentTimeSec, useKeyframes);
              const mouthOpen = evaluateLipSyncAtTime(
                char.id,
                sceneAudioClips,
                currentTimeSec,
                isPlaying || isExporting
              );

              if (char.sourceType === 'glb' && char.glbBuffer) {
                return (
                  <ImportedGlbCharacter
                    key={char.id}
                    buffer={char.glbBuffer}
                    position={[pose.x, pose.y, pose.z]}
                    rotation={[0, pose.rotY, 0]}
                    scale={(char.glbScale ?? 0.9) * pose.scale}
                  />
                );
              }
              if (char.procedural) {
                return (
                  <CartoonCharacter3D
                    key={char.id}
                    config={char.procedural}
                    position={[pose.x, pose.y, pose.z]}
                    rotation={[0, pose.rotY, 0]}
                    scale={pose.scale}
                    action={pose.action}
                    expressionOverride={pose.expression}
                    mouthOpen={mouthOpen}
                    timelineSec={isPlaying || isExporting ? currentTimeSec : undefined}
                    isSelected={showSelectionRings && selectedActorCharId === char.id}
                    onSelect={() => onSelectActor?.(char.id)}
                    renderStyle={renderStyle}
                  />
                );
              }
              return null;
            })
          ) : (
            <CuteStarMascot />
          )}
        </>
      )}

      <CameraController
        mode={mode}
        cameraShot={scene.cameraShot}
        cameraMotion={scene.cameraMotion}
        durationSec={scene.durationSec}
        resetTrigger={resetTrigger}
        environmentPreset={scene.environmentPreset}
      />
    </Canvas>
  );
}
