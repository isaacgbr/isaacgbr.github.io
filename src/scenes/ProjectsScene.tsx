import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import ProjectCard from "../components/ProjectCard";
import ProjectShowcase from "../components/ProjectShowcase";

import { projects, type Project } from "../data/projects";

import {
  createProjectsAnimations,
  createProjectsDrag,
} from "../animations/projectsAnimations";

import "../styles/projects.css";

interface ProjectSelection {
  project: Project;
  element: HTMLButtonElement;
}

/**
 * Organiza a galeria cinematográfica, a navegação
 * e a apresentação individual dos projetos.
 */
export default function ProjectsScene() {
  const projectsRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const [selection, setSelection] = useState<ProjectSelection | null>(null);

  const activeProject = projects[activeIndex];

  /* Inicializa as animações e o arraste */

  useGSAP(
    () => {
      if (!projectsRef.current || !galleryRef.current) {
        return;
      }

      const cleanupAnimations = createProjectsAnimations(projectsRef.current);

      const cleanupDrag = createProjectsDrag(
        galleryRef.current,
        (direction) => {
          setActiveIndex((current) => {
            return (current + direction + projects.length) % projects.length;
          });
        },
      );

      return () => {
        cleanupAnimations();
        cleanupDrag?.();
      };
    },
    { scope: projectsRef },
  );

  /* Navegação circular entre os projetos */

  function navigate(direction: number) {
    if (selection) return;

    setActiveIndex((current) => {
      return (current + direction + projects.length) % projects.length;
    });
  }

  /* Navegação direta pelos indicadores */

  function navigateTo(index: number) {
    if (selection) return;

    setActiveIndex(index);
  }

  /* Calcula a posição relativa dos cards */

  function getPosition(index: number) {
    const total = projects.length;

    let position = (index - activeIndex + total) % total;

    if (position > total / 2) {
      position -= total;
    }

    return position;
  }

  /* Seleciona ou abre o projeto central */

  function handleProjectSelect(project: Project, element: HTMLButtonElement) {
    if (selection) return;

    const index = projects.findIndex((item) => item.id === project.id);

    if (index === -1) return;

    if (index !== activeIndex) {
      setActiveIndex(index);
      return;
    }

    setSelection({
      project,
      element,
    });
  }

  /* Retorna à galeria preservando sua posição */

  function handleShowcaseClose() {
    setSelection(null);
  }

  return (
    <>
      <section
        ref={projectsRef}
        id="projetos"
        tabIndex={-1}
        className="projects-scene"
        aria-labelledby="projects-title"
      >
        {/* Iluminação ambiental */}

        <div className="projects-environment" aria-hidden="true" />

        {/* Identidade da cena */}

        <div className="projects-heading">
          <h2 id="projects-title">Projetos</h2>

          <p>Conheça meu trabalho na prática.</p>
        </div>

        {/* Galeria interativa */}

        <div ref={galleryRef} className="projects-gallery">
          <div className="projects-track">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                position={getPosition(index)}
                onSelect={handleProjectSelect}
              />
            ))}
          </div>
        </div>

        {/* Controles e identificação do projeto */}

        <div className="projects-controls">
          <button
            type="button"
            className="projects-prev"
            onClick={() => navigate(-1)}
            aria-label="Projeto anterior"
          >
            <ArrowLeft size={19} strokeWidth={1.5} />
          </button>

          <div className="projects-caption" aria-live="polite">
            <span className="projects-mobile-counter">
              {String(activeIndex + 1).padStart(2, "0")}
              {" / "}
              {String(projects.length).padStart(2, "0")}
            </span>

            <h3>{activeProject.name}</h3>

            <p>{activeProject.category}</p>
          </div>

          <button
            type="button"
            className="projects-next"
            onClick={() => navigate(1)}
            aria-label="Próximo projeto"
          >
            <ArrowRight size={19} strokeWidth={1.5} />
          </button>

          {/* Indicadores interativos mobile */}

          <div
            className="projects-mobile-pagination"
            role="group"
            aria-label="Selecionar projeto"
          >
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                className={index === activeIndex ? "is-active" : undefined}
                aria-label={`Selecionar ${project.name}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => navigateTo(index)}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        {/* Indicadores desktop */}

        <div className="projects-pagination" aria-hidden="true">
          {projects.map((project, index) => (
            <span
              key={project.id}
              className={index === activeIndex ? "is-active" : undefined}
            />
          ))}
        </div>
      </section>

      {/* Apresentação imersiva do projeto selecionado */}

      {selection && (
        <ProjectShowcase
          key={selection.project.id}
          project={selection.project}
          sourceElement={selection.element}
          onClose={handleShowcaseClose}
        />
      )}
    </>
  );
}