import { useMemo, useRef } from "react";

import { Canvas, useFrame } from "@react-three/fiber";

import * as THREE from "three";

interface WorldProps {
  progress: number;
  reducedMotion: boolean;
}

const boundaries = [0.1, 0.31, 0.52, 0.73, 0.94];

function Space({ progress, reducedMotion }: WorldProps) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.PointsMaterial>(null);

  const stars = useMemo(
    () =>
      Array.from({ length: 3 }, (_, layer) => {
        const positions = new Float32Array(900 * 3);

        for (let i = 0; i < 900; i++) {
          const angle = i * 2.399963 + layer * 1.7;

          const radius =
            1.5 + 35 * Math.sqrt(((i * 73 + layer * 19) % 997) / 997);

          positions[i * 3] = Math.cos(angle) * radius;

          positions[i * 3 + 1] = Math.sin(angle) * radius;

          positions[i * 3 + 2] = 10 - ((i * 137 + layer * 31) % 1900) / 10;
        }

        return positions;
      }),
    [],
  );

  useFrame(({ camera, clock }, delta) => {
    const pulse = Math.max(
      ...boundaries.map((boundary) =>
        Math.exp(-Math.pow((progress - boundary) / 0.014, 2)),
      ),
    );

    const travel =
      progress * 100 +
      boundaries.reduce(
        (sum, boundary) =>
          sum + 4 * (1 + Math.tanh((progress - boundary) / 0.012)),
        0,
      );

    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      12 - travel,
      5,
      delta,
    );

    camera.position.x = Math.sin(progress * 6) * 0.7;

    camera.lookAt(0, 0, camera.position.z - 20);

    if (group.current) {
      group.current.rotation.z = reducedMotion
        ? 0
        : clock.elapsedTime * 0.003 + progress * 0.12;
    }

    if (material.current) {
      material.current.size = 0.055 + pulse * 0.035;
    }
  });

  return (
    <group ref={group}>
      {stars.map((positions, index) => (
        <points key={index}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
          </bufferGeometry>

          <pointsMaterial
            ref={index === 2 ? material : undefined}
            color={["#7996c4", "#d6e5ff", "#ffffff"][index]}
            size={[0.035, 0.045, 0.055][index]}
            opacity={[0.38, 0.65, 0.85][index]}
            transparent
            depthWrite={false}
            sizeAttenuation
          />
        </points>
      ))}
    </group>
  );
}

export default function SpaceBackground(props: WorldProps) {
  return (
    <div className="immersive-world" aria-hidden="true">
      <Canvas
        camera={{
          position: [0, 0, 12],
          fov: 60,
          near: 0.1,
          far: 220,
        }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <Space {...props} />
      </Canvas>

      <div className="immersive-world-vignette" />
    </div>
  );
}