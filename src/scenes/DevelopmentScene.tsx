import { useEffect, useRef, useState } from "react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import SpaceBackground from "../components/development/SpaceBackground";
import DevelopmentExperience from "../components/development/DevelopmentExperience";

import "../styles/development.css";

gsap.registerPlugin(ScrollTrigger);

const query =
  "(min-width: 1000px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

const ranges = [0.1, 0.31, 0.52, 0.73, 0.94];

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export default function DevelopmentScene() {
  const root = useRef<HTMLElement>(null);

  const [progress, setProgress] = useState(0);

  const [immersive, setImmersive] = useState(
    () => window.matchMedia(query).matches,
  );

  const chapter =
    progress < ranges[0]
      ? -1
      : progress >= ranges[4]
        ? 4
        : ranges.slice(0, 4).findIndex((_, i) => progress < ranges[i + 1]);

  const local =
    chapter >= 0 && chapter < 4
      ? clamp(
          (progress - ranges[chapter]) /
            (ranges[chapter + 1] - ranges[chapter]),
        )
      : 0;

  useEffect(() => {
    const media = window.matchMedia(query);

    const update = () => setImmersive(media.matches);

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      if (!root.current || !immersive) return;

      const state = { value: 0 };

      gsap.to(state, {
        value: 1,
        ease: "none",

        onUpdate: () => setProgress(state.value),

        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${Math.max(9000, window.innerHeight * 11)}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
    },
    {
      scope: root,
      dependencies: [immersive],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={root}
      id="desenvolvimento"
      aria-label="Tecnologias e Competências"
      className={`immersive-development ${
        immersive
          ? "immersive-development--active"
          : "immersive-development--static"
      }`}
    >
      <div className="immersive-background" aria-hidden="true" />

      {immersive ? (
        <>
          <SpaceBackground progress={progress} reducedMotion={false} />

          <div className="immersive-content">
            {chapter !== 4 && (
              <DevelopmentExperience
                key={chapter}
                chapter={chapter}
                progress={progress}
                localProgress={local}
                reducedMotion={false}
              />
            )}
          </div>

          <div className="immersive-progress" aria-hidden="true">
            <div
              style={{
                transform: `scaleX(${progress})`,
              }}
            />
          </div>
        </>
      ) : (
        <div className="immersive-static-content">
          {[-1, 0, 1, 2, 3].map((i) => (
            <DevelopmentExperience
              key={i}
              chapter={i}
              progress={0}
              localProgress={1}
              reducedMotion
            />
          ))}
        </div>
      )}
    </section>
  );
}