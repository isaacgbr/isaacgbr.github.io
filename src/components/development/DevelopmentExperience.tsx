import { useEffect, useState } from "react";

import {
  ArrowRight,
  Check,
  ChevronRight,
  Code2,
  Database,
  GitBranch,
  Globe,
  Layers3,
  Terminal,
  Zap,
  Braces,
  KeyRound,
  Bot,
  SquareTerminal,
} from "lucide-react";

import { chapters } from "../../data/developmentData";
import type { Technology } from "../../data/developmentData";

interface DevelopmentExperienceProps {
  chapter: number;
  progress: number;
  localProgress: number;
  reducedMotion: boolean;
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function reveal(progress: number, start: number, duration = 0.2) {
  return clamp((progress - start) / duration);
}

/* Dados compartilhados */

const projects = [
  {
    id: 1,
    title: "Website",
    type: "Frontend",
    status: "completed",
  },
  {
    id: 2,
    title: "API REST",
    type: "Backend",
    status: "active",
  },
  {
    id: 3,
    title: "Web App",
    type: "Full Stack",
    status: "active",
  },
];

const tasks = [
  ["1", "Interface", "1"],
  ["2", "Endpoints", "2"],
  ["3", "Validação", "2"],
];

/* Tecnologias */

function TechnologyIcon({ technology }: { technology: Technology }) {
  const [failed, setFailed] = useState(false);

  const customIcons = {
    GSAP: Zap,
    "REST API": Braces,
    JWT: KeyRound,
    SQL: Database,
    ChatGPT: Bot,
    Codex: SquareTerminal,
  };

  const Icon = customIcons[technology.name as keyof typeof customIcons];

  if (Icon) {
    return (
      <span className="immersive-custom-icon">
        <Icon size={29} strokeWidth={1.5} />
      </span>
    );
  }

  if (!technology.icon || failed) {
    return (
      <span className="immersive-technology-symbol">
        {technology.symbol ?? technology.name.slice(0, 3).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={technology.icon}
      alt=""
      className={technology.monochrome ? "immersive-monochrome" : undefined}
      onError={() => setFailed(true)}
    />
  );
}

function Technologies({
  chapter,
  progress,
}: {
  chapter: number;
  progress: number;
}) {
  return (
    <div className="immersive-technologies">
      {chapters[chapter].technologies.map((technology, index) => {
        const visibility = reveal(progress, 0.12 + index * 0.055, 0.18);

        return (
          <article
            className="immersive-technology"
            key={technology.name}
            style={{
              opacity: visibility,
              transform: `translateY(${(1 - visibility) * 18}px)`,
            }}
          >
            <TechnologyIcon technology={technology} />

            <div>
              <h3>{technology.name}</h3>
              <p>{technology.description}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* Componentes compartilhados */

function WindowBar({ title, label }: { title: string; label?: string }) {
  return (
    <div className="immersive-window-bar">
      <div className="immersive-window-dots">
        <i />
        <i />
        <i />
      </div>

      <span>{title}</span>

      {label && <small>{label}</small>}
    </div>
  );
}

function HighlightedCode({
  code,
  progress,
}: {
  code: string;
  progress: number;
}) {
  const visibleLength = Math.floor(code.length * clamp(progress));

  const lines = code.split("\n");

  const lineOffsets = lines.map((_, index) =>
    lines.slice(0, index).reduce((total, line) => total + line.length + 1, 0),
  );

  const tokenPattern =
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|function|return|async|await|interface|export|type|model|SELECT|FROM|WHERE|Int|String|DateTime|number|string)\b|\b\d+\b|[<>{}()[\]=])/g;

  return (
    <div className="immersive-code">
      {lines.map((line, index) => {
        const lineStart = lineOffsets[index];

        const visibleCharacters = Math.max(
          0,
          Math.min(line.length, visibleLength - lineStart),
        );

        const visibleLine = line.slice(0, visibleCharacters);

        const active = visibleLength >= lineStart;

        const cursor =
          progress < 1 &&
          visibleLength >= lineStart &&
          visibleLength <= lineStart + line.length;

        return (
          <div className="immersive-code-line" key={index}>
            <span
              className="immersive-line-number"
              style={{
                opacity: active ? 1 : 0.2,
              }}
            >
              {index + 1}
            </span>

            <code>
              {visibleLine.split(tokenPattern).map((token, tokenIndex) => {
                let className = "";

                if (/^["']/.test(token)) {
                  className = "syntax-string";
                } else if (/^\d+$/.test(token)) {
                  className = "syntax-number";
                } else if (
                  /^(const|function|return|async|await|interface|export|type|model|SELECT|FROM|WHERE|Int|String|DateTime|number|string)$/.test(
                    token,
                  )
                ) {
                  className = "syntax-keyword";
                } else if (/^[<>{}()[\]=]$/.test(token)) {
                  className = "syntax-punctuation";
                }

                return (
                  <span className={className} key={tokenIndex}>
                    {token}
                  </span>
                );
              })}

              {cursor && <i className="immersive-code-cursor" />}
            </code>
          </div>
        );
      })}
    </div>
  );
}

/* Exemplos de código */

const frontendCode = `import ProjectCard from "./ProjectCard";

type Project = {
  id: number;
  title: string;
  type: string;
  status: string;
};

function Projects({ projects }: {
  projects: Project[];
}) {
  return <main>
    <h1>Meus projetos</h1>
    {projects.map(p => (
      <ProjectCard key={p.id} project={p} />
    ))}
  </main>;
}`;

const backendCode = `// routes.ts
router.get("/projects", controller.list);

// controller.ts
async function list(req: Request, res: Response) {
  const data = await service.findAll();
  res.status(200).json(data);
}

// service.ts
const findAll = () => repository.findAll();

// repository.ts
const findAll = () => prisma.project.findMany();`;

const databaseCode = `model Project {
  id     Int @id @default(autoincrement())
  title  String
  type   String
  status String
  tasks  Task[]
}

model Task {
  id        Int @id @default(autoincrement())
  title     String
  projectId Int
  project   Project @relation(
    fields: [projectId], references: [id]
  )
}`;

const responseCode = `[
  {"id":1,"title":"Website",
   "type":"Frontend","status":"completed"},
  {"id":2,"title":"API REST",
   "type":"Backend","status":"active"},
  {"id":3,"title":"Web App",
   "type":"Full Stack","status":"active"}
]`;

/* FRONTEND */

function ApplicationPreview({ progress }: { progress: number }) {
  return (
    <div className="immersive-application">
      <WindowBar title="localhost:5173" label="Preview" />

      <div
        className="application-header"
        style={{
          opacity: reveal(progress, 0.05),
        }}
      >
        <div className="application-brand">
          <Layers3 size={18} />
          <strong>Projects</strong>
        </div>

        <span>Workspace</span>
      </div>

      <div className="application-body">
        <div
          className="application-title"
          style={{
            opacity: reveal(progress, 0.12),
          }}
        >
          <h3>Meus projetos</h3>
          <span>{projects.length} projetos</span>
        </div>

        {projects.map((project, index) => {
          const visibility = reveal(progress, 0.18 + index * 0.14);

          return (
            <div
              className="application-project"
              key={project.id}
              style={{
                opacity: visibility,
                transform: `translateX(${(1 - visibility) * 20}px)`,
              }}
            >
              <div className="application-project-icon">
                <Code2 size={19} strokeWidth={1.5} />
              </div>

              <div>
                <strong>{project.title}</strong>
                <small>{project.type}</small>
              </div>

              <span className="application-status">
                {project.status === "completed" ? "Concluído" : "Em andamento"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FrontendExperience({ progress }: { progress: number }) {
  const construction = reveal(progress, 0.02, 0.65);

  return (
    <div className="immersive-frontend">
      <div
        className="immersive-window frontend-editor"
        style={{
          transform: `
            perspective(1400px)
            rotateY(${8 - construction * 8}deg)
            translateX(${(1 - construction) * -25}px)
          `,
        }}
      >
        <WindowBar title="Projects.tsx" label="React + TypeScript" />

        <HighlightedCode code={frontendCode} progress={construction} />
      </div>

      <div className="frontend-connection" aria-hidden="true">
        <div
          style={{
            transform: `scaleX(${construction})`,
          }}
        />

        <ArrowRight size={18} />
      </div>

      <div
        className="immersive-window frontend-preview"
        style={{
          transform: `
            perspective(1400px)
            rotateY(${-8 + construction * 8}deg)
          `,
        }}
      >
        <ApplicationPreview progress={construction} />
      </div>
    </div>
  );
}

/* BACKEND */

function BackendExperience({ progress }: { progress: number }) {
  const flow = reveal(progress, 0.02, 0.55);

  const steps = [
    {
      title: "Request",
      detail: "GET /projects",
    },
    {
      title: "Controller",
      detail: "HTTP",
    },
    {
      title: "Service",
      detail: "Regras de negócio",
    },
    {
      title: "Repository",
      detail: "Acesso aos dados",
    },
    {
      title: "Database",
      detail: "Persistência via Prisma",
    },
  ];

  return (
    <div className="immersive-backend">
      <div className="backend-flow">
        <div className="backend-flow-track">
          <div
            style={{
              transform: `scaleX(${flow})`,
            }}
          />
        </div>

        {steps.map((step, index) => {
          const active = flow >= index / (steps.length - 1);

          return (
            <div
              key={step.title}
              className={`backend-node ${active ? "backend-node--active" : ""}`}
            >
              <div className="backend-node-marker">
                {active ? <Check size={15} /> : <span>0{index + 1}</span>}
              </div>

              <strong>{step.title}</strong>
              <small>{step.detail}</small>
            </div>
          );
        })}
      </div>

      <div className="backend-workspace">
        <div className="immersive-window">
          <WindowBar title="Camadas da API" label="Express" />

          <HighlightedCode
            code={backendCode}
            progress={reveal(progress, 0.05, 0.55)}
          />
        </div>

        <div
          className="immersive-window backend-response"
          style={{
            opacity: reveal(progress, 0.32, 0.2),
            transform: `translateY(${
              (1 - reveal(progress, 0.32, 0.2)) * 18
            }px)`,
          }}
        >
          <WindowBar title="HTTP Response" label="JSON" />

          <div className="backend-response-status">
            <span>GET /projects</span>
            <strong>200 OK</strong>
          </div>

          <HighlightedCode
            code={responseCode}
            progress={reveal(progress, 0.35, 0.35)}
          />
        </div>
      </div>
    </div>
  );
}

/* BANCO DE DADOS */

function DataTable({
  title,
  columns,
  rows,
  progress,
}: {
  title: string;
  columns: string[];
  rows: string[][];
  progress: number;
}) {
  return (
    <div className="immersive-data-table">
      <div className="data-table-heading">
        <Database size={15} />
        <strong>{title}</strong>
      </div>

      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr
              key={index}
              style={{
                opacity: reveal(progress, index * 0.16),
              }}
            >
              {row.map((value, cellIndex) => (
                <td key={cellIndex}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DatabaseExperience({ progress }: { progress: number }) {
  const relationship = reveal(progress, 0.22, 0.35);

  return (
    <div className="immersive-database">
      <div className="immersive-window database-schema">
        <WindowBar title="schema.prisma" label="Prisma ORM" />

        <HighlightedCode
          code={databaseCode}
          progress={reveal(progress, 0.02, 0.65)}
        />
      </div>

      <div className="database-visualization">
        <div className="database-tables">
          <DataTable
            title="Project"
            columns={["id", "title", "type", "status"]}
            rows={projects.map((project) => [
              String(project.id),
              project.title,
              project.type,
              project.status,
            ])}
            progress={reveal(progress, 0.1, 0.4)}
          />

          <div className="database-relationship">
            <span>1</span>

            <div>
              <i
                style={{
                  transform: `scaleX(${relationship})`,
                }}
              />
            </div>

            <span>N</span>
          </div>

          <DataTable
            title="Task"
            columns={["id", "title", "projectId"]}
            rows={tasks}
            progress={reveal(progress, 0.25, 0.4)}
          />
        </div>

        <div
          className="database-query"
          style={{
            opacity: reveal(progress, 0.45, 0.2),
          }}
        >
          <span>SQL QUERY</span>

          <code>
            <b>SELECT</b> title, status
            <br />
            <b>FROM</b> &quot;Project&quot;
            <br />
            <b>WHERE</b> status = 'active';
          </code>

          <div className="database-query-results">
            {projects
              .filter((project) => project.status === "active")
              .map((project) => (
                <div key={project.id}>
                  <span>{project.title}</span>
                  <span>{project.status}</span>
                </div>
              ))}
          </div>

          <small>
            {projects.filter((project) => project.status === "active").length}{" "}
            registros correspondentes
          </small>
        </div>
      </div>
    </div>
  );
}

/* IA E FERRAMENTAS */

function ToolsExperience({ progress }: { progress: number }) {
  const steps = [
    {
      command: "$ npm run lint",
      result: "✓ Validação concluída",
    },
    {
      command: "$ npm run build",
      result: "✓ Build concluído",
    },
    {
      command: "$ git add src",
      result: "✓ Alterações preparadas",
    },
    {
      command: '$ git commit -m "feat: listar projetos"',
      result: "✓ Alterações registradas",
    },
    {
      command: "$ git push origin main",
      result: "✓ Alterações enviadas",
    },
  ];

  const workflow = [
    {
      icon: Layers3,
      label: "Planejamento com apoio de IA",
    },
    {
      icon: Code2,
      label: "Desenvolvimento",
    },
    {
      icon: Terminal,
      label: "Validação",
    },
    {
      icon: GitBranch,
      label: "Versionamento",
    },
    {
      icon: Globe,
      label: "Deploy",
    },
  ];

  return (
    <div className="immersive-tools">
      <div className="immersive-window tools-terminal">
        <WindowBar title="Terminal" label="Development" />

        <div className="terminal-content">
          {steps.map((step, index) => (
            <div
              className="terminal-command"
              key={step.command}
              style={{
                opacity: reveal(progress, 0.04 + index * 0.14),
              }}
            >
              <code>{step.command}</code>

              <span
                style={{
                  opacity: reveal(progress, 0.12 + index * 0.14),
                }}
              >
                {step.result}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="tools-workflow">
        {workflow.map((step, index) => {
          const Icon = step.icon;

          const visibility = reveal(progress, 0.06 + index * 0.12);

          return (
            <div
              className="workflow-step"
              key={step.label}
              style={{
                opacity: visibility,
                transform: `translateX(${(1 - visibility) * 20}px)`,
              }}
            >
              <div className="workflow-icon">
                <Icon size={22} strokeWidth={1.5} />
              </div>

              <span>{step.label}</span>

              <Check size={16} className="workflow-check" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* EXPERIÊNCIA PRINCIPAL */

export default function DevelopmentExperience({
  chapter,
  progress,
  localProgress,
  reducedMotion,
}: DevelopmentExperienceProps) {
  const current = chapters[chapter];

  const [animationProgress, setAnimationProgress] = useState(
    reducedMotion ? 1 : 0,
  );

  useEffect(() => {
    if (reducedMotion || chapter < 0) return;

    let frame = 0;

    const start = performance.now();

    function animate(now: number) {
      const value = clamp((now - start) / 2200);

      setAnimationProgress(value);

      if (value < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [chapter, reducedMotion]);

  if (chapter === -1) {
    const movement = reducedMotion ? 0 : clamp(progress / 0.1);

    return (
      <div
        className="immersive-introduction"
        style={{
          opacity: 1 - reveal(movement, 0.7, 0.3),

          transform: `scale(${1 + movement * 0.12})`,
        }}
      >
        <h2>Tecnologias e Competências</h2>
      </div>
    );
  }

  if (!current) return null;

  const entrance = reducedMotion ? 1 : reveal(localProgress, 0, 0.06);

  const exit = reducedMotion ? 0 : reveal(localProgress, 0.94, 0.06);

  const demoProgress = reducedMotion ? 1 : animationProgress;

  return (
    <div
      className={`immersive-chapter immersive-chapter--${chapter}`}
      style={{
        opacity: entrance * (1 - exit),

        transform: `
          perspective(1600px)
          translateZ(${(1 - entrance) * -100 + exit * 130}px)
          translateY(${(1 - entrance) * 20}px)
        `,
      }}
    >
      <header className="immersive-heading">
        <h2>{current.title}</h2>

        <ul className="immersive-competencies">
          {current.competencies.map((competency) => (
            <li key={competency}>{competency}</li>
          ))}
        </ul>
      </header>

      <div className="immersive-stage">
        {chapter === 0 && <FrontendExperience progress={demoProgress} />}

        {chapter === 1 && <BackendExperience progress={demoProgress} />}

        {chapter === 2 && <DatabaseExperience progress={demoProgress} />}

        {chapter === 3 && <ToolsExperience progress={demoProgress} />}
      </div>

      <Technologies chapter={chapter} progress={demoProgress} />

      <div className="immersive-demo-label">
        <ChevronRight size={12} />
        Demonstração técnica
      </div>
    </div>
  );
}