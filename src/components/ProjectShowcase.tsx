// Exibe os detalhes do projeto selecionado e coordena o ciclo de vida do diálogo com a galeria.
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check, X } from "lucide-react";

import { FaGithub, FaReact } from "react-icons/fa";

import {
  SiTypescript,
  SiCss,
  SiVite,
  SiCloudflare,
  SiGsap,
  SiTailwindcss,
  SiReactrouter,
  SiSupabase,
  SiPostgresql,
} from "react-icons/si";

import type { IconType } from "react-icons";
import { projects, type Project } from "../data/projects";

import { createProjectShowcaseAnimation } from "../animations/projectShowcaseAnimations";

import { compactViewportQuery, useMediaQuery } from "../hooks/useMediaQuery";

import "../styles/projectShowcase.css";

interface ProjectShowcaseProps {
  project: Project;
  sourceElement: HTMLButtonElement;
  onClose: () => void;
}

// O nome cadastrado em projects determina o ícone. Tecnologias sem correspondência mantêm o texto.

const technologyIcons: Record<string, { icon: IconType; color: string }> = {
  React: {
    icon: FaReact,
    color: "#61DAFB",
  },
  TypeScript: {
    icon: SiTypescript,
    color: "#3178C6",
  },
  CSS: {
    icon: SiCss,
    color: "#663399",
  },
  Vite: {
    icon: SiVite,
    color: "#A78BFA",
  },
  Cloudflare: {
    icon: SiCloudflare,
    color: "#F38020",
  },
  GSAP: {
    icon: SiGsap,
    color: "#88CE02",
  },
  Tailwind: {
    icon: SiTailwindcss,
    color: "#06B6D4",
  },
  "Tailwind CSS": {
    icon: SiTailwindcss,
    color: "#06B6D4",
  },
  "React Router": {
    icon: SiReactrouter,
    color: "#F44250",
  },
  Supabase: {
    icon: SiSupabase,
    color: "#3FCF8E",
  },
  PostgreSQL: {
    icon: SiPostgresql,
    color: "#659BD3",
  },
};


export default function ProjectShowcase({
  project,
  sourceElement,
  onClose,
}: ProjectShowcaseProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeAnimationRef = useRef<(() => void) | null>(null);

  const [featuresExpanded, setFeaturesExpanded] = useState(false);

  const compact = useMediaQuery(compactViewportQuery);

  // Em telas compactas, a lista de funcionalidades depende da expansão manual.
  const showFeatures = !compact || featuresExpanded;

  const projectNumber = String(
    projects.findIndex((item) => item.id === project.id) + 1,
  ).padStart(2, "0");

  const totalProjects = String(projects.length).padStart(2, "0");

  // A abertura em tela larga parte do cartão. No layout compacto, o CSS anima a entrada do diálogo.

  useGSAP(
    () => {
      const dialog = dialogRef.current;

      if (!dialog) return;

      const previousOverflow = document.body.style.overflow;

      document.body.style.overflow = "hidden";

      dialog.showModal();

      const isCompact = window.matchMedia(compactViewportQuery).matches;

      const animation = isCompact
        ? null
        : createProjectShowcaseAnimation(
            dialog,
            sourceElement,
            sourceElement.getBoundingClientRect(),
            onClose,
          );

      // O botão e o Escape usam a mesma saída. A desmontagem restaura a rolagem e o foco no cartão.
      closeAnimationRef.current = animation?.close ?? onClose;

      return () => {
        animation?.destroy();

        dialog.close();

        document.body.style.overflow = previousOverflow;

        closeAnimationRef.current = null;

        sourceElement.focus({
          preventScroll: true,
        });
      };
    },
    { scope: dialogRef },
  );

  function handleClose() {
    closeAnimationRef.current?.();
  }

  return (
    <dialog
      ref={dialogRef}
      className="project-showcase"
      aria-labelledby="showcase-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (compact && event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="showcase-shell">
        <article className="showcase-panel">
          <div className="showcase-panel-surface" aria-hidden="true" />

          <header className="showcase-header">
            <span className="showcase-category">
              {project.type === "personal"
                ? "Projeto pessoal"
                : "Projeto comercial"}
            </span>

            <div className="showcase-header-controls">
              <span
                className="showcase-counter"
                aria-label={`Projeto ${projectNumber} de ${totalProjects}`}
              >
                {projectNumber}
                <span>/</span>
                {totalProjects}
              </span>

              <button
                type="button"
                className="showcase-close"
                onClick={handleClose}
                aria-label="Fechar projeto"
                autoFocus
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>
          </header>

          <div className="showcase-layout">

            <div className="showcase-visual">
              <img
                src={project.image}
                alt={`Interface do projeto ${project.name}`}
                className="showcase-image"
                draggable={false}
              />
            </div>


            <div className="showcase-information">
              <span className="showcase-project-category">
                {project.category}
              </span>

              <h2 id="showcase-title" className="showcase-title">
                {project.name}
              </h2>

              {compact && <div className="showcase-segments" role="group" aria-label="Informa??es do projeto">
                <button type="button" aria-pressed={!featuresExpanded} onClick={() => setFeaturesExpanded(false)}>Vis?o geral</button>
                <button type="button" aria-pressed={featuresExpanded} onClick={() => setFeaturesExpanded(true)}>Funcionalidades</button>
              </div>}
              <div className="showcase-details">
                <p className="showcase-description" hidden={compact && featuresExpanded}>{project.description}</p>
                <section className="showcase-section" hidden={!showFeatures}>
                  {!compact && <h3>Funcionalidades</h3>}
                  <ul className="showcase-features">{project.features.map(feature => <li key={feature}><Check size={15} aria-hidden="true" /><span>{feature}</span></li>)}</ul>
                </section>
              </div>

              {project.technologies.length > 0 && (
                <section className="showcase-section showcase-technology-section">
                  <h3>Tecnologias</h3>

                  <div className="showcase-technologies">
                    {project.technologies.map((technology) => {
                      const item = technologyIcons[technology];

                      const Icon = item?.icon;

                      return (
                        <div key={technology} className="showcase-technology">
                          {Icon && (
                            <Icon
                              size={26}
                              color={item.color}
                              aria-hidden="true"
                            />
                          )}

                          <span>{technology}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}


              <div className="showcase-actions">
                {project.website && (
                  <a
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="showcase-button showcase-button--primary"
                  >
                    Visitar projeto
                    <ArrowUpRight size={17} />
                  </a>
                )}

                {project.type === "personal" && project.repository && (
                  <a
                    href={project.repository}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="showcase-button"
                  >
                    <FaGithub size={18} />
                    GitHub
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </dialog>
  );
}
