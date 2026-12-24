// Renderiza o céu compartilhado pelas cenas com Three.js e React Three Fiber.
import { useEffect, useMemo, useRef } from "react";

import { Canvas, useFrame, useThree } from "@react-three/fiber";

import * as THREE from "three";

import {
  compactViewportQuery,
  reducedMotionQuery,
  useMediaQuery,
} from "../hooks/useMediaQuery";

const clamp = (value: number) => THREE.MathUtils.clamp(value, 0, 1);

interface SpaceProps {
  light: boolean;
  reducedMotion: boolean;
}

function Space({ light, reducedMotion }: SpaceProps) {
  const group = useRef<THREE.Group>(null);

  const heroVisibility = useRef(1);
  const lastVisibility = useRef(-1);

  const distance = useRef(0);
  const speed = useRef(0);

  const invalidate = useThree((state) => state.invalidate);

  const starCount = light ? 440 : 900;

  // Distribui três camadas de pontos em espiral com profundidades determinísticas. Recalcula apenas ao mudar a densidade.
  const stars = useMemo(
    () =>
      Array.from({ length: 3 }, (_, layer) => {
        const positions = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
          const angle = i * 2.399963 + layer * 1.7;

          const radius =
            1.5 + 35 * Math.sqrt(((i * 73 + layer * 19) % 997) / 997);

          positions[i * 3] = Math.cos(angle) * radius;

          positions[i * 3 + 1] = Math.sin(angle) * radius;

          positions[i * 3 + 2] = 10 - ((i * 137 + layer * 31) % 1900) / 10;
        }

        return positions;
      }),
    [starCount],
  );

  // Preserva as coordenadas originais e entrega cópias mutáveis à geometria da GPU.
  const animatedStars = useMemo(
    () => stars.map((positions) => positions.slice()),
    [stars],
  );

  useEffect(() => {
    const hero = document.getElementById("inicio");

    // A borda inferior da apresentação indica quanto dela ainda ocupa a tela. A mudança solicita um quadro no modo sob demanda.
    function updateVisibility() {
      const bounds = hero?.getBoundingClientRect();

      const visibility = bounds ? clamp(bounds.bottom / window.innerHeight) : 0;

      if (visibility !== heroVisibility.current) {
        heroVisibility.current = visibility;

        invalidate();
      }
    }

    updateVisibility();

    window.addEventListener("scroll", updateVisibility, { passive: true });

    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);

      window.removeEventListener("resize", updateVisibility);
    };
  }, [invalidate]);

  useFrame(({ camera, gl }, delta) => {
    const visibility = heroVisibility.current;

    if (visibility !== lastVisibility.current) {
      // A máscara do CSS atenua o brilho central enquanto o retrato está visível.

      gl.domElement.style.setProperty(
        "--space-center-opacity",
        String(1 - visibility * 0.55),
      );

      gl.domElement.style.setProperty("--space-opacity", String(1 - visibility * 0.05));

      lastVisibility.current = visibility;
    }

    if (reducedMotion || light) return;

    // A velocidade se ajusta gradualmente. Limitar o intervalo entre quadros evita saltos ao retomar a aba.

    const ambientSpeed = THREE.MathUtils.lerp(0.18, 0.055, visibility);

    const step = Math.min(delta, 0.05);

    speed.current = THREE.MathUtils.damp(speed.current, ambientSpeed, 3, step);

    distance.current += speed.current * step;

    camera.position.z = 12;

    if (!group.current) return;

    group.current.rotation.z +=
      step * THREE.MathUtils.lerp(0.003, 0.0008, visibility);

    // O módulo em Z recicla os pontos a cada 190 unidades. Alterar o buffer diretamente evita renderizar o React a cada quadro.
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
          10 - THREE.MathUtils.euclideanModulo(10 - z - distance.current, 190),
        );
      }

      positions.needsUpdate = true;
    });
  });

  return (
    <group ref={group}>
      {animatedStars.map((positions, index) => (
        <points
          key={index}
          frustumCulled={false}
          onAfterRender={(renderer) => {
            if (!renderer.domElement.hasAttribute("data-ready")) {
              renderer.domElement.setAttribute("data-ready", "");
            }
          }}
        >
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
          </bufferGeometry>

          <pointsMaterial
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
  const compact = useMediaQuery(compactViewportQuery);

  const touch = useMediaQuery("(pointer: coarse)");

  const reducedMotion = useMediaQuery(reducedMotionQuery);

  // Telas compactas ou com ponteiro impreciso usam menos pontos, resolução fixa e renderização sob demanda.
  const light = compact || touch;

  return (
    <Canvas
      camera={{
        position: [0, 0, 12],
        fov: 60,
        near: 0.1,
        far: 220,
      }}
      dpr={light ? 1 : [1, 1.5]}
      frameloop={light || reducedMotion ? "demand" : "always"}
      gl={{
        alpha: true,
        antialias: !light,
      }}
    >
      <Space light={light} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
