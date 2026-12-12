import { memo, useEffect, useRef, useState } from "react";

import { useGSAP } from "@gsap/react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { MapPin, FileCode2, Pause, Play } from "lucide-react";

import "../styles/about.css";

gsap.registerPlugin(ScrollTrigger);

const sourceCode = `interface Developer {
  education: string;
  experience: string[];
  focus: string;
  interests: string[];
  location: string;
}

const about: Developer = {
  education: "ADS",
  experience: [
    "Projetos próprios",
    "Projetos comerciais"
  ],
  focus: "Full Stack",
  interests: [
    "Engenharia de Software",
    "Gestão de Projetos"
  ],
  location: "Teresina, PI"
};

export default about;`;

type CodeToken = {
  text: string;
  color: string;
  start: number;
};

type SourceLine = {
  tokens: CodeToken[];
  start: number;
  length: number;
};

/** Prepara o destaque de sintaxe. */
function prepareSource(): SourceLine[] {
  let lineStart = 0;

  return sourceCode.split("\n").map((line) => {
    const parts = line.split(
      /("[^"]*"|\b(?:interface|const|export|default)\b|\bstring\b|\bDeveloper\b|\babout\b|\b\w+(?=:))/g,
    );

    let tokenStart = 0;

    const tokens = parts.map((text, index) => {
      let color = "default";

      if (text.startsWith('"')) {
        color = "string";
      } else if (["interface", "const", "export", "default"].includes(text)) {
        color = "keyword";
      } else if (["Developer", "string"].includes(text)) {
        color = "type";
      } else if (text === "about") {
        color = "variable";
      } else if (parts[index + 1]?.startsWith(":")) {
        color = "property";
      }

      const token = {
        text,
        color,
        start: tokenStart,
      };

      tokenStart += text.length;

      return token;
    });

    const result = {
      tokens,
      start: lineStart,
      length: line.length,
    };

    lineStart += line.length + 1;

    return result;
  });
}

const sourceLines = prepareSource();

type CodeLineProps = {
  line: SourceLine;
  number: number;
  visibleLength: number;
  active: boolean;
  idle: boolean;
};

/** Evita renderizações desnecessárias das linhas concluídas. */
const CodeLine = memo(function CodeLine({
  line,
  number,
  visibleLength,
  active,
  idle,
}: CodeLineProps) {
  return (
    <span className="about-code-line">
      <span className="about-line-number">{number}</span>

      <span className="about-code-text">
        {line.tokens.map((token, index) => {
          const length = Math.max(0, visibleLength - token.start);

          return (
            <span key={index} className={`about-token-${token.color}`}>
              {token.text.slice(0, length)}
            </span>
          );
        })}

        {active && (
          <span className={`about-code-cursor ${idle ? "idle" : ""}`} />
        )}
      </span>
    </span>
  );
});

/** Editor com digitação automática e controle de pausa. */
function CodeEditor() {
  const editorRef = useRef<HTMLDivElement>(null);

  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [position, setPosition] = useState(0);

  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const complete = position >= sourceCode.length;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    function handleChange() {
      setReducedMotion(media.matches);
    }

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);

  // Suspende a digitação quando o editor sai da tela.
  useEffect(() => {
    const element = editorRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  // Reinicia a digitação seis segundos após sua conclusão.
  useEffect(() => {
    if (reducedMotion || !visible || paused) return;

    const delay = complete ? 6000 : 18;

    const timer = window.setTimeout(() => {
      setPosition((current) =>
        current >= sourceCode.length ? 0 : current + 1,
      );
    }, delay);

    return () => window.clearTimeout(timer);
  }, [position, complete, visible, paused, reducedMotion]);

  const displayedPosition = reducedMotion ? sourceCode.length : position;

  return (
    <div ref={editorRef} className="about-editor">
      <div className="about-editor-header">
        <div className="about-editor-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="about-editor-filename">
          <FileCode2 size={15} />
          about.ts
        </div>

        <div className="about-editor-actions">
          {!reducedMotion && (
            <button
              type="button"
              title={paused ? "Continuar digitação" : "Pausar digitação"}
              aria-label={paused ? "Continuar digitação" : "Pausar digitação"}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onClick={() => setPaused((current) => !current)}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </div>
      </div>

      <pre className="about-sr-only">
        <code>{sourceCode}</code>
      </pre>

      <div className="about-editor-body" aria-hidden="true">
        <pre>
          <code>
            {sourceLines.map((line, index) => {
              const visibleLength = Math.max(
                0,
                Math.min(line.length, displayedPosition - line.start),
              );

              const active =
                !reducedMotion &&
                displayedPosition >= line.start &&
                displayedPosition <= line.start + line.length;

              return (
                <CodeLine
                  key={index}
                  line={line}
                  number={index + 1}
                  visibleLength={visibleLength}
                  active={active}
                  idle={active && (paused || complete)}
                />
              );
            })}
          </code>
        </pre>
      </div>

      <div className="about-editor-footer">
        <span>TypeScript</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}

/** Inclinação interativa do editor. */
function InteractiveEditor() {
  const perspectiveRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const perspective = perspectiveRef.current;
      const tilt = tiltRef.current;

      if (!perspective || !tilt) return;

      const media = gsap.matchMedia();

      media.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const rotationX = gsap.quickTo(tilt, "rotationX", {
            duration: 0.45,
            ease: "power3.out",
          });

          const rotationY = gsap.quickTo(tilt, "rotationY", {
            duration: 0.45,
            ease: "power3.out",
          });

          function handleMove(event: PointerEvent) {
            if (event.pointerType !== "mouse") return;

            const bounds = perspective!.getBoundingClientRect();

            if (!bounds.width || !bounds.height) return;

            const x = gsap.utils.clamp(
              -0.5,
              0.5,
              (event.clientX - bounds.left) / bounds.width - 0.5,
            );

            const y = gsap.utils.clamp(
              -0.5,
              0.5,
              (event.clientY - bounds.top) / bounds.height - 0.5,
            );

            rotationX.tween.duration(0.45);
            rotationY.tween.duration(0.45);

            rotationX(-y * 16);
            rotationY(x * 18);
          }

          function handleLeave() {
            rotationX(0);
            rotationY(0);

            rotationX.tween.duration(0.9);
            rotationY.tween.duration(0.9);
          }

          perspective.addEventListener("pointermove", handleMove);
          perspective.addEventListener("pointerleave", handleLeave);

          return () => {
            perspective.removeEventListener("pointermove", handleMove);
            perspective.removeEventListener("pointerleave", handleLeave);

            gsap.killTweensOf(tilt);
          };
        },
      );

      return () => media.revert();
    },
    { scope: perspectiveRef },
  );

  return (
    <div ref={perspectiveRef} className="about-perspective">
      <div ref={tiltRef} className="about-tilt">
        <CodeEditor />
      </div>
    </div>
  );
}

export default function AboutScene() {
  const sceneRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const entrance = gsap.timeline({
          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top 90%",
            end: "top 15%",
            scrub: 0.8,
          },
        });

        entrance
          .from(
            ".about-heading h2",
            {
              yPercent: 110,
              duration: 1,
              ease: "power3.out",
            },
            0,
          )
          .from(
            ".about-reveal",
            {
              opacity: 0,
              y: 25,
              stagger: 0.12,
              duration: 0.8,
            },
            0.15,
          )
          .from(
            ".about-divider",
            {
              scaleX: 0,
              duration: 1,
            },
            0.35,
          )
          .from(
            ".about-perspective",
            {
              opacity: 0,
              x: 45,
              duration: 1.2,
              ease: "power3.out",
            },
            0.1,
          );

        gsap.fromTo(
          ".about-environment",
          { xPercent: -5 },
          {
            xPercent: 8,
            ease: "none",

            scrollTrigger: {
              trigger: sceneRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          },
        );
      });

      return () => media.revert();
    },
    { scope: sceneRef },
  );

  return (
    <section
      ref={sceneRef}
      id="sobre"
      className="about-scene"
      aria-labelledby="about-title"
    >
      <div className="about-environment" aria-hidden="true" />

      <div className="about-container">
        <div className="about-copy">
          <div className="about-heading">
            <h2 id="about-title">Sobre mim.</h2>
          </div>

          <p className="about-education about-reveal">
            Estudante de Análise e Desenvolvimento de Sistemas.
          </p>

          <p className="about-description about-reveal">
            Minha experiência prática vem da criação de projetos pessoais e
            comerciais, desde o planejamento até a publicação.
          </p>

          <div className="about-divider" aria-hidden="true" />

          <div className="about-direction about-reveal">
            <h3>Objetivos profissionais</h3>

            <p>
              Atuar como desenvolvedor Full Stack e aprofundar meus
              conhecimentos em Engenharia de Software e Gestão de Projetos.
            </p>
          </div>

          <div className="about-location about-reveal">
            <MapPin size={16} strokeWidth={1.5} />

            <span>Teresina, Piauí — Brasil</span>
          </div>
        </div>

        <InteractiveEditor />
      </div>
    </section>
  );
}