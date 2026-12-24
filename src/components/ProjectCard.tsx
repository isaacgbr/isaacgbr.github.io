// Exibe a captura do projeto em um botão e entrega o elemento de origem à galeria quando acionado.
import type { Project } from "../data/projects";

interface ProjectCardProps {
  project: Project;
  position: number;
  onSelect: (project: Project, element: HTMLButtonElement) => void;
}

export default function ProjectCard({
  project,
  position,
  onSelect,
}: ProjectCardProps) {
  // Apenas o cartão central entra na ordem de tabulação e anuncia a abertura de um diálogo.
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