import type { Project } from "../data/projects";

interface ProjectCardProps {
  project: Project;
  position: number;
  onSelect: (project: Project, element: HTMLButtonElement) => void;
}

/**
 * Apresenta a captura real do projeto na galeria
 * e fornece a referência para sua expansão.
 */
export default function ProjectCard({
  project,
  position,
  onSelect,
}: ProjectCardProps) {
  const isActive = position === 0;

  return (
    <button
      type="button"
      className={`project-card project-card--${project.id}`}
      data-position={position}
      onClick={(event) => onSelect(project, event.currentTarget)}
      tabIndex={isActive ? 0 : -1}
      aria-haspopup={isActive ? "dialog" : undefined}
      aria-label={
        isActive ? `Explorar ${project.name}` : `Selecionar ${project.name}`
      }
    >
      {/* Captura real da interface do projeto */}
      <img
        src={project.image}
        alt={`Interface do projeto ${project.name}`}
        className="project-card-image"
        loading="eager"
        draggable={false}
      />
    </button>
  );
}