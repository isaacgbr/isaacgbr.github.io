// Apresenta o perfil profissional em texto e em um editor que simula a digitação de um trecho TypeScript.
import { memo, useEffect, useRef, useState } from "react";

import { useGSAP } from "@gsap/react";

import gsap from "gsap";

import { MapPin, FileCode2, Pause, Play, X, Code2 } from "lucide-react";

import {
  compactViewportQuery,
  reducedMotionQuery,
  useMediaQuery,
  wideViewportQuery,
} from "../hooks/useMediaQuery";

import { createAnimatedContent } from "../animations/animatedContent";

import "../styles/about.css";

// A versão com cartão e diálogo atende telas compactas em retrato ou com até 500 px de altura.
const spatialViewportQuery =
  "(max-width: 1024px) and (orientation: portrait), " +
  "(max-width: 1024px) and (max-height: 500px)";

const sourceCode = `interface Developer {
  role: string;
  education: string;
  focus: string;
  interests: string[];
  location: string;
}

const about: Developer = {
  role: "Web Developer",
  education: "ADS — Em conclusão",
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

// Calcula uma vez as cores e os deslocamentos dos trechos para recortar cada linha durante a digitação.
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

type CodeEditorProps = {
  floating?: boolean;
  onClose?: () => void;
};

/** Editor compartilhado entre desktop e dispositivos compactos. */
function CodeEditor({ floating = false, onClose }: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [position, setPosition] = useState(0);

  const compact = useMediaQuery(compactViewportQuery);
  const reducedMotion = useMediaQuery(reducedMotionQuery);

  // O editor flutuante, as telas compactas e a preferência por movimento reduzido exibem o código completo.
  const showFullCode = reducedMotion || compact || floating;

  const complete = position >= sourceCode.length;

  // Suspende a digitação quando o editor sai da tela.
  useEffect(() => {
    const element = editorRef.current;

    if (!element || showFullCode) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [showFullCode]);

  // A digitação avança um caractere por vez e mantém o texto completo por seis segundos antes de reiniciar.
  useEffect(() => {
    if (showFullCode || !visible || paused) return;

    const delay = complete ? 6000 : 18;

    const timer = window.setTimeout(() => {
      setPosition((current) =>
        current >= sourceCode.length ? 0 : current + 1,
      );
    }, delay);

    return () => window.clearTimeout(timer);
  }, [position, complete, visible, paused, showFullCode]);

  const displayedPosition = showFullCode ? sourceCode.length : position;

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
          {!showFullCode && (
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

          {onClose && (
            <button
              type="button"
              aria-label="Fechar editor"
              title="Fechar editor"
              onClick={onClose}
            >
              <X size={18} />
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
                !showFullCode &&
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

// A posição do mouse na área de perspectiva controla a inclinação do editor interno, sem alterar a área de medição.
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
        `${wideViewportQuery} and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`,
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

// O cartão abre o editor em um diálogo. A limpeza do efeito restaura a rolagem e devolve o foco ao botão ainda montado.
function SpatialEditorCard() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!opened) return;

    const dialog = dialogRef.current;
    const trigger = triggerRef.current;

    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      if (trigger?.isConnected) {
        trigger.focus({
          preventScroll: true,
        });
      }
    };
  }, [opened]);

  function closeEditor() {
    setOpened(false);
  }

  return (
    <div className="about-spatial-experience">
      <button
        ref={triggerRef}
        type="button"
        className="about-spatial-card"
        aria-haspopup="dialog"
        aria-expanded={opened}
        aria-label="Abrir perfil em código TypeScript"
        onClick={() => setOpened(true)}
      >
        <span className="about-card-language">TypeScript</span>

        <Code2 size={42} strokeWidth={1.3} aria-hidden="true" />

        <span className="about-card-filename">about.ts</span>

        <span className="about-card-indicator" aria-hidden="true" />
      </button>

      {opened && (
        <dialog
          ref={dialogRef}
          className="about-spatial-dialog"
          aria-label="Perfil em código TypeScript"
          onCancel={(event) => {
            event.preventDefault();
            closeEditor();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          <CodeEditor floating onClose={closeEditor} />
        </dialog>
      )}
    </div>
  );
}

export default function AboutScene() {
  const sceneRef = useRef<HTMLElement>(null);

  const spatialLayout = useMediaQuery(spatialViewportQuery);

  useGSAP(
    () => {
      if (!sceneRef.current) return;

      return createAnimatedContent(
        sceneRef.current,
        ".about-heading, .about-reveal, .about-divider, .about-perspective, .about-spatial-experience",
        {
          distance: 20,
          duration: 0.8,
          stagger: 0.1,
          blur: 0,
        },
      );
    },
    {
      scope: sceneRef,
      dependencies: [spatialLayout],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={sceneRef}
      id="sobre"
      tabIndex={-1}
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
            Desenvolvedor Web Freelancer.
          </p>

          <p className="about-description about-reveal">
            Estudante de Análise e Desenvolvimento de Sistemas, em fase de
            conclusão. Desenvolvo sites e aplicações web, desde o planejamento
            até a publicação.
          </p>

          <div className="about-divider" aria-hidden="true" />

          <div className="about-direction about-reveal">
            <h3>Objetivos profissionais</h3>

            <p>
              Integrar uma equipe de tecnologia, evoluir no desenvolvimento Full
              Stack e aprofundar meus conhecimentos em Engenharia de Software e
              Gestão de Projetos.
            </p>
          </div>

          <div className="about-location about-reveal">
            <MapPin size={16} strokeWidth={1.5} />

            <span>Teresina, Piauí — Brasil</span>
          </div>
        </div>

        {spatialLayout ? <SpatialEditorCard /> : <InteractiveEditor />}
      </div>
    </section>
  );
}