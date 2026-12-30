import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getStudioTextures } from './proceduralTextures';
import type {
  EnvironmentPresetId,
  PropTypeId,
  RenderVisualMode,
  ScenePropItem,
  TimeOfDay,
} from '../../types/project';

interface EnvironmentBuilder3DProps {
  preset: EnvironmentPresetId;
  timeOfDay: TimeOfDay;
  propsList: ScenePropItem[];
  selectedPropId: string | null;
  onSelectProp?: (propId: string) => void;
  renderStyle?: RenderVisualMode;
}

const TIME_LIGHTING: Record<
  TimeOfDay,
  {
    skyTint: string;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    ambientIntensity: number;
    isNight: boolean;
  }
> = {
  morning: {
    skyTint: '#FFEBD6',
    sunColor: '#FFE0B5',
    sunIntensity: 1.35,
    sunPos: [6, 5, 4],
    ambientIntensity: 0.78,
    isNight: false,
  },
  day: {
    skyTint: '#CFE9FF',
    sunColor: '#FFF7E4',
    sunIntensity: 1.55,
    sunPos: [4, 8, 5],
    ambientIntensity: 0.82,
    isNight: false,
  },
  sunset: {
    skyTint: '#FFC49B',
    sunColor: '#FF9A62',
    sunIntensity: 1.35,
    sunPos: [-6, 3.2, 4],
    ambientIntensity: 0.65,
    isNight: false,
  },
  night: {
    skyTint: '#141B2E',
    sunColor: '#9DBEFF',
    sunIntensity: 0.62,
    sunPos: [-4, 7, -3],
    ambientIntensity: 0.4,
    isNight: true,
  },
};

const WORLD_PALETTE: Record<
  EnvironmentPresetId,
  {
    ground: string;
    accentGround: string;
    foliage: string;
    daySky: string;
    nightSky?: string;
  }
> = {
  'sunny-meadow': {
    ground: '#88D87B',
    accentGround: '#6EC463',
    foliage: '#44B260',
    daySky: '#CBE7FF',
  },
  'cozy-village': {
    ground: '#A9D679',
    accentGround: '#E2C399',
    foliage: '#58A852',
    daySky: '#DCEFFF',
  },
  'magic-forest': {
    ground: '#55B483',
    accentGround: '#3E9B6E',
    foliage: '#2B8A66',
    daySky: '#C5E8E8',
  },
  'bedroom-studio': {
    ground: '#E7D5BC',
    accentGround: '#F4A58C',
    foliage: '#56B87F',
    daySky: '#F7EFE4',
  },
  'sunny-beach': {
    ground: '#F8DF9C',
    accentGround: '#4DC4E8',
    foliage: '#3EB868',
    daySky: '#BDE8FF',
  },
  classroom: {
    ground: '#DEC6A4',
    accentGround: '#F3ECE1',
    foliage: '#50AD6D',
    daySky: '#F2EFE8',
  },
  'khmer-funeral-village': {
    ground: '#34302B',
    accentGround: '#4A4237',
    foliage: '#213B2B',
    daySky: '#1B1E30',
    nightSky: '#0F1528',
  },
  'khmer-night-well': {
    ground: '#2D322A',
    accentGround: '#3E4239',
    foliage: '#1D3326',
    daySky: '#161B2A',
    nightSky: '#0D1324',
  },
};

function ToonOutline({ enabled, thickness = 1.6 }: { enabled: boolean; thickness?: number }) {
  if (!enabled) return null;
  return <Outlines thickness={Math.min(0.022, Math.max(0.01, thickness * 0.0095))} color="#120F17" />;
}

function FloatingCloud({ position, speed = 0.2 }: { position: [number, number, number]; speed?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.x = position[0] + Math.sin(state.clock.getElapsedTime() * speed) * 0.45;
  });

  return (
    <group ref={ref} position={position}>
      <mesh>
        <sphereGeometry args={[0.42, 14, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
      </mesh>
      <mesh position={[0.36, -0.06, 0]}>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
      </mesh>
      <mesh position={[-0.34, -0.08, 0.04]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
      </mesh>
    </group>
  );
}

function CampfireFlame() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.scale.y = 0.92 + Math.sin(t * 11) * 0.16;
    ref.current.rotation.y = t * 2.5;
  });

  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.06, 0]} rotation={[0, (i * Math.PI) / 3, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.52, 8]} />
          <meshStandardMaterial color="#7C4D30" roughness={0.9} />
        </mesh>
      ))}
      <mesh ref={ref} position={[0, 0.25, 0]}>
        <coneGeometry args={[0.16, 0.36, 10]} />
        <meshStandardMaterial
          color="#FF8A2B"
          emissive="#FF5A1F"
          emissiveIntensity={0.95}
          roughness={0.35}
        />
      </mesh>
      <pointLight position={[0, 0.45, 0]} color="#FFA14E" intensity={1.4} distance={4} />
    </group>
  );
}

function CandleFlame({ position }: { position: [number, number, number] }) {
  const flameRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!flameRef.current) return;
    const t = state.clock.getElapsedTime();
    flameRef.current.scale.y = 0.9 + Math.sin(t * 14 + position[0] * 7) * 0.18;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.02, 0.022, 0.16, 8]} />
        <meshStandardMaterial color="#FFF6DA" roughness={0.6} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.2, 0]}>
        <coneGeometry args={[0.026, 0.075, 8]} />
        <meshStandardMaterial
          color="#FFD966"
          emissive="#FF981A"
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function KhmerFuneralCanopy({ isToon }: { isToon: boolean }) {
  const polePositions: [number, number][] = [
    [-2.15, -2.55],
    [2.15, -2.55],
    [-2.15, 0.55],
    [2.15, 0.55],
  ];

  return (
    <group>
      {/* 4 Steel/Bamboo Canopy Poles */}
      {polePositions.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.32, pz]} castShadow>
          <cylinderGeometry args={[0.036, 0.04, 2.65, 8]} />
          <meshStandardMaterial color="#6D6A68" roughness={0.65} />
          <ToonOutline enabled={isToon} thickness={1.4} />
        </mesh>
      ))}

      {/* Main Canopy Roof (White & Dark Striped Funeral Tarp) */}
      <mesh position={[0, 2.68, -1.0]} castShadow>
        <boxGeometry args={[4.55, 0.08, 3.35]} />
        <meshStandardMaterial color="#ECEBE6" roughness={0.85} />
        <ToonOutline enabled={isToon} thickness={2.0} />
      </mesh>
      {/* Pitched ridge bar */}
      <mesh position={[0, 2.86, -1.0]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[4.55, 0.26, 0.14]} />
        <meshStandardMaterial color="#1C1B22" roughness={0.88} />
        <ToonOutline enabled={isToon} thickness={1.6} />
      </mesh>

      {/* Black-and-White Scalloped Valance Banner across front & sides */}
      {Array.from({ length: 11 }).map((_, i) => {
        const x = -2.0 + i * 0.4;
        const isBlack = i % 2 === 0;
        return (
          <mesh key={i} position={[x, 2.46, 0.66]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.21, 0.36, 3]} />
            <meshStandardMaterial
              color={isBlack ? '#17161D' : '#F4F2EC'}
              roughness={0.88}
            />
            <ToonOutline enabled={isToon} thickness={1.3} />
          </mesh>
        );
      })}
      {/* Top black trim stripe */}
      <mesh position={[0, 2.64, 0.68]}>
        <boxGeometry args={[4.55, 0.1, 0.06]} />
        <meshStandardMaterial color="#17161D" roughness={0.88} />
        <ToonOutline enabled={isToon} thickness={1.2} />
      </mesh>

      {/* Hanging Warm String Light Bulbs under Canopy */}
      {[-1.55, -0.78, 0, 0.78, 1.55].map((bx, i) => (
        <group key={i} position={[bx, 2.38, 0.56]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
            <meshStandardMaterial color="#1A191F" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial
              color="#FFF2B3"
              emissive="#FFCB57"
              emissiveIntensity={1.7}
              roughness={0.2}
            />
            <ToonOutline enabled={isToon} thickness={1.1} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 2.25, 0.35]} color="#FFE0A3" intensity={1.5} distance={10} decay={0} />
      <pointLight position={[0, 1.85, -1.65]} color="#FFE7B8" intensity={1.4} distance={8} decay={0} />
    </group>
  );
}

function PropMesh({
  type,
  isNight,
  foliageColor,
  isToon,
}: {
  type: PropTypeId;
  isNight: boolean;
  foliageColor: string;
  isToon: boolean;
}) {
  const tex = useMemo(() => getStudioTextures(), []);

  switch (type) {
    case 'cottage':
      return (
        <group>
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 1.3, 1.25]} />
            <meshStandardMaterial color="#FFF4E0" roughness={0.78} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.22, 0.9, 4]} />
            <meshStandardMaterial color="#E56348" roughness={0.72} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 0.38, 0.64]}>
            <boxGeometry args={[0.38, 0.72, 0.05]} />
            <meshStandardMaterial color="#8E5B3C" roughness={0.8} />
          </mesh>
          <mesh position={[0.42, 0.76, 0.64]}>
            <boxGeometry args={[0.28, 0.28, 0.05]} />
            <meshStandardMaterial
              color={isNight ? '#FFE07A' : '#A9DCFF'}
              emissive={isNight ? '#FFB840' : '#000000'}
              emissiveIntensity={isNight ? 0.9 : 0}
            />
          </mesh>
        </group>
      );

    case 'loudspeaker-pole':
      return (
        <group>
          {/* Tall Bamboo Pole */}
          <mesh position={[0, 1.65, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.072, 3.3, 14]} />
            <meshStandardMaterial color="#8B7E52" roughness={0.62} />
            <ToonOutline enabled={isToon} thickness={1.4} />
          </mesh>
          {/* Bamboo joint rings */}
          {[0.6, 1.25, 1.9, 2.55].map((jy, idx) => (
            <mesh key={idx} position={[0, jy, 0]}>
              <cylinderGeometry args={[0.066, 0.066, 0.045, 12]} />
              <meshStandardMaterial color="#584F32" roughness={0.75} />
            </mesh>
          ))}
          {/* Top Crossbar */}
          <mesh position={[0, 3.05, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 0.56, 10]} />
            <meshStandardMaterial color="#4B4638" roughness={0.7} />
            <ToonOutline enabled={isToon} thickness={1.2} />
          </mesh>
          {/* Left Horn Loudspeaker */}
          <group position={[-0.22, 3.08, 0]} rotation={[0, 0, 1.32]}>
            <mesh position={[0, 0.12, 0]} castShadow>
              <coneGeometry args={[0.21, 0.38, 22, 1, false]} />
              <meshStandardMaterial color="#E2E6EC" roughness={0.32} metalness={0.38} />
              <ToonOutline enabled={isToon} thickness={1.5} />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.068, 0.072, 0.15, 14]} />
              <meshStandardMaterial color="#5F6670" roughness={0.45} metalness={0.45} />
              <ToonOutline enabled={isToon} thickness={1.2} />
            </mesh>
            <mesh position={[0, 0.29, 0]}>
              <cylinderGeometry args={[0.14, 0.04, 0.05, 16]} />
              <meshStandardMaterial color="#252830" roughness={0.7} />
            </mesh>
          </group>
          {/* Right Horn Loudspeaker */}
          <group position={[0.22, 3.08, 0]} rotation={[0, 0, -1.32]}>
            <mesh position={[0, 0.12, 0]} castShadow>
              <coneGeometry args={[0.21, 0.38, 22, 1, false]} />
              <meshStandardMaterial color="#E2E6EC" roughness={0.32} metalness={0.38} />
              <ToonOutline enabled={isToon} thickness={1.5} />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.068, 0.072, 0.15, 14]} />
              <meshStandardMaterial color="#5F6670" roughness={0.45} metalness={0.45} />
              <ToonOutline enabled={isToon} thickness={1.2} />
            </mesh>
            <mesh position={[0, 0.29, 0]}>
              <cylinderGeometry args={[0.14, 0.04, 0.05, 16]} />
              <meshStandardMaterial color="#252830" roughness={0.7} />
            </mesh>
          </group>
          <mesh position={[0.06, 1.8, 0.04]}>
            <cylinderGeometry args={[0.008, 0.008, 2.5, 6]} />
            <meshStandardMaterial color="#18181D" />
          </mesh>
        </group>
      );

    case 'khmer-coffin':
      return (
        <group>
          {/* Pleated White & Black Draped Curtain Backdrop behind Coffin */}
          <mesh position={[0, 1.25, -0.58]} receiveShadow>
            <boxGeometry args={[2.95, 2.45, 0.1]} />
            <meshStandardMaterial map={tex.curtainFold} roughness={0.82} />
            <ToonOutline enabled={isToon} thickness={1.4} />
          </mesh>
          <mesh position={[0, 2.34, -0.5]}>
            <boxGeometry args={[2.98, 0.24, 0.11]} />
            <meshStandardMaterial color="#17161E" roughness={0.78} />
            <ToonOutline enabled={isToon} thickness={1.2} />
          </mesh>

          {/* Coffin Pedestal Stand */}
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.92, 0.48, 0.88]} />
            <meshStandardMaterial map={tex.curtainFold} color="#F2EFE8" roughness={0.72} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          {/* Metallic Gold Base Trim */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[2.02, 0.08, 0.94]} />
            <meshStandardMaterial color="#E6B64A" roughness={0.26} metalness={0.62} />
            <ToonOutline enabled={isToon} thickness={1.2} />
          </mesh>

          {/* Ornate Textured Mahogany & Gold Khmer Coffin Body */}
          <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.82, 0.56, 0.74]} />
            <meshStandardMaterial map={tex.woodPlank} color="#963922" roughness={0.42} metalness={0.12} />
            <ToonOutline enabled={isToon} thickness={1.7} />
          </mesh>
          {/* Stepped Metallic Gold Top Lid */}
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[1.96, 0.12, 0.84]} />
            <meshStandardMaterial color="#E8B94E" roughness={0.24} metalness={0.65} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          <mesh position={[0, 1.26, 0]} castShadow>
            <boxGeometry args={[1.56, 0.12, 0.64]} />
            <meshStandardMaterial map={tex.woodPlank} color="#A63F26" roughness={0.38} metalness={0.14} />
            <ToonOutline enabled={isToon} thickness={1.4} />
          </mesh>
          {/* 3 Raised Metallic Gold Diamond Khmer Relief Plaques */}
          {[-0.54, 0, 0.54].map((dx, i) => (
            <mesh key={i} position={[dx, 0.82, 0.39]} rotation={[0, 0, Math.PI / 4]} castShadow>
              <boxGeometry args={[0.25, 0.25, 0.05]} />
              <meshStandardMaterial color="#F2C85B" roughness={0.22} metalness={0.68} />
              <ToonOutline enabled={isToon} thickness={1.0} />
            </mesh>
          ))}

          {/* Small Front Offering Table with Portrait, Candles & Flower Vases */}
          <mesh position={[0, 0.3, 0.72]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.58, 0.44]} />
            <meshStandardMaterial map={tex.curtainFold} color="#EAE7DF" roughness={0.76} />
            <ToonOutline enabled={isToon} thickness={1.4} />
          </mesh>
          {/* Framed Elder Portrait */}
          <group position={[0, 0.76, 0.68]} rotation={[-0.12, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.3, 0.36, 0.05]} />
              <meshStandardMaterial color="#1D1A1C" roughness={0.45} metalness={0.25} />
              <ToonOutline enabled={isToon} thickness={1.1} />
            </mesh>
            <mesh position={[0, 0, 0.028]}>
              <planeGeometry args={[0.23, 0.29]} />
              <meshStandardMaterial color="#CFCAC2" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.04, 0.032]}>
              <circleGeometry args={[0.055, 16]} />
              <meshBasicMaterial color="#4D4845" />
            </mesh>
            <mesh position={[0, -0.08, 0.032]}>
              <planeGeometry args={[0.14, 0.1]} />
              <meshBasicMaterial color="#3A3634" />
            </mesh>
          </group>

          {/* Candles on Offering Table */}
          <CandleFlame position={[-0.3, 0.59, 0.78]} />
          <CandleFlame position={[0.3, 0.59, 0.78]} />

          {/* White Glossy Ceramic Flower Vases flanking altar */}
          {[-0.82, 0.82].map((vx, i) => (
            <group key={i} position={[vx, 0, 0.66]}>
              <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.085, 0.135, 0.52, 18]} />
                <meshStandardMaterial color="#F2F0EB" roughness={0.28} metalness={0.08} />
                <ToonOutline enabled={isToon} thickness={1.3} />
              </mesh>
              <mesh position={[0, 0.62, 0]} castShadow>
                <sphereGeometry args={[0.22, 16, 16]} />
                <meshStandardMaterial color="#FFF4C2" roughness={0.62} />
                <ToonOutline enabled={isToon} thickness={1.3} />
              </mesh>
              <mesh position={[0.1, 0.7, 0.06]}>
                <sphereGeometry args={[0.12, 14, 14]} />
                <meshStandardMaterial color="#F2C84B" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'village-well':
      return (
        <group>
          {/* Textured Circular Stone/Concrete Well Ring */}
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.78, 0.84, 24]} />
            <meshStandardMaterial map={tex.stoneWell} roughness={0.86} />
            <ToonOutline enabled={isToon} thickness={1.7} />
          </mesh>
          <mesh position={[0, 0.84, 0]} castShadow>
            <torusGeometry args={[0.66, 0.08, 12, 24]} />
            <meshStandardMaterial map={tex.stoneWell} color="#8D9389" roughness={0.82} />
            <ToonOutline enabled={isToon} thickness={1.4} />
          </mesh>
          {/* Reflective Dark Water Inside Well */}
          <mesh position={[0, 0.74, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.6, 22]} />
            <meshStandardMaterial color="#122130" roughness={0.14} metalness={0.55} />
          </mesh>
          {/* Wooden Support Posts */}
          {[-0.66, 0.66].map((px, i) => (
            <mesh key={i} position={[px, 1.38, 0]} castShadow>
              <boxGeometry args={[0.12, 1.9, 0.12]} />
              <meshStandardMaterial map={tex.woodPlank} color="#7A5639" roughness={0.78} />
              <ToonOutline enabled={isToon} thickness={1.4} />
            </mesh>
          ))}
          {/* Small Pitched Wooden Roof */}
          <mesh position={[0, 2.38, 0.28]} rotation={[0.38, 0, 0]} castShadow>
            <boxGeometry args={[1.82, 0.08, 0.92]} />
            <meshStandardMaterial map={tex.woodPlank} color="#6E523F" roughness={0.78} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          <mesh position={[0, 2.38, -0.28]} rotation={[-0.38, 0, 0]} castShadow>
            <boxGeometry args={[1.82, 0.08, 0.92]} />
            <meshStandardMaterial map={tex.woodPlank} color="#5D4433" roughness={0.78} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          <mesh position={[0, 2.08, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.38, 6]} />
            <meshStandardMaterial color="#18181E" />
          </mesh>
          <mesh position={[0, 1.88, 0]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial
              color="#FFF6C8"
              emissive="#FFD45E"
              emissiveIntensity={2.2}
              roughness={0.18}
            />
            <ToonOutline enabled={isToon} thickness={1.1} />
          </mesh>
          <pointLight position={[0, 1.75, 0.25]} color="#FFD678" intensity={1.75} distance={9} decay={0} />
          {/* Metal Water Bucket resting beside well */}
          <group position={[0.92, 0, 0.38]}>
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.17, 0.13, 0.38, 16]} />
              <meshStandardMaterial color="#9BA4AE" roughness={0.35} metalness={0.62} />
              <ToonOutline enabled={isToon} thickness={1.4} />
            </mesh>
          </group>
        </group>
      );

    case 'stilt-house':
      return (
        <group>
          {[
            [-0.95, -0.75],
            [0.95, -0.75],
            [-0.95, 0.75],
            [0.95, 0.75],
          ].map(([sx, sz], i) => (
            <mesh key={i} position={[sx, 0.52, sz]} castShadow>
              <cylinderGeometry args={[0.075, 0.085, 1.04, 10]} />
              <meshStandardMaterial map={tex.woodPlank} color="#5D402B" roughness={0.82} />
              <ToonOutline enabled={isToon} thickness={1.4} />
            </mesh>
          ))}
          <mesh position={[0, 1.68, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.15, 1.32, 1.75]} />
            <meshStandardMaterial map={tex.woodPlank} color="#825A3C" roughness={0.78} />
            <ToonOutline enabled={isToon} thickness={1.7} />
          </mesh>
          <mesh position={[0, 2.68, 0.5]} rotation={[0.52, 0, 0]} castShadow>
            <boxGeometry args={[2.45, 0.1, 1.35]} />
            <meshStandardMaterial map={tex.woodPlank} color="#4A332C" roughness={0.76} />
            <ToonOutline enabled={isToon} thickness={1.6} />
          </mesh>
          <mesh position={[0, 2.68, -0.5]} rotation={[-0.52, 0, 0]} castShadow>
            <boxGeometry args={[2.45, 0.1, 1.35]} />
            <meshStandardMaterial map={tex.woodPlank} color="#402C26" roughness={0.76} />
            <ToonOutline enabled={isToon} thickness={1.6} />
          </mesh>
          <mesh position={[0.45, 1.72, 0.89]}>
            <boxGeometry args={[0.42, 0.44, 0.04]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#FFB347"
              emissiveIntensity={isNight ? 1.1 : 0.15}
            />
            <ToonOutline enabled={isToon} thickness={1.1} />
          </mesh>
          <mesh position={[-0.45, 0.56, 1.04]} rotation={[-0.42, 0, 0]} castShadow>
            <boxGeometry args={[0.42, 1.25, 0.08]} />
            <meshStandardMaterial map={tex.woodPlank} color="#6E4A30" roughness={0.82} />
            <ToonOutline enabled={isToon} thickness={1.2} />
          </mesh>
        </group>
      );

    case 'tamarind-tree':
      return (
        <group>
          <mesh position={[0, 0.95, 0]} rotation={[0, 0, 0.08]} castShadow>
            <cylinderGeometry args={[0.14, 0.28, 1.9, 12]} />
            <meshStandardMaterial map={tex.woodPlank} color="#4C382B" roughness={0.88} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          <mesh position={[-0.38, 1.95, 0.1]} castShadow>
            <sphereGeometry args={[0.68, 16, 16]} />
            <meshStandardMaterial color={foliageColor} roughness={0.82} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          <mesh position={[0.42, 2.08, -0.08]} castShadow>
            <sphereGeometry args={[0.74, 16, 16]} />
            <meshStandardMaterial color={foliageColor} roughness={0.82} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
          <mesh position={[0.02, 2.45, 0.12]} castShadow>
            <sphereGeometry args={[0.58, 16, 16]} />
            <meshStandardMaterial color={foliageColor} roughness={0.82} />
            <ToonOutline enabled={isToon} thickness={1.5} />
          </mesh>
        </group>
      );

    case 'woven-mat':
      return (
        <group>
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[1.9, 0.032, 1.15]} />
            <meshStandardMaterial map={tex.wovenMat} roughness={0.86} />
            <ToonOutline enabled={isToon} thickness={1.1} />
          </mesh>
        </group>
      );

    case 'round-tree':
      return (
        <group>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.12, 0.19, 0.96, 12]} />
            <meshStandardMaterial color="#9B6A47" roughness={0.85} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 1.22, 0]} castShadow>
            <sphereGeometry args={[0.58, 16, 16]} />
            <meshStandardMaterial color={foliageColor} roughness={0.72} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0.3, 1.05, 0.15]} castShadow>
            <sphereGeometry args={[0.36, 14, 14]} />
            <meshStandardMaterial color={foliageColor} roughness={0.72} />
            <ToonOutline enabled={isToon} />
          </mesh>
        </group>
      );

    case 'pine-tree':
      return (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.16, 0.7, 10]} />
            <meshStandardMaterial color="#7D5236" roughness={0.88} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <coneGeometry args={[0.56, 0.85, 14]} />
            <meshStandardMaterial color="#2D8C5F" roughness={0.75} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <coneGeometry args={[0.42, 0.7, 14]} />
            <meshStandardMaterial color="#38A36D" roughness={0.75} />
            <ToonOutline enabled={isToon} />
          </mesh>
        </group>
      );

    case 'flowers':
      return (
        <group>
          {[
            [-0.22, 0.14, 0.1, '#FF758F'],
            [0.18, 0.16, -0.08, '#FFD257'],
            [0.02, 0.12, 0.2, '#62B6FF'],
          ].map(([x, y, z, col], i) => (
            <group key={i} position={[x as number, 0, z as number]}>
              <mesh position={[0, (y as number) / 2, 0]}>
                <cylinderGeometry args={[0.02, 0.025, y as number, 6]} />
                <meshStandardMaterial color="#3AA356" />
              </mesh>
              <mesh position={[0, y as number, 0]} castShadow>
                <sphereGeometry args={[0.085, 10, 10]} />
                <meshStandardMaterial color={col as string} roughness={0.5} />
                <ToonOutline enabled={isToon} thickness={1.2} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'bench':
      return (
        <group>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 0.09, 0.42]} />
            <meshStandardMaterial color="#BA7D4B" roughness={0.78} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 0.65, -0.17]} castShadow>
            <boxGeometry args={[1.15, 0.3, 0.08]} />
            <meshStandardMaterial color="#BA7D4B" roughness={0.78} />
            <ToonOutline enabled={isToon} />
          </mesh>
          {[-0.45, 0.45].map((lx, i) => (
            <mesh key={i} position={[lx, 0.18, 0]} castShadow>
              <boxGeometry args={[0.09, 0.36, 0.36]} />
              <meshStandardMaterial color="#4A525F" roughness={0.6} />
            </mesh>
          ))}
        </group>
      );

    case 'campfire':
      return <CampfireFlame />;

    case 'table-set':
      return (
        <group>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.08, 20]} />
            <meshStandardMaterial color="#E2A972" roughness={0.68} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 0.56, 12]} />
            <meshStandardMaterial color="#B97B48" roughness={0.75} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0.14, 0.68, 0.06]} castShadow>
            <cylinderGeometry args={[0.06, 0.05, 0.14, 10]} />
            <meshStandardMaterial color="#FF6B4A" roughness={0.4} />
          </mesh>
        </group>
      );

    case 'street-lamp':
      return (
        <group>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 1.9, 10]} />
            <meshStandardMaterial color="#3D4655" roughness={0.45} metalness={0.35} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 1.96, 0]}>
            <sphereGeometry args={[0.17, 14, 14]} />
            <meshStandardMaterial
              color="#FFF2B2"
              emissive="#FFD15C"
              emissiveIntensity={isNight ? 1.15 : 0.25}
              roughness={0.25}
            />
          </mesh>
          {isNight && <pointLight position={[0, 1.95, 0]} color="#FFD980" intensity={1.8} distance={5} />}
        </group>
      );

    case 'rock':
      return (
        <group>
          <mesh position={[0, 0.22, 0]} scale={[1.25, 0.8, 1]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#9BA5B2" roughness={0.88} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0.32, 0.13, 0.14]} scale={[1, 0.75, 1.1]} castShadow>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#8A94A3" roughness={0.9} />
            <ToonOutline enabled={isToon} />
          </mesh>
        </group>
      );

    case 'gift-box':
      return (
        <group>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color="#FF6B4A" roughness={0.5} />
            <ToonOutline enabled={isToon} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.44, 0.1, 0.1]} />
            <meshStandardMaterial color="#FFD257" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.1, 0.44, 0.44]} />
            <meshStandardMaterial color="#FFD257" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.47, 0]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#FFD257" roughness={0.4} />
          </mesh>
        </group>
      );
  }
}

export function EnvironmentBuilder3D({
  preset,
  timeOfDay,
  propsList,
  selectedPropId,
  onSelectProp,
  renderStyle = 'cute-3d',
}: EnvironmentBuilder3DProps) {
  const isToon = renderStyle === 'khmer-toon-3d';
  const tex = useMemo(() => getStudioTextures(), []);
  const isKhmerNightPreset =
    preset === 'khmer-funeral-village' || preset === 'khmer-night-well';
  const effectiveTime: TimeOfDay = isKhmerNightPreset ? 'night' : timeOfDay;
  const timeCfg = TIME_LIGHTING[effectiveTime];
  const world = WORLD_PALETTE[preset];
  const skyColor =
    isKhmerNightPreset && world.nightSky
      ? world.nightSky
      : effectiveTime === 'day'
        ? world.daySky
        : timeCfg.skyTint;
  const isIndoor = preset === 'bedroom-studio' || preset === 'classroom';

  return (
    <>
      <color attach="background" args={[skyColor]} />
      {isKhmerNightPreset && <fog attach="fog" args={[skyColor, 9.5, 20]} />}

      {/* Cinematic 3-Point 3D Lighting (Hemisphere + Angled Key + Strong Rim Backlight) */}
      <hemisphereLight
        args={[
          isKhmerNightPreset ? '#8AA6E0' : '#ffffff',
          world.ground,
          isKhmerNightPreset ? 0.68 : timeCfg.ambientIntensity,
        ]}
      />
      <directionalLight
        position={isKhmerNightPreset ? [4.2, 6.2, 4.4] : timeCfg.sunPos}
        intensity={isKhmerNightPreset ? 1.55 : timeCfg.sunIntensity}
        color={isKhmerNightPreset ? '#FFE8C4' : timeCfg.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
      />
      <directionalLight
        position={[-4.5, 4.4, -4.5]}
        intensity={isKhmerNightPreset ? 1.45 : isToon ? 0.75 : timeCfg.isNight ? 0.35 : 0.45}
        color={isKhmerNightPreset ? '#88B5FF' : timeCfg.isNight ? '#6E9BFF' : '#CBE4FF'}
      />

      {/* Soft Grounded 3D Contact Shadows */}
      <ContactShadows
        position={[0, 0.015, 0]}
        opacity={isKhmerNightPreset ? 0.62 : 0.38}
        scale={12}
        blur={2.0}
        far={4}
        resolution={512}
        color="#06050A"
      />

      {/* Base Ground Platform with 3D Surface Texture */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[isKhmerNightPreset ? 7.5 : 4.6, isKhmerNightPreset ? 8.2 : 5.0, 0.7, 48]} />
        <meshStandardMaterial
          map={isKhmerNightPreset ? tex.villageGround : undefined}
          color={isKhmerNightPreset ? '#C9C4BC' : world.ground}
          roughness={0.9}
        />
      </mesh>

      {/* Preset-Specific Signature Architecture */}
      {preset === 'khmer-funeral-village' && (
        <>
          {/* Subtle Crimson-Purple Night Horizon Backdrop Glow (matches screenshots) */}
          <mesh position={[0, 1.3, -6.5]}>
            <planeGeometry args={[18, 3.6]} />
            <meshBasicMaterial color="#2D1830" transparent opacity={0.72} />
          </mesh>

          {/* Black & White Scalloped Funeral Tent Canopy + Hanging Warm Bulbs */}
          <KhmerFuneralCanopy isToon={isToon} />

          {/* Ornate Khmer Coffin Altar centered under Canopy */}
          <group position={[0, 0, -1.75]}>
            <PropMesh
              type="khmer-coffin"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Woven Mats under the Funeral Tent */}
          <group position={[-1.05, 0, -0.15]}>
            <PropMesh
              type="woven-mat"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
          <group position={[1.05, 0, -0.15]}>
            <PropMesh
              type="woven-mat"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Iconic Bamboo Pole with Twin Funnel Loudspeakers visible on Left Foreground */}
          <group position={[-2.42, 0, 0.25]} rotation={[0, 0.35, 0]}>
            <PropMesh
              type="loudspeaker-pole"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Traditional Khmer Wooden Stilt Houses framing the village */}
          <group position={[-3.35, 0, -2.55]} rotation={[0, 0.45, 0]} scale={0.9}>
            <PropMesh
              type="stilt-house"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
          <group position={[3.35, 0, -2.4]} rotation={[0, -0.48, 0]} scale={0.88}>
            <PropMesh
              type="stilt-house"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Night Village Tamarind Trees */}
          <group position={[3.15, 0, 0.55]} scale={0.95}>
            <PropMesh
              type="tamarind-tree"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
          <group position={[-3.5, 0, 1.35]} scale={0.85}>
            <PropMesh
              type="tamarind-tree"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
        </>
      )}

      {preset === 'khmer-night-well' && (
        <>
          {/* Moody Dark Indigo-Purple Horizon Glow */}
          <mesh position={[0, 1.2, -6.5]}>
            <planeGeometry args={[18, 3.6]} />
            <meshBasicMaterial color="#1D1528" transparent opacity={0.65} />
          </mesh>

          {/* Iconic Old Cambodian Village Well with Overhead Glowing Bulb */}
          <group position={[-0.65, 0, -0.75]} rotation={[0, 0.25, 0]}>
            <PropMesh
              type="village-well"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Traditional Khmer Stilt House in the shadowy background */}
          <group position={[2.65, 0, -2.55]} rotation={[0, -0.45, 0]} scale={0.94}>
            <PropMesh
              type="stilt-house"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Distant Bamboo Loudspeaker Pole */}
          <group position={[-2.95, 0, -2.1]} rotation={[0, 0.35, 0]} scale={0.92}>
            <PropMesh
              type="loudspeaker-pole"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>

          {/* Gnarled Tamarind Trees */}
          <group position={[-2.85, 0, -0.35]} scale={1.1}>
            <PropMesh
              type="tamarind-tree"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
          <group position={[2.95, 0, 0.7]} scale={0.85}>
            <PropMesh
              type="tamarind-tree"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
          <group position={[-1.65, 0, 1.15]} scale={0.9}>
            <PropMesh
              type="rock"
              isNight={true}
              foliageColor={world.foliage}
              isToon={isToon}
            />
          </group>
        </>
      )}

      {preset === 'sunny-meadow' && (
        <>
          <mesh position={[-1.9, -0.02, -2.1]} receiveShadow>
            <sphereGeometry args={[1.45, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.88} />
          </mesh>
          <mesh position={[2.2, -0.05, -2.4]} receiveShadow>
            <sphereGeometry args={[1.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.88} />
          </mesh>
          <group position={[-2.6, 0, -1.6]}>
            <PropMesh type="round-tree" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
          </group>
          <group position={[2.6, 0, -1.5]} scale={0.86}>
            <PropMesh type="round-tree" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
          </group>
          <group position={[-1.5, 0, 1.3]}>
            <PropMesh type="flowers" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
          </group>
        </>
      )}

      {preset === 'cozy-village' && (
        <>
          <mesh position={[0, 0.015, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[1.3, 4.2]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.92} />
          </mesh>
          <group position={[-2.2, 0, -2.0]} rotation={[0, 0.35, 0]}>
            <PropMesh type="cottage" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
          </group>
          <group position={[2.3, 0, -1.8]} rotation={[0, -0.4, 0]} scale={0.92}>
            <PropMesh type="cottage" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
          </group>
          <group position={[1.55, 0, -0.35]}>
            <PropMesh type="street-lamp" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
          </group>
        </>
      )}

      {preset === 'magic-forest' && (
        <>
          {[
            [-2.7, -1.5, 1.15],
            [-1.5, -2.6, 0.95],
            [1.6, -2.5, 1.1],
            [2.7, -1.3, 0.92],
          ].map(([x, z, s], i) => (
            <group key={i} position={[x, 0, z]} scale={s}>
              <PropMesh type="pine-tree" isNight={timeCfg.isNight} foliageColor={world.foliage} isToon={isToon} />
            </group>
          ))}
          {[
            [-1.7, 0.9, '#FF7EB6'],
            [1.9, 0.8, '#6CE5E8'],
          ].map(([x, z, cap], i) => (
            <group key={i} position={[x as number, 0, z as number]}>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 0.28, 10]} />
                <meshStandardMaterial color="#FFF4E6" />
              </mesh>
              <mesh position={[0, 0.3, 0]}>
                <sphereGeometry args={[0.2, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                  color={cap as string}
                  emissive={cap as string}
                  emissiveIntensity={timeCfg.isNight ? 0.65 : 0.15}
                />
              </mesh>
            </group>
          ))}
        </>
      )}

      {preset === 'bedroom-studio' && (
        <>
          <mesh position={[0, 1.75, -2.4]} receiveShadow>
            <boxGeometry args={[6.4, 3.5, 0.2]} />
            <meshStandardMaterial color="#FCECD8" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.02, 0.2]} receiveShadow>
            <cylinderGeometry args={[1.95, 1.95, 0.03, 32]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.95} />
          </mesh>
          <mesh position={[0, 2.05, -2.28]}>
            <boxGeometry args={[1.45, 1.1, 0.06]} />
            <meshStandardMaterial
              color={timeCfg.isNight ? '#2B3E6B' : '#B9E2FF'}
              emissive={timeCfg.isNight ? '#233663' : '#7BC4FF'}
              emissiveIntensity={0.25}
            />
          </mesh>
          <group position={[-2.1, 0, -1.5]}>
            <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.4, 0.45, 1.6]} />
              <meshStandardMaterial color="#7EC4FF" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.56, -0.52]} castShadow>
              <boxGeometry args={[0.95, 0.2, 0.36]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
            </mesh>
          </group>
        </>
      )}

      {preset === 'sunny-beach' && (
        <>
          <mesh position={[0, -0.22, -2.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[14, 5.2]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.28} metalness={0.12} />
          </mesh>
          <group position={[2.45, 0, -1.3]} rotation={[0, 0, -0.14]}>
            <mesh position={[0, 0.95, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.17, 1.9, 10]} />
              <meshStandardMaterial color="#B58352" roughness={0.85} />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => (
              <mesh
                key={i}
                position={[0, 1.9, 0]}
                rotation={[0.45, (i * Math.PI * 2) / 5, 0]}
                castShadow
              >
                <coneGeometry args={[0.25, 1.1, 8]} />
                <meshStandardMaterial color={world.foliage} roughness={0.75} />
              </mesh>
            ))}
          </group>
        </>
      )}

      {preset === 'classroom' && (
        <>
          <mesh position={[0, 1.8, -2.4]} receiveShadow>
            <boxGeometry args={[6.6, 3.6, 0.2]} />
            <meshStandardMaterial color="#F7F1E3" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.75, -2.26]}>
            <boxGeometry args={[3.0, 1.35, 0.08]} />
            <meshStandardMaterial color="#276348" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.06, -2.22]}>
            <boxGeometry args={[3.12, 0.08, 0.14]} />
            <meshStandardMaterial color="#A87043" roughness={0.75} />
          </mesh>
        </>
      )}

      {/* Outdoor Clouds or Night Moon & Stars */}
      {!isIndoor && !timeCfg.isNight && (
        <>
          <FloatingCloud position={[-2.6, 3.4, -3.2]} speed={0.2} />
          <FloatingCloud position={[2.5, 3.7, -3.5]} speed={0.16} />
        </>
      )}

      {!isIndoor && timeCfg.isNight && (
        <group>
          {/* Warm glowing Moon */}
          <mesh position={[-2.9, 4.1, -5.4]}>
            <sphereGeometry args={[0.46, 18, 18]} />
            <meshStandardMaterial
              color="#FFF4C2"
              emissive="#FFE184"
              emissiveIntensity={0.9}
            />
          </mesh>
          {[
            [-4.6, 4.6, -5.8],
            [-3.4, 4.2, -5.6],
            [-1.8, 4.9, -5.9],
            [-0.4, 4.3, -5.7],
            [1.1, 4.7, -5.8],
            [2.5, 4.5, -5.7],
            [3.9, 4.1, -5.6],
            [4.8, 4.8, -5.9],
            [1.8, 3.6, -5.5],
            [-2.2, 3.5, -5.5],
          ].map(([sx, sy, sz], i) => (
            <mesh key={i} position={[sx, sy, sz]}>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshBasicMaterial color="#FFF6D6" />
            </mesh>
          ))}
        </group>
      )}

      {/* User-Placed Customizable Props */}
      {propsList.map((prop) => {
        const isSelected = prop.id === selectedPropId;
        return (
          <group
            key={prop.id}
            position={[prop.x, prop.y, prop.z]}
            rotation={[0, prop.rotY, 0]}
            scale={prop.scale}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProp?.(prop.id);
            }}
          >
            <PropMesh
              type={prop.type}
              isNight={timeCfg.isNight}
              foliageColor={world.foliage}
              isToon={isToon}
            />
            {isSelected && (
              <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.55, 0.68, 28]} />
                <meshBasicMaterial color="#F06548" side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
}

