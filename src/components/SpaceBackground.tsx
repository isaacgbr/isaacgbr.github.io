import { useMemo, useRef } from "react";

import { Canvas, useFrame } from "@react-three/fiber";

import * as THREE from "three";

const boundaries = [0.1, 0.31, 0.52, 0.73, 0.94];

const clamp = (value: number) => THREE.MathUtils.clamp(value, 0, 1);

function Space() {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.PointsMaterial>(null);

  const distance = useRef(0);
  const speed = useRef(0);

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

  useFrame(({ camera, gl }, delta) => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const hero = document.getElementById("inicio");
    const heroBounds = hero?.getBoundingClientRect();

    const heroVisibility = heroBounds
      ? clamp(heroBounds.bottom / window.innerHeight)
      : 0;

    // Reduz as estrelas na região central da Home.
    const centerOpacity = 1 - heroVisibility * 0.55;

    gl.domElement.style.setProperty(
      "--space-center-opacity",
      String(centerOpacity),
    );

    gl.domElement.style.opacity = String(1 - heroVisibility * 0.05);

    if (reducedMotion) return;

    const development = document.getElementById("desenvolvimento");

    const bounds = development?.getBoundingClientRect();

    const progress = clamp(Number(development?.dataset.spaceProgress ?? 0));

    const isDevelopment =
      development?.classList.contains("immersive-development--active") &&
      bounds &&
      Math.abs(bounds.top) < 5;

    const pulse = isDevelopment
      ? Math.max(
          ...boundaries.map((boundary) =>
            Math.exp(-Math.pow((progress - boundary) / 0.014, 2)),
          ),
        )
      : 0;

    // Movimento mais lento durante a apresentação.
    const ambientSpeed = THREE.MathUtils.lerp(0.18, 0.055, heroVisibility);

    const targetSpeed = isDevelopment ? 0.65 + pulse * 12 : ambientSpeed;

    const step = Math.min(delta, 0.05);

    speed.current = THREE.MathUtils.damp(speed.current, targetSpeed, 3, step);

    distance.current += speed.current * step;

    camera.position.z = 12;

    if (group.current) {
      group.current.rotation.z +=
        step * THREE.MathUtils.lerp(0.003, 0.0008, heroVisibility);

      group.current.children.forEach((child, index) => {
        const points = child as THREE.Points;

        const positions = points.geometry.getAttribute(
          "position",
        ) as THREE.BufferAttribute;

        const original = stars[index];

        for (let i = 0; i < positions.count; i++) {
          const z = original[i * 3 + 2];

          positions.setZ(
            i,
            10 -
              THREE.MathUtils.euclideanModulo(10 - z - distance.current, 190),
          );
        }

        positions.needsUpdate = true;
      });
    }

    if (material.current) {
      material.current.size = THREE.MathUtils.damp(
        material.current.size,
        0.055 + pulse * 0.035,
        4,
        step,
      );
    }
  });

  return (
    <group ref={group}>
      {stars.map((positions, index) => (
        <points key={index} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions.slice(), 3]}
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

export default function SpaceBackground() {
  return (
    <div className="global-space-background" aria-hidden="true">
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
        }}
      >
        <Space />
      </Canvas>

      <div className="global-space-vignette" />
    </div>
  );
}