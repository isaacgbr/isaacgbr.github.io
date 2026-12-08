import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { ArrowUpRight, Check, X } from "lucide-react";

import { FaGithub, FaReact } from "react-icons/fa6";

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
import type { Project } from "../data/projects";

import { createProjectShowcaseAnimation } from "../animations/projectShowcaseAnimations";

import "../styles/projectShowcase.css";

interface ProjectShowcaseProps {
  project: Project;
  sourceElement: HTMLButtonElement;
  onClose: () => void;
}

/* Define a identidade visual de cada tecnologia */
interface TechnologyIdentity {
  icon: IconType;
  color: string;
}

/* Centraliza os ícones e as cores das tecnologias */
const technologyIcons: Record<string, TechnologyIdentity> = {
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

/**
 * Apresenta os detalhes de um projeto por meio
 * de uma transformação cinematográfica.
 */
export default function ProjectShowcase({
  project,
  sourceElement,
  onClose,
}: ProjectShowcaseProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeAnimationRef = useRef<(() => void) | null>(null);

  /* Inicializa a apresentação e sua transformação */
  useGSAP(
    () => {
      const dialog = dialogRef.current;

      if (!dialog) return;

      const gallery = sourceElement.closest(".projects-scene");

      gallery?.classList.add("is-showcasing");

      const previousOverflow = document.body.style.overflow;

      document.body.style.overflow = "hidden";

      dialog.showModal();

      /* Mede o card após estabilizar o layout */
      const sourceBounds = sourceElement.getBoundingClientRect();

      const animation = createProjectShowcaseAnimation(
        dialog,
        sourceElement,
        sourceBounds,
        onClose,
      );

      closeAnimationRef.current = animation.close;

      /* Restaura a navegação ao desmontar */
      return () => {
        animation.destroy();

        dialog.close();

        document.body.style.overflow = previousOverflow;

        gallery?.classList.remove("is-showcasing");

        closeAnimationRef.current = null;

        sourceElement.focus({
          preventScroll: true,
        });
      };
    },
    { scope: dialogRef },
  );

  /* Executa o fechamento cinematográfico */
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
    >
      {/* Ambiente cinematográfico */}
      <div className="showcase-environment" aria-hidden="true" />

      <div className="showcase-shell">
        {/* Navegação superior */}
        <header className="showcase-header">
          <span className="showcase-category">{project.category}</span>

          <button
            type="button"
            className="showcase-close"
            onClick={handleClose}
            aria-label="Fechar apresentação"
            autoFocus
          >
            <X size={24} strokeWidth={1.5} />
          </button>
        </header>

        {/* Composição principal */}
        <div className="showcase-layout">
          {/* Apresentação visual do projeto */}
          <div className="showcase-visual">
            <div className="showcase-device">
              <div className="showcase-device-lid">
                <div className="showcase-device-camera" aria-hidden="true" />

                <div className="showcase-device-screen">
                  <img
                    src={project.image}
                    alt={`Interface do projeto ${project.name}`}
                    className="showcase-device-image"
                    draggable={false}
                  />
                </div>
              </div>

              <div className="showcase-device-base" aria-hidden="true" />

              <div className="showcase-device-shadow" aria-hidden="true" />
            </div>
          </div>

          {/* Informações sobre o projeto */}
          <div className="showcase-information">
            <h2 id="showcase-title" className="showcase-title">
              {project.name}
            </h2>

            <p className="showcase-description">{project.description}</p>

            {/* Funcionalidades desenvolvidas */}
            {project.features.length > 0 && (
              <section className="showcase-section">
                <h3>Funcionalidades</h3>

                <ul className="showcase-features">
                  {project.features.map((feature) => (
                    <li key={feature}>
                      <Check size={15} strokeWidth={1.5} aria-hidden="true" />

                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Identidade visual das tecnologias */}
            {project.technologies.length > 0 && (
              <section className="showcase-section">
                <h3>Tecnologias</h3>

                <div className="showcase-technologies">
                  {project.technologies.map((technology) => {
                    const item = technologyIcons[technology];

                    const Icon = item?.icon;

                    return (
                      <div key={technology} className="showcase-technology">
                        {Icon && (
                          <Icon
                            size={28}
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

            {/* Acessos públicos disponíveis */}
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
      </div>

      {/* Superfície temporária com a mesma imagem */}
      <div className="showcase-transition" aria-hidden="true">
        <img
          src={project.image}
          alt=""
          className="showcase-transition-image"
          draggable={false}
        />
      </div>
    </dialog>
  );
}