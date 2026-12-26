import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  EnvironmentPresetId,
  PropTypeId,
  ScenePropItem,
  TimeOfDay,
} from '../../types/project';

interface EnvironmentBuilder3DProps {
  preset: EnvironmentPresetId;
  timeOfDay: TimeOfDay;
  propsList: ScenePropItem[];
  selectedPropId: string | null;
  onSelectProp?: (propId: string) => void;
}

export const TIME_LIGHTING: Record<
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
    skyTint: '#1E2A4A',
    sunColor: '#A9C8FF',
    sunIntensity: 0.65,
    sunPos: [-4, 7, -3],
    ambientIntensity: 0.42,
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
};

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

function PropMesh({
  type,
  isNight,
  foliageColor,
}: {
  type: PropTypeId;
  isNight: boolean;
  foliageColor: string;
}) {
  switch (type) {
    case 'cottage':
      return (
        <group>
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 1.3, 1.25]} />
            <meshStandardMaterial color="#FFF4E0" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.22, 0.9, 4]} />
            <meshStandardMaterial color="#E56348" roughness={0.72} />
          </mesh>
          {/* Door */}
          <mesh position={[0, 0.38, 0.64]}>
            <boxGeometry args={[0.38, 0.72, 0.05]} />
            <meshStandardMaterial color="#8E5B3C" roughness={0.8} />
          </mesh>
          {/* Glowing window */}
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

    case 'round-tree':
      return (
        <group>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.12, 0.19, 0.96, 12]} />
            <meshStandardMaterial color="#9B6A47" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.22, 0]} castShadow>
            <sphereGeometry args={[0.58, 16, 16]} />
            <meshStandardMaterial color={foliageColor} roughness={0.72} />
          </mesh>
          <mesh position={[0.3, 1.05, 0.15]} castShadow>
            <sphereGeometry args={[0.36, 14, 14]} />
            <meshStandardMaterial color={foliageColor} roughness={0.72} />
          </mesh>
        </group>
      );

    case 'pine-tree':
      return (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.16, 0.7, 10]} />
            <meshStandardMaterial color="#7D5236" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <coneGeometry args={[0.56, 0.85, 14]} />
            <meshStandardMaterial color="#2D8C5F" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <coneGeometry args={[0.42, 0.7, 14]} />
            <meshStandardMaterial color="#38A36D" roughness={0.75} />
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
          </mesh>
          <mesh position={[0, 0.65, -0.17]} castShadow>
            <boxGeometry args={[1.15, 0.3, 0.08]} />
            <meshStandardMaterial color="#BA7D4B" roughness={0.78} />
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
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 0.56, 12]} />
            <meshStandardMaterial color="#B97B48" roughness={0.75} />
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
          </mesh>
          <mesh position={[0.32, 0.13, 0.14]} scale={[1, 0.75, 1.1]} castShadow>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#8A94A3" roughness={0.9} />
          </mesh>
        </group>
      );

    case 'gift-box':
      return (
        <group>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color="#FF6B4A" roughness={0.5} />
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
}: EnvironmentBuilder3DProps) {
  const timeCfg = TIME_LIGHTING[timeOfDay];
  const world = WORLD_PALETTE[preset];
  const skyColor = timeOfDay === 'day' ? world.daySky : timeCfg.skyTint;
  const isIndoor = preset === 'bedroom-studio' || preset === 'classroom';

  return (
    <>
      <color attach="background" args={[skyColor]} />

      {/* Dynamic Time-of-Day Lighting */}
      <hemisphereLight args={['#ffffff', world.ground, timeCfg.ambientIntensity]} />
      <directionalLight
        position={timeCfg.sunPos}
        intensity={timeCfg.sunIntensity}
        color={timeCfg.sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight
        position={[-4, 3, -3]}
        intensity={timeCfg.isNight ? 0.28 : 0.45}
        color={timeCfg.isNight ? '#6E9BFF' : '#CBE4FF'}
      />

      {/* Base Ground Platform */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 5.0, 0.7, 44]} />
        <meshStandardMaterial color={world.ground} roughness={0.86} />
      </mesh>

      {/* Preset-Specific Signature Architecture */}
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
            <PropMesh type="round-tree" isNight={timeCfg.isNight} foliageColor={world.foliage} />
          </group>
          <group position={[2.6, 0, -1.5]} scale={0.86}>
            <PropMesh type="round-tree" isNight={timeCfg.isNight} foliageColor={world.foliage} />
          </group>
          <group position={[-1.5, 0, 1.3]}>
            <PropMesh type="flowers" isNight={timeCfg.isNight} foliageColor={world.foliage} />
          </group>
        </>
      )}

      {preset === 'cozy-village' && (
        <>
          {/* Curved cobblestone path */}
          <mesh position={[0, 0.015, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[1.3, 4.2]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.92} />
          </mesh>
          <group position={[-2.2, 0, -2.0]} rotation={[0, 0.35, 0]}>
            <PropMesh type="cottage" isNight={timeCfg.isNight} foliageColor={world.foliage} />
          </group>
          <group position={[2.3, 0, -1.8]} rotation={[0, -0.4, 0]} scale={0.92}>
            <PropMesh type="cottage" isNight={timeCfg.isNight} foliageColor={world.foliage} />
          </group>
          <group position={[1.55, 0, -0.35]}>
            <PropMesh type="street-lamp" isNight={timeCfg.isNight} foliageColor={world.foliage} />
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
              <PropMesh type="pine-tree" isNight={timeCfg.isNight} foliageColor={world.foliage} />
            </group>
          ))}
          {/* Cute glowing magic mushrooms */}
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
          {/* Cozy pastel back wall */}
          <mesh position={[0, 1.75, -2.4]} receiveShadow>
            <boxGeometry args={[6.4, 3.5, 0.2]} />
            <meshStandardMaterial color="#FCECD8" roughness={0.9} />
          </mesh>
          {/* Round cozy rug */}
          <mesh position={[0, 0.02, 0.2]} receiveShadow>
            <cylinderGeometry args={[1.95, 1.95, 0.03, 32]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.95} />
          </mesh>
          {/* Cute cartoon window */}
          <mesh position={[0, 2.05, -2.28]}>
            <boxGeometry args={[1.45, 1.1, 0.06]} />
            <meshStandardMaterial
              color={timeCfg.isNight ? '#2B3E6B' : '#B9E2FF'}
              emissive={timeCfg.isNight ? '#233663' : '#7BC4FF'}
              emissiveIntensity={0.25}
            />
          </mesh>
          {/* Bed */}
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
          {/* Turquoise water backdrop ring */}
          <mesh position={[0, -0.22, -2.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[14, 5.2]} />
            <meshStandardMaterial color={world.accentGround} roughness={0.28} metalness={0.12} />
          </mesh>
          {/* Palm tree */}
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
          {/* Green Chalkboard */}
          <mesh position={[0, 1.75, -2.26]}>
            <boxGeometry args={[3.0, 1.35, 0.08]} />
            <meshStandardMaterial color="#276348" roughness={0.85} />
          </mesh>
          {/* Wooden chalkboard frame */}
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
          <mesh position={[-2.8, 3.7, -4.2]}>
            <sphereGeometry args={[0.48, 18, 18]} />
            <meshStandardMaterial
              color="#FFF4C2"
              emissive="#FFE184"
              emissiveIntensity={0.85}
            />
          </mesh>
          {[
            [-3.5, 4.3, -4.5],
            [-1.2, 4.5, -4.8],
            [0.8, 4.2, -4.6],
            [2.4, 4.6, -4.7],
            [3.6, 3.9, -4.5],
            [1.6, 3.4, -4.4],
          ].map(([sx, sy, sz], i) => (
            <mesh key={i} position={[sx, sy, sz]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshBasicMaterial color="#FFF6C9" />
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
