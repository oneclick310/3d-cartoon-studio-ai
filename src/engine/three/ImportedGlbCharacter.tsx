import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface ImportedGlbCharacterProps {
  buffer: ArrayBuffer;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export function ImportedGlbCharacter({
  buffer,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: ImportedGlbCharacterProps) {
  const [sceneObj, setSceneObj] = useState<THREE.Group | null>(null);

  useEffect(() => {
    let disposed = false;
    const loader = new GLTFLoader();
    const bufferCopy = buffer.slice(0);

    loader.parse(
      bufferCopy,
      '',
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;

        // Normalize bounding box so imported CC0 models rest cleanly on y=0 at ~1.65 units tall
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.01);
        const targetHeight = 1.65;
        const normScale = targetHeight / maxDim;

        const wrapper = new THREE.Group();
        root.scale.setScalar(normScale);
        root.position.set(
          -center.x * normScale,
          -box.min.y * normScale,
          -center.z * normScale
        );
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        wrapper.add(root);
        setSceneObj(wrapper);
      },
      () => {
        if (!disposed) setSceneObj(null);
      }
    );

    return () => {
      disposed = true;
      setSceneObj((prev) => {
        if (prev) {
          prev.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.geometry?.dispose();
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => m?.dispose());
            }
          });
        }
        return null;
      });
    };
  }, [buffer]);

  if (!sceneObj) return null;

  return (
    <primitive
      object={sceneObj}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
}
