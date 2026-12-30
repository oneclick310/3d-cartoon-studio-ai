import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getStudioTextures } from './proceduralTextures';
import type { CharacterExpression, ProceduralCharacterConfig } from '../../types/character';
import type { ActorActionId, RenderVisualMode } from '../../types/project';

interface CartoonCharacter3DProps {
  config: ProceduralCharacterConfig;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  action?: ActorActionId;
  expressionOverride?: CharacterExpression;
  /** Live 0..1 mouth openness driven by Web Audio Lip-Sync */
  mouthOpen?: number;
  /** Optional deterministic timeline clock in seconds */
  timelineSec?: number;
  isSelected?: boolean;
  onSelect?: () => void;
  animateIdle?: boolean;
  renderStyle?: RenderVisualMode;
}

export function CartoonCharacter3D({
  config,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  action = 'idle',
  expressionOverride,
  mouthOpen = 0,
  timelineSec,
  isSelected = false,
  onSelect,
  animateIdle = true,
  renderStyle = 'cute-3d',
}: CartoonCharacter3DProps) {
  const isToon = renderStyle === 'khmer-toon-3d';
  const tex = useMemo(() => getStudioTextures(), []);
  const outlineColor = '#120F17';
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const earsRef = useRef<THREE.Group>(null);

  // Deterministic phase offset derived from config to keep render pure
  const phaseOffset =
    (config.headScale * 3.1 + config.bodyWidth * 2.3 + config.skinColor.charCodeAt(1) * 0.17) %
    (Math.PI * 2);
  const activeExpression = expressionOverride ?? config.expression;

  useFrame((state) => {
    if (!animateIdle) return;
    const t =
      typeof timelineSec === 'number'
        ? timelineSec
        : state.clock.getElapsedTime() + phaseOffset;

    let bounceY = Math.sin(t * 2.2) * 0.024;
    let torsoTiltX = 0;
    let torsoTiltZ = 0;
    let headNodX = 0;
    let headTiltZ = Math.sin(t * 1.1) * 0.04;
    let headYawY = Math.sin(t * 0.75) * 0.07;
    let leftArmX = 0;
    let rightArmX = 0;
    let leftArmZ = 0.24 + Math.sin(t * 2.2) * 0.05;
    let rightArmZ = -0.24 - Math.sin(t * 2.2) * 0.05;
    let leftLegX = 0;
    let rightLegX = 0;

    switch (action) {
      case 'walk': {
        const w = t * 5.8;
        bounceY = Math.abs(Math.sin(w)) * 0.075;
        leftLegX = Math.sin(w) * 0.55;
        rightLegX = -Math.sin(w) * 0.55;
        leftArmX = -Math.sin(w) * 0.45;
        rightArmX = Math.sin(w) * 0.45;
        torsoTiltZ = Math.sin(w) * 0.06;
        break;
      }
      case 'run': {
        const r = t * 10.5;
        bounceY = Math.abs(Math.sin(r)) * 0.14;
        torsoTiltX = 0.18;
        leftLegX = Math.sin(r) * 0.9;
        rightLegX = -Math.sin(r) * 0.9;
        leftArmX = -Math.sin(r) * 0.85;
        rightArmX = Math.sin(r) * 0.85;
        break;
      }
      case 'jump': {
        const j = Math.abs(Math.sin(t * 4.2));
        bounceY = j * 0.48;
        leftArmZ = 0.24 + j * 1.85;
        rightArmZ = -0.24 - j * 1.85;
        leftLegX = -j * 0.35;
        rightLegX = -j * 0.35;
        break;
      }
      case 'wave': {
        rightArmZ = -2.45 + Math.sin(t * 9.5) * 0.35;
        rightArmX = -0.2;
        headTiltZ = 0.12 + Math.sin(t * 4) * 0.04;
        break;
      }
      case 'dance': {
        const d = t * 6.5;
        bounceY = Math.abs(Math.sin(d)) * 0.12;
        torsoTiltZ = Math.sin(d * 0.5) * 0.16;
        leftArmZ = 1.45 + Math.sin(d) * 0.55;
        rightArmZ = -1.45 + Math.sin(d) * 0.55;
        leftLegX = Math.sin(d) * 0.28;
        rightLegX = -Math.sin(d) * 0.28;
        headYawY = Math.sin(d * 0.5) * 0.22;
        break;
      }
      case 'sit': {
        bounceY = -0.22;
        leftLegX = -1.35;
        rightLegX = -1.35;
        leftArmX = -0.35;
        rightArmX = -0.35;
        break;
      }
      case 'talk': {
        const tk = t * 4.8;
        headNodX = Math.sin(tk) * 0.08;
        leftArmX = -0.45 + Math.sin(tk * 0.7) * 0.22;
        rightArmX = -0.45 + Math.cos(tk * 0.8) * 0.22;
        leftArmZ = 0.45;
        rightArmZ = -0.45;
        break;
      }
      case 'celebrate': {
        const c = t * 7.5;
        bounceY = Math.abs(Math.sin(c)) * 0.26;
        leftArmZ = 2.65 + Math.sin(c * 2) * 0.18;
        rightArmZ = -2.65 - Math.sin(c * 2) * 0.18;
        headTiltZ = Math.sin(c) * 0.12;
        break;
      }
      default:
        break;
    }

    if (rootRef.current) {
      rootRef.current.position.y = position[1] + bounceY;
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.x = torsoTiltX;
      torsoRef.current.rotation.z = torsoTiltZ;
    }
    if (headRef.current) {
      headRef.current.rotation.x = headNodX;
      headRef.current.rotation.z = headTiltZ;
      headRef.current.rotation.y = headYawY;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = leftArmX;
      leftArmRef.current.rotation.z = leftArmZ;
      rightArmRef.current.rotation.x = rightArmX;
      rightArmRef.current.rotation.z = rightArmZ;
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = leftLegX;
      rightLegRef.current.rotation.x = rightLegX;
    }
    if (earsRef.current && config.species === 'bunny') {
      earsRef.current.rotation.z = Math.sin(t * 2.8) * 0.06;
    }

    const blinkCycle = Math.abs(t) % 3.5;
    const eyeScaleY = blinkCycle > 3.36 ? 0.1 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }
  });

  const bodyH = config.bodyHeight;
  const bodyW = config.bodyWidth;
  const headS = config.headScale;

  const legHeight = 0.42 * bodyH;
  const torsoHeight = 0.54 * bodyH;
  const torsoY = legHeight + torsoHeight * 0.5 + 0.08;
  const headY = legHeight + torsoHeight + 0.36 * headS + 0.04;

  const browConfig = (() => {
    switch (activeExpression) {
      case 'angry':
        return { leftRot: -0.34, rightRot: 0.34, y: 0.2 };
      case 'sad':
      case 'shy':
        return { leftRot: 0.24, rightRot: -0.24, y: 0.22 };
      case 'surprised':
      case 'excited':
        return { leftRot: 0.08, rightRot: -0.08, y: 0.26 };
      default:
        return { leftRot: 0.05, rightRot: -0.05, y: 0.23 };
    }
  })();

  const isRobot = config.species === 'robot';
  const skinRoughness = isRobot ? 0.28 : 0.55;
  const skinMetalness = isRobot ? 0.22 : 0.02;

  // When 'talk' action is active with no voice clip, gently animate mouth too
  const effectiveMouthOpen =
    mouthOpen > 0.05 ? mouthOpen : action === 'talk' ? 0.45 : 0;

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Selection Ring in Scene Editor */}
      {isSelected && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.52, 28]} />
          <meshBasicMaterial color="#F06548" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* ================= LEGS & SHOES (Pivoted at hips for walk/run/sit) ================= */}
      {[-0.14 * bodyW, 0.14 * bodyW].map((legX, idx) => (
        <group
          key={idx}
          ref={idx === 0 ? leftLegRef : rightLegRef}
          position={[legX, legHeight + 0.08, 0]}
        >
          <mesh position={[0, -legHeight * 0.5, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.09 * bodyW, Math.max(0.12, legHeight - 0.14), 8, 14]} />
            <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.68} />
            {isToon && <Outlines thickness={0.016} color={outlineColor} />}
          </mesh>
          <mesh position={[0, -legHeight - 0.01, 0.055]} castShadow receiveShadow>
            <sphereGeometry args={[0.115 * bodyW, 16, 14]} />
            <meshStandardMaterial color={config.shoeColor} roughness={0.5} />
            {isToon && <Outlines thickness={0.014} color={outlineColor} />}
          </mesh>
          {!isToon && (
            <mesh position={[0, -legHeight - 0.055, 0.055]} receiveShadow>
              <cylinderGeometry args={[0.105 * bodyW, 0.115 * bodyW, 0.04, 16]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
            </mesh>
          )}
        </group>
      ))}

      {/* ================= TORSO & OUTFIT ================= */}
      <group ref={torsoRef} position={[0, torsoY, 0]}>
        <mesh castShadow receiveShadow scale={[bodyW, 1, bodyW * 0.9]}>
          <capsuleGeometry args={[0.25, Math.max(0.14, torsoHeight - 0.28), 10, 18]} />
          <meshStandardMaterial
            color={
              config.species === 'parrot' || config.species === 'bird'
                ? config.skinColor
                : config.outfitPrimaryColor
            }
            roughness={0.62}
          />
          {isToon && <Outlines thickness={0.016} color={outlineColor} />}
        </mesh>

        {/* Slim neck in Khmer Toon 3D mode (matches reference silhouette) */}
        {isToon && config.species === 'human' && (
          <mesh position={[0, torsoHeight * 0.54, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.088, 0.16, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.58} />
            <Outlines thickness={0.014} color={outlineColor} />
          </mesh>
        )}

        {/* Parrot & Bird bright chest belly patch + layered tail feathers */}
        {(config.species === 'parrot' || config.species === 'bird') && (
          <>
            <mesh position={[0, -0.02, 0.14 * bodyW]} scale={[bodyW * 0.86, 0.92, bodyW * 0.72]} castShadow>
              <sphereGeometry args={[0.22, 18, 16]} />
              <meshStandardMaterial color={config.secondaryFurColor} roughness={0.58} />
            </mesh>
            {/* Tail feathers */}
            <group position={[0, -0.18, -0.26 * bodyW]} rotation={[0.55, 0, 0]}>
              {[-0.07, 0, 0.07].map((tx, idx) => (
                <mesh key={idx} position={[tx, -0.05, -0.04]} rotation={[0.15, 0, tx * 1.4]} castShadow>
                  <capsuleGeometry args={[0.042, 0.28, 6, 10]} />
                  <meshStandardMaterial
                    color={idx === 1 ? config.secondaryFurColor : config.skinColor}
                    roughness={0.55}
                  />
                  {isToon && <Outlines thickness={0.014} color={outlineColor} />}
                </mesh>
              ))}
            </group>
          </>
        )}

        {/* Traditional Khmer Funeral White Button Shirt with 3D Collar */}
        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'khmer-funeral-white' && (
          <>
            <mesh position={[0, torsoHeight * 0.44, 0.04]} rotation={[Math.PI / 2 + 0.12, 0, 0]} castShadow>
              <torusGeometry args={[0.145 * bodyW, 0.036, 10, 18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.48} />
              {isToon && <Outlines thickness={0.012} color={outlineColor} />}
            </mesh>
            {[0.14, 0.04, -0.06, -0.16].map((by, i) => (
              <mesh key={i} position={[0, by, 0.232 * bodyW]}>
                <sphereGeometry args={[0.017, 10, 10]} />
                <meshStandardMaterial color="#23252C" roughness={0.35} />
              </mesh>
            ))}
          </>
        )}

        {/* Traditional Khmer Checkered Krama Scarf draped smoothly with 3D woven texture */}
        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'khmer-krama' && (
          <group position={[0, 0.04, 0.16 * bodyW]}>
            {[-0.12 * bodyW, 0.12 * bodyW].map((kx, sideIdx) => (
              <mesh
                key={sideIdx}
                position={[kx, -0.02, 0.065]}
                rotation={[0.08, sideIdx === 0 ? 0.14 : -0.14, 0]}
                castShadow
              >
                <boxGeometry args={[0.105, 0.48, 0.045]} />
                <meshStandardMaterial map={tex.kramaCloth} roughness={0.68} />
                {isToon && <Outlines thickness={0.012} color={outlineColor} />}
              </mesh>
            ))}
            <mesh position={[0, 0.24, -0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.155 * bodyW, 0.048, 12, 22]} />
              <meshStandardMaterial map={tex.kramaCloth} roughness={0.68} />
              {isToon && <Outlines thickness={0.012} color={outlineColor} />}
            </mesh>
          </group>
        )}

        {/* Traditional Khmer Long Dark Sampot Skirt */}
        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'khmer-sampot' && (
          <mesh position={[0, -legHeight * 0.65 - 0.1, 0]} castShadow receiveShadow scale={[bodyW, 1, bodyW * 0.92]}>
            <cylinderGeometry args={[0.23, 0.28, legHeight * 1.1 + 0.18, 18]} />
            <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.78} />
            {isToon && <Outlines thickness={0.016} color={outlineColor} />}
          </mesh>
        )}

        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'overalls' && (
          <>
            <mesh position={[0, -0.08, 0]} castShadow scale={[bodyW * 1.03, 1, bodyW * 0.94]}>
              <cylinderGeometry args={[0.255, 0.27, torsoHeight * 0.55, 18]} />
              <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.68} />
              {isToon && <Outlines thickness={0.014} color={outlineColor} />}
            </mesh>
            <mesh position={[0, 0.06, 0.2 * bodyW]} castShadow>
              <boxGeometry args={[0.22 * bodyW, 0.2, 0.06]} />
              <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.68} />
            </mesh>
            {[-0.07 * bodyW, 0.07 * bodyW].map((bx, i) => (
              <mesh key={i} position={[bx, 0.12, 0.235 * bodyW]}>
                <sphereGeometry args={[0.026, 10, 10]} />
                <meshStandardMaterial color="#FFD257" roughness={0.3} metalness={0.2} />
              </mesh>
            ))}
          </>
        )}

        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'dress-tunic' && (
          <mesh position={[0, -0.14, 0]} castShadow receiveShadow scale={[bodyW, 1, bodyW * 0.95]}>
            <coneGeometry args={[0.37, 0.42, 22]} />
            <meshStandardMaterial color={config.outfitPrimaryColor} roughness={0.62} />
            {isToon && <Outlines thickness={0.014} color={outlineColor} />}
          </mesh>
        )}

        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'hoodie' && (
          <>
            <mesh position={[0, torsoHeight * 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.17 * bodyW, 0.055, 12, 20]} />
              <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.07, 0.21 * bodyW]} castShadow>
              <boxGeometry args={[0.24 * bodyW, 0.14, 0.06]} />
              <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.72} />
            </mesh>
          </>
        )}

        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'explorer-vest' && (
          <>
            {[-0.14 * bodyW, 0.14 * bodyW].map((vx, i) => (
              <mesh key={i} position={[vx, 0.02, 0.14 * bodyW]} castShadow>
                <boxGeometry args={[0.15 * bodyW, torsoHeight * 0.72, 0.16 * bodyW]} />
                <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.7} />
              </mesh>
            ))}
            <mesh position={[0, torsoHeight * 0.44, 0.05]} rotation={[Math.PI / 2 + 0.15, 0, 0]}>
              <torusGeometry args={[0.15 * bodyW, 0.042, 10, 18]} />
              <meshStandardMaterial color="#FFD257" roughness={0.55} />
            </mesh>
          </>
        )}

        {config.species !== 'parrot' && config.species !== 'bird' && config.outfitStyle === 'tshirt-shorts' && (
          <mesh position={[0, -0.16, 0]} castShadow scale={[bodyW * 1.02, 1, bodyW * 0.92]}>
            <cylinderGeometry args={[0.255, 0.265, 0.2, 18]} />
            <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.68} />
          </mesh>
        )}

        {config.hasBackpack && (
          <group position={[0, 0.02, -0.27 * bodyW]}>
            <mesh castShadow>
              <boxGeometry args={[0.32 * bodyW, 0.34, 0.16]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.05, -0.09]} castShadow>
              <boxGeometry args={[0.22 * bodyW, 0.14, 0.06]} />
              <meshStandardMaterial color={config.outfitSecondaryColor} roughness={0.6} />
            </mesh>
          </group>
        )}

        {config.species === 'bunny' && (
          <mesh position={[0, -0.15, -0.25 * bodyW]} castShadow>
            <sphereGeometry args={[0.11, 14, 14]} />
            <meshStandardMaterial color={config.secondaryFurColor} roughness={0.85} />
          </mesh>
        )}
        {config.species === 'bear' && (
          <mesh position={[0, -0.16, -0.23 * bodyW]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.75} />
          </mesh>
        )}
        {config.species === 'cat' && (
          <mesh position={[0, -0.12, -0.28 * bodyW]} rotation={[0.7, 0, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.32, 8, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.65} />
          </mesh>
        )}
        {config.species === 'dog' && (
          <mesh position={[0, -0.1, -0.27 * bodyW]} rotation={[0.9, 0, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.24, 8, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.65} />
          </mesh>
        )}
        {config.species === 'fantasy' && (
          <>
            {/* Cute mini fairy/dragon wings */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.24 * bodyW, 0.08, -0.26 * bodyW]}
                rotation={[0.2, side * -0.45, side * 0.35]}
                scale={[1.2, 0.9, 0.28]}
                castShadow
              >
                <sphereGeometry args={[0.16, 14, 12]} />
                <meshStandardMaterial
                  color={config.secondaryFurColor}
                  emissive={config.secondaryFurColor}
                  emissiveIntensity={0.18}
                  roughness={0.35}
                />
              </mesh>
            ))}
            <mesh position={[0, -0.12, -0.29 * bodyW]} rotation={[0.75, 0, 0]} castShadow>
              <capsuleGeometry args={[0.05, 0.3, 8, 12]} />
              <meshStandardMaterial color={config.skinColor} roughness={0.5} />
            </mesh>
          </>
        )}

        {/* ================= ARMS / WINGS ================= */}
        <group ref={leftArmRef} position={[-0.3 * bodyW, torsoHeight * 0.28, 0]} rotation={[0, 0, 0.24]}>
          {config.species === 'parrot' || config.species === 'bird' ? (
            <mesh position={[-0.04, -0.15, -0.02]} rotation={[0, 0, 0.16]} scale={[0.75, 1.2, 1.15]} castShadow>
              <capsuleGeometry args={[0.1, 0.26, 8, 14]} />
              <meshStandardMaterial color={config.skinColor} roughness={0.55} />
              {isToon && <Outlines thickness={0.014} color={outlineColor} />}
            </mesh>
          ) : (
            <>
              <mesh position={[0, -0.14, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.2, 8, 12]} />
                <meshStandardMaterial color={config.outfitPrimaryColor} roughness={0.62} />
                {isToon && <Outlines thickness={0.014} color={outlineColor} />}
              </mesh>
              <mesh position={[0, -0.3, 0]} castShadow>
                <sphereGeometry args={[0.082, 14, 14]} />
                <meshStandardMaterial
                  color={config.skinColor}
                  roughness={skinRoughness}
                  metalness={skinMetalness}
                />
                {isToon && <Outlines thickness={0.014} color={outlineColor} />}
              </mesh>
            </>
          )}
        </group>

        <group ref={rightArmRef} position={[0.3 * bodyW, torsoHeight * 0.28, 0]} rotation={[0, 0, -0.24]}>
          {config.species === 'parrot' || config.species === 'bird' ? (
            <mesh position={[0.04, -0.15, -0.02]} rotation={[0, 0, -0.16]} scale={[0.75, 1.2, 1.15]} castShadow>
              <capsuleGeometry args={[0.1, 0.26, 8, 14]} />
              <meshStandardMaterial color={config.skinColor} roughness={0.55} />
              {isToon && <Outlines thickness={0.014} color={outlineColor} />}
            </mesh>
          ) : (
            <>
              <mesh position={[0, -0.14, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.2, 8, 12]} />
                <meshStandardMaterial color={config.outfitPrimaryColor} roughness={0.62} />
                {isToon && <Outlines thickness={0.014} color={outlineColor} />}
              </mesh>
              <mesh position={[0, -0.3, 0]} castShadow>
                <sphereGeometry args={[0.082, 14, 14]} />
                <meshStandardMaterial
                  color={config.skinColor}
                  roughness={skinRoughness}
                  metalness={skinMetalness}
                />
                {isToon && <Outlines thickness={0.014} color={outlineColor} />}
              </mesh>
            </>
          )}
        </group>
      </group>

      {/* ================= HEAD & FACE ================= */}
      <group ref={headRef} position={[0, headY, 0]} scale={headS}>
        <mesh
          castShadow
          receiveShadow
          scale={isToon && config.species === 'human' ? [0.92, 1.14, 0.92] : [1.04, 0.97, 1]}
        >
          <sphereGeometry args={[0.38, 32, 28]} />
          <meshStandardMaterial
            color={config.skinColor}
            roughness={isToon ? 0.44 : skinRoughness}
            metalness={skinMetalness}
          />
          {isToon && <Outlines thickness={0.017} color={outlineColor} />}
        </mesh>

        {/* Sculpted 3D cartoon nose for richer 3/4 facial depth */}
        {config.species === 'human' && (
          <mesh position={[0, -0.04, 0.355]} scale={[1.05, 0.88, 1.15]} castShadow>
            <sphereGeometry args={[0.042, 14, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.44} />
          </mesh>
        )}

        <group ref={earsRef}>
          {config.species === 'human' && (
            <>
              {[-0.36, 0.36].map((ex, i) => (
                <mesh key={i} position={[ex, -0.02, -0.02]} castShadow>
                  <sphereGeometry args={[0.078, 16, 16]} />
                  <meshStandardMaterial color={config.skinColor} roughness={0.46} />
                  {isToon && <Outlines thickness={0.012} color={outlineColor} />}
                </mesh>
              ))}
            </>
          )}

          {config.species === 'bunny' && (
            <>
              {[-0.17, 0.17].map((ex, i) => (
                <group
                  key={i}
                  position={[ex, 0.48, -0.02]}
                  rotation={[0.05, 0, i === 0 ? 0.14 : -0.14]}
                >
                  <mesh castShadow>
                    <capsuleGeometry args={[0.095, 0.34, 8, 14]} />
                    <meshStandardMaterial color={config.skinColor} roughness={0.6} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.055]}>
                    <capsuleGeometry args={[0.055, 0.24, 6, 12]} />
                    <meshStandardMaterial color={config.secondaryFurColor} roughness={0.65} />
                  </mesh>
                </group>
              ))}
            </>
          )}

          {config.species === 'bear' && (
            <>
              {[-0.27, 0.27].map((ex, i) => (
                <group key={i} position={[ex, 0.3, -0.03]}>
                  <mesh castShadow>
                    <sphereGeometry args={[0.125, 16, 16]} />
                    <meshStandardMaterial color={config.skinColor} roughness={0.62} />
                  </mesh>
                  <mesh position={[0, 0, 0.065]}>
                    <sphereGeometry args={[0.075, 14, 14]} />
                    <meshStandardMaterial color={config.secondaryFurColor} roughness={0.65} />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, -0.08, 0.34]} scale={[1.15, 0.85, 0.8]}>
                <sphereGeometry args={[0.12, 16, 14]} />
                <meshStandardMaterial color={config.secondaryFurColor} roughness={0.65} />
              </mesh>
            </>
          )}

          {config.species === 'cat' && (
            <>
              {[-0.24, 0.24].map((ex, i) => (
                <group
                  key={i}
                  position={[ex, 0.32, -0.02]}
                  rotation={[0, 0, i === 0 ? 0.26 : -0.26]}
                >
                  <mesh castShadow>
                    <coneGeometry args={[0.13, 0.26, 14]} />
                    <meshStandardMaterial color={config.skinColor} roughness={0.6} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.045]}>
                    <coneGeometry args={[0.075, 0.16, 12]} />
                    <meshStandardMaterial color={config.secondaryFurColor} roughness={0.65} />
                  </mesh>
                </group>
              ))}
              {[-1, 1].map((side) => (
                <group key={side}>
                  <mesh position={[side * 0.29, -0.04, 0.27]} rotation={[0, 0, side * 0.12]}>
                    <boxGeometry args={[0.16, 0.012, 0.012]} />
                    <meshStandardMaterial color="#4A4440" />
                  </mesh>
                  <mesh position={[side * 0.28, -0.09, 0.27]} rotation={[0, 0, -side * 0.12]}>
                    <boxGeometry args={[0.15, 0.012, 0.012]} />
                    <meshStandardMaterial color="#4A4440" />
                  </mesh>
                </group>
              ))}
            </>
          )}

          {config.species === 'parrot' && (
            <>
              {/* Adorable parrot feather crest on top of head */}
              <mesh position={[0, 0.43, 0.04]} rotation={[-0.25, 0, 0]} castShadow>
                <capsuleGeometry args={[0.045, 0.14, 6, 10]} />
                <meshStandardMaterial color={config.skinColor} roughness={0.55} />
              </mesh>
              <mesh position={[-0.06, 0.4, -0.02]} rotation={[-0.35, 0, 0.28]} castShadow>
                <capsuleGeometry args={[0.036, 0.11, 6, 10]} />
                <meshStandardMaterial color={config.secondaryFurColor} roughness={0.55} />
              </mesh>
              <mesh position={[0.06, 0.4, -0.02]} rotation={[-0.35, 0, -0.28]} castShadow>
                <capsuleGeometry args={[0.036, 0.11, 6, 10]} />
                <meshStandardMaterial color={config.secondaryFurColor} roughness={0.55} />
              </mesh>
            </>
          )}

          {config.species === 'bird' && (
            <mesh position={[0, 0.42, 0.02]} rotation={[-0.2, 0, 0]} castShadow>
              <coneGeometry args={[0.075, 0.18, 12]} />
              <meshStandardMaterial color={config.skinColor} roughness={0.58} />
            </mesh>
          )}

          {config.species === 'dog' && (
            <>
              {[-0.37, 0.37].map((ex, i) => (
                <mesh
                  key={i}
                  position={[ex, 0.02, -0.02]}
                  rotation={[0.08, 0, i === 0 ? 0.24 : -0.24]}
                  castShadow
                >
                  <capsuleGeometry args={[0.09, 0.26, 8, 14]} />
                  <meshStandardMaterial color={config.secondaryFurColor} roughness={0.68} />
                </mesh>
              ))}
              <mesh position={[0, -0.08, 0.35]} scale={[1.25, 0.85, 0.9]}>
                <sphereGeometry args={[0.125, 16, 14]} />
                <meshStandardMaterial color={config.secondaryFurColor} roughness={0.65} />
              </mesh>
            </>
          )}

          {config.species === 'fantasy' && (
            <>
              {[-0.18, 0.18].map((hx, i) => (
                <mesh
                  key={i}
                  position={[hx, 0.38, 0.05]}
                  rotation={[0.2, 0, i === 0 ? 0.25 : -0.25]}
                  castShadow
                >
                  <coneGeometry args={[0.065, 0.22, 12]} />
                  <meshStandardMaterial
                    color="#FFD257"
                    emissive="#FFB830"
                    emissiveIntensity={0.28}
                    roughness={0.3}
                    metalness={0.2}
                  />
                </mesh>
              ))}
              {[-0.38, 0.38].map((ex, i) => (
                <mesh
                  key={i}
                  position={[ex, 0.04, -0.02]}
                  rotation={[0, 0, i === 0 ? 0.55 : -0.55]}
                  castShadow
                >
                  <coneGeometry args={[0.075, 0.2, 12]} />
                  <meshStandardMaterial color={config.skinColor} roughness={0.5} />
                </mesh>
              ))}
            </>
          )}

          {config.species === 'robot' && (
            <>
              {[-0.4, 0.4].map((ex, i) => (
                <mesh key={i} position={[ex, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.11, 0.11, 0.06, 16]} />
                  <meshStandardMaterial
                    color={config.secondaryFurColor}
                    roughness={0.3}
                    metalness={0.35}
                  />
                </mesh>
              ))}
              <mesh position={[0, 0.44, 0]} castShadow>
                <cylinderGeometry args={[0.018, 0.024, 0.18, 10]} />
                <meshStandardMaterial color="#8A99AD" metalness={0.5} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.56, 0]}>
                <sphereGeometry args={[0.065, 14, 14]} />
                <meshStandardMaterial
                  color="#FFD257"
                  emissive="#FFB830"
                  emissiveIntensity={0.45}
                  roughness={0.25}
                />
              </mesh>
            </>
          )}
        </group>

        {/* Nose or Curved Parrot/Bird Beak */}
        {config.species === 'parrot' || config.species === 'bird' ? (
          <group position={[0, -0.04, 0.39]}>
            {/* Upper curved orange beak */}
            <mesh position={[0, 0.01, 0.04]} rotation={[Math.PI / 2 + 0.22, 0, 0]} castShadow>
              <coneGeometry args={[0.088, 0.19, 14]} />
              <meshStandardMaterial
                color={config.outfitPrimaryColor || '#FF8A2B'}
                roughness={0.38}
              />
            </mesh>
            {/* Lower beak piece */}
            <mesh
              position={[0, -0.045 - effectiveMouthOpen * 0.035, 0.015]}
              rotation={[Math.PI / 2 - 0.15 + effectiveMouthOpen * 0.35, 0, 0]}
              castShadow
            >
              <coneGeometry args={[0.06, 0.11, 12]} />
              <meshStandardMaterial
                color={config.outfitPrimaryColor || '#FF8A2B'}
                roughness={0.42}
              />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, -0.03, 0.39]}>
            <sphereGeometry
              args={[
                config.species === 'bear' || config.species === 'cat' || config.species === 'dog'
                  ? 0.044
                  : 0.03,
                12,
                12,
              ]}
            />
            <meshStandardMaterial
              color={
                config.species === 'bear' || config.species === 'dog'
                  ? '#3A2820'
                  : config.species === 'cat' || config.species === 'bunny'
                    ? '#FF8E9E'
                    : config.skinColor
              }
              roughness={0.45}
            />
          </mesh>
        )}

        {/* Eyes */}
        {[-0.145, 0.145].map((eyeX, idx) => (
          <group
            key={idx}
            ref={idx === 0 ? leftEyeRef : rightEyeRef}
            position={[eyeX, 0.06, 0.34]}
          >
            {config.eyeStyle === 'happy-arc' ? (
              <mesh>
                <torusGeometry args={[0.058, 0.018, 10, 18, Math.PI]} />
                <meshStandardMaterial color={config.eyeColor} roughness={0.3} />
              </mesh>
            ) : (
              <>
                <mesh scale={[1, config.eyeStyle === 'wide-cute' ? 1.16 : 1, 0.6]}>
                  <sphereGeometry args={[0.075, 18, 16]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
                </mesh>
                <mesh position={[0, 0, 0.032]} scale={[1, config.eyeStyle === 'wide-cute' ? 1.15 : 1, 0.65]}>
                  <sphereGeometry args={[0.055, 16, 16]} />
                  <meshStandardMaterial color={config.eyeColor} roughness={0.15} />
                </mesh>
                <mesh position={[0.02, 0.025, 0.064]}>
                  <sphereGeometry args={[0.017, 10, 10]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                <mesh position={[-0.018, -0.016, 0.063]}>
                  <sphereGeometry args={[0.009, 8, 8]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                {config.eyeStyle === 'chill' && (
                  <mesh position={[0, 0.038, 0.045]}>
                    <boxGeometry args={[0.15, 0.055, 0.05]} />
                    <meshStandardMaterial color={config.skinColor} roughness={0.55} />
                  </mesh>
                )}
              </>
            )}
          </group>
        ))}

        {/* Eyebrows */}
        <mesh position={[-0.145, browConfig.y, 0.35]} rotation={[0, 0, browConfig.leftRot]}>
          <capsuleGeometry args={[0.016, 0.08, 6, 10]} />
          <meshStandardMaterial color={config.hairColor} roughness={0.6} />
        </mesh>
        <mesh position={[0.145, browConfig.y, 0.35]} rotation={[0, 0, browConfig.rightRot]}>
          <capsuleGeometry args={[0.016, 0.08, 6, 10]} />
          <meshStandardMaterial color={config.hairColor} roughness={0.6} />
        </mesh>

        {/* Blush */}
        {config.blushEnabled && (
          <>
            <mesh position={[-0.23, -0.05, 0.31]} scale={[1.2, 0.72, 0.45]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color="#FF96A5" roughness={0.75} transparent opacity={0.8} />
            </mesh>
            <mesh position={[0.23, -0.05, 0.31]} scale={[1.2, 0.72, 0.45]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color="#FF96A5" roughness={0.75} transparent opacity={0.8} />
            </mesh>
          </>
        )}

        {/* Mouth + Real Auto Lip-Sync */}
        <group position={[0, -0.14, 0.36]}>
          {effectiveMouthOpen > 0.14 ||
          activeExpression === 'excited' ||
          activeExpression === 'surprised' ? (
            <mesh
              scale={[
                activeExpression === 'surprised' ? 0.75 : 1.05,
                Math.max(0.45, 0.55 + effectiveMouthOpen * 1.15),
                0.55,
              ]}
            >
              <sphereGeometry args={[0.068, 14, 14]} />
              <meshStandardMaterial color="#7C2D2D" roughness={0.4} />
            </mesh>
          ) : activeExpression === 'sad' || activeExpression === 'angry' ? (
            <mesh position={[0, -0.02, 0]}>
              <torusGeometry args={[0.055, 0.016, 10, 18, Math.PI]} />
              <meshStandardMaterial color="#7C2D2D" roughness={0.4} />
            </mesh>
          ) : (
            <mesh rotation={[0, 0, Math.PI]}>
              <torusGeometry
                args={[activeExpression === 'shy' ? 0.042 : 0.068, 0.017, 10, 20, Math.PI]}
              />
              <meshStandardMaterial color="#7C2D2D" roughness={0.4} />
            </mesh>
          )}
        </group>

        {/* Optional Khmer Elder / Villager Mustache */}
        {config.hasMustache && (
          <mesh position={[0, -0.09, 0.365]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.062, 0.015, 8, 16, Math.PI]} />
            <meshStandardMaterial color={config.hairColor || '#1E1A18'} roughness={0.7} />
          </mesh>
        )}

        {/* Hair */}
        {config.hairStyle !== 'none' && (
          <group>
            <mesh
              position={[0, isToon && config.species === 'human' ? 0.14 : 0.09, -0.03]}
              scale={isToon && config.species === 'human' ? [0.95, 1.06, 0.96] : [1.07, 0.95, 1.05]}
              castShadow
            >
              <sphereGeometry args={[0.37, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.72} />
              {isToon && <Outlines thickness={0.016} color={outlineColor} />}
            </mesh>

            {config.hairStyle === 'bob-puff' && (
              <>
                <mesh position={[-0.27, 0.02, -0.06]} castShadow>
                  <sphereGeometry args={[0.17, 14, 14]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                  {isToon && <Outlines thickness={0.014} color={outlineColor} />}
                </mesh>
                <mesh position={[0.27, 0.02, -0.06]} castShadow>
                  <sphereGeometry args={[0.17, 14, 14]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                  {isToon && <Outlines thickness={0.014} color={outlineColor} />}
                </mesh>
                <mesh position={[0, 0.25, 0.23]} scale={[1.6, 0.75, 0.8]} castShadow>
                  <sphereGeometry args={[0.14, 14, 14]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                </mesh>
              </>
            )}

            {config.hairStyle === 'spiky-tuft' && (
              <>
                {[
                  [-0.1, 0.42, 0.14, 0.28],
                  [0.05, 0.47, 0.06, -0.1],
                  [0.18, 0.39, 0.12, -0.35],
                ].map(([x, y, z, rz], i) => (
                  <mesh key={i} position={[x, y, z]} rotation={[0.2, 0, rz]} castShadow>
                    <coneGeometry args={[0.11, 0.25, 12]} />
                    <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                    {isToon && <Outlines thickness={0.012} color={outlineColor} />}
                  </mesh>
                ))}
              </>
            )}

            {config.hairStyle === 'twin-puffs' && (
              <>
                <mesh position={[-0.36, 0.24, -0.05]} castShadow>
                  <sphereGeometry args={[0.17, 16, 16]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                </mesh>
                <mesh position={[0.36, 0.24, -0.05]} castShadow>
                  <sphereGeometry args={[0.17, 16, 16]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                </mesh>
                <mesh position={[0, 0.26, 0.22]} scale={[1.5, 0.7, 0.75]} castShadow>
                  <sphereGeometry args={[0.13, 14, 14]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.72} />
                </mesh>
              </>
            )}

            {config.hairStyle === 'curly-cloud' && (
              <>
                {[
                  [-0.22, 0.32, 0.12],
                  [0, 0.39, 0.12],
                  [0.22, 0.32, 0.12],
                  [-0.28, 0.2, -0.1],
                  [0.28, 0.2, -0.1],
                  [0, 0.34, -0.18],
                ].map(([x, y, z], i) => (
                  <mesh key={i} position={[x, y, z]} castShadow>
                    <sphereGeometry args={[0.15, 14, 14]} />
                    <meshStandardMaterial color={config.hairColor} roughness={0.78} />
                  </mesh>
                ))}
              </>
            )}

            {config.hairStyle === 'side-sweep' && (
              <mesh position={[0.08, 0.28, 0.24]} rotation={[0.15, 0.15, -0.25]} scale={[1.7, 0.72, 0.85]} castShadow>
                <sphereGeometry args={[0.15, 14, 14]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.7} />
              </mesh>
            )}
          </group>
        )}

        {/* White Khmer Funeral Mourning Headband */}
        {config.hatStyle === 'mourning-band' && (
          <mesh
            position={[0, isToon && config.species === 'human' ? 0.24 : 0.2, 0]}
            rotation={[Math.PI / 2 - 0.08, 0, 0]}
            scale={[0.96, 0.96, 1]}
          >
            <cylinderGeometry args={[0.355, 0.365, 0.085, 24, 1, true]} />
            <meshStandardMaterial color="#F2F4F8" roughness={0.78} side={THREE.DoubleSide} />
            {isToon && <Outlines thickness={0.012} color={outlineColor} />}
          </mesh>
        )}

        {/* Hats */}
        {config.hatStyle === 'sun-hat' && (
          <group position={[0, 0.36, 0]} rotation={[-0.08, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.52, 0.56, 0.045, 24]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.13, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.32, 0.24, 20]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.325, 0.328, 0.06, 20]} />
              <meshStandardMaterial color={config.outfitPrimaryColor} roughness={0.55} />
            </mesh>
          </group>
        )}

        {config.hatStyle === 'beanie' && (
          <group position={[0, 0.25, -0.02]}>
            <mesh castShadow>
              <sphereGeometry args={[0.405, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.42, 0]} castShadow>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
          </group>
        )}

        {config.hatStyle === 'crown-star' && (
          <group position={[0, 0.42, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.18, 0.15, 0.14, 6]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.3} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <octahedronGeometry args={[0.075, 0]} />
              <meshStandardMaterial color="#FF6B4A" roughness={0.25} />
            </mesh>
          </group>
        )}

        {config.hatStyle === 'ribbon-bow' && (
          <group position={[0, 0.39, 0.08]}>
            <mesh position={[-0.12, 0, 0]} rotation={[0, 0, 0.3]} scale={[1.3, 0.85, 0.6]} castShadow>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.55} />
            </mesh>
            <mesh position={[0.12, 0, 0]} rotation={[0, 0, -0.3]} scale={[1.3, 0.85, 0.6]} castShadow>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.55} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color={config.hatColor} roughness={0.5} />
            </mesh>
          </group>
        )}

        {/* Glasses */}
        {config.glassesStyle !== 'none' && (
          <group position={[0, 0.06, 0.4]}>
            {[-0.145, 0.145].map((gx, i) => (
              <group key={i} position={[gx, 0, 0]}>
                <mesh>
                  <torusGeometry args={[0.095, 0.015, 10, 22]} />
                  <meshStandardMaterial
                    color={config.glassesStyle === 'star-shades' ? '#FFD257' : '#2D3648'}
                    roughness={0.3}
                    metalness={0.35}
                  />
                </mesh>
                {config.glassesStyle === 'star-shades' && (
                  <mesh>
                    <circleGeometry args={[0.09, 18]} />
                    <meshStandardMaterial color="#1E293B" transparent opacity={0.78} roughness={0.1} />
                  </mesh>
                )}
              </group>
            ))}
            <mesh>
              <boxGeometry args={[0.11, 0.02, 0.02]} />
              <meshStandardMaterial color="#2D3648" roughness={0.35} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
