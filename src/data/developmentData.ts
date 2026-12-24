// Define a ordem dos grupos, os textos de competências e as fontes dos ícones da seção de tecnologias.
// Cada item pode indicar uma imagem local ou remota, ou um símbolo de conceito do Lucide.
export interface Technology {
  name: string;
  icon?: string;
  symbol?: "api" | "jwt" | "sql";
  monochrome?: boolean;
}

export interface TechnologyGroup {
  title: string;
  competencies: string;
  technologies: Technology[];
}

const base = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

function icon(name: string) {
  return `${base}/${name}/${name}-original.svg`;
}

export const technologyGroups: TechnologyGroup[] = [
  {
    title: "Frontend",

    competencies:
      "Interfaces responsivas, componentização, gerenciamento de estado e integração com APIs.",

    technologies: [
      {
        name: "HTML5",
        icon: icon("html5"),
      },
      {
        name: "CSS3",
        icon: icon("css3"),
      },
      {
        name: "JavaScript",
        icon: icon("javascript"),
      },
      {
        name: "React",
        icon: icon("react"),
      },
      {
        name: "Tailwind CSS",
        icon: icon("tailwindcss"),
      },
      {
        name: "Vite",
        icon: icon("vitejs"),
      },
    ],
  },

  {
    title: "Backend",

    competencies:
      "Desenvolvimento de APIs REST, arquitetura em camadas, regras de negócio, validação e autenticação.",

    technologies: [
      {
        name: "TypeScript",
        icon: icon("typescript"),
      },
      {
        name: "Node.js",
        icon: icon("nodejs"),
      },
      {
        name: "Express",
        icon: icon("express"),
        monochrome: true,
      },
      {
        name: "REST API",
        symbol: "api",
      },
      {
        name: "JWT",
        symbol: "jwt",
      },
    ],
  },

  {
    title: "Banco de dados",

    competencies:
      "Modelagem de dados relacionais, consultas SQL e persistência de dados.",

    technologies: [
      {
        name: "PostgreSQL",
        icon: icon("postgresql"),
      },
      {
        name: "SQL",
        symbol: "sql",
      },
      {
        name: "Prisma",
        icon: icon("prisma"),
        monochrome: true,
      },
      {
        name: "Supabase",
        icon: icon("supabase"),
      },
    ],
  },

  {
    title: "Ferramentas e IA",

    competencies:
      "Versionamento, testes de APIs, publicação de aplicações, produção de materiais visuais e desenvolvimento assistido por IA.",

    technologies: [
      {
        name: "Git",
        icon: icon("git"),
      },
      {
        name: "GitHub",
        icon: icon("github"),
        monochrome: true,
      },
      {
        name: "Postman",
        icon: icon("postman"),
      },
      {
        name: "Cloudflare",
        icon: icon("cloudflare"),
      },
      {
        name: "Canva",
        icon: icon("canva"),
      },
      {
        name: "ChatGPT",
        icon: "/images/technologies/chatgpt.svg",
        monochrome: true,
      },
      {
        name: "Codex",
        icon: "/images/technologies/codex.svg",
      },
    ],
  },
];