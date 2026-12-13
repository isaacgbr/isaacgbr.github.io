export interface Technology {
  name: string;
  description: string;
  icon?: string;
  symbol?: string;
  monochrome?: boolean;
}

export interface Chapter {
  title: string;
  subtitle: string;
  competencies: string[];
  technologies: Technology[];
}

const base = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

function icon(name: string) {
  return `${base}/${name}/${name}-original.svg`;
}

export const chapters: Chapter[] = [
  {
    title: "Frontend",
    subtitle: "Interfaces e experiências interativas.",

    competencies: [
      "Desenvolvimento de interfaces web",
      "Design responsivo",
      "Componentização",
    ],

    technologies: [
      {
        name: "HTML5",
        icon: icon("html5"),
        description: "HTML semântico, formulários e acessibilidade.",
      },
      {
        name: "CSS3",
        icon: icon("css3"),
        description: "Layouts responsivos com Flexbox e Grid.",
      },
      {
        name: "JavaScript",
        icon: icon("javascript"),
        description: "Lógica, eventos e operações assíncronas.",
      },
      {
        name: "React",
        icon: icon("react"),
        description: "Estado, hooks e consumo de APIs.",
      },
      {
        name: "GSAP",
        symbol: "GSAP",
        description: "Animações e experiências controladas por scroll.",
      },
      {
        name: "Three.js",
        icon: icon("threejs"),
        monochrome: true,
        description: "Cenas, câmera e renderização 3D.",
      },
    ],
  },

  {
    title: "Backend",
    subtitle: "Lógica, processamento e comunicação.",

    competencies: [
      "Desenvolvimento de APIs REST",
      "Lógica e regras de negócio",
      "Validação de dados",
    ],

    technologies: [
      {
        name: "TypeScript",
        icon: icon("typescript"),
        description: "Tipos, interfaces e contratos de dados.",
      },
      {
        name: "Node.js",
        icon: icon("nodejs"),
        description: "Execução de JavaScript no servidor.",
      },
      {
        name: "Express",
        icon: icon("express"),
        monochrome: true,
        description: "Rotas, middlewares e tratamento de erros.",
      },
      {
        name: "REST API",
        symbol: "API",
        description: "Endpoints HTTP e operações CRUD.",
      },
      {
        name: "JWT",
        symbol: "JWT",
        description: "Tokens de autenticação e rotas protegidas.",
      },
    ],
  },

  {
    title: "Banco de Dados",
    subtitle: "Estrutura, persistência e relacionamentos.",

    competencies: [
      "Modelagem de dados",
      "Relacionamentos entre tabelas",
      "Consultas SQL",
    ],

    technologies: [
      {
        name: "SQL",
        symbol: "SQL",
        description: "Consultas, filtros e junções.",
      },
      {
        name: "PostgreSQL",
        icon: icon("postgresql"),
        description: "Modelagem relacional e integridade.",
      },
      {
        name: "SQLite",
        icon: icon("sqlite"),
        description: "Persistência em banco local embarcado.",
      },
      {
        name: "Prisma ORM",
        icon: icon("prisma"),
        monochrome: true,
        description: "Modelos, migrations e consultas tipadas.",
      },
      {
        name: "Supabase",
        icon: icon("supabase"),
        description: "Banco gerenciado e controle de acesso.",
      },
    ],
  },

  {
    title: "IA & Ferramentas",
    subtitle: "Apoio ao desenvolvimento e à entrega.",

    competencies: [
      "Planejamento técnico",
      "Controle de versão",
      "Validação e publicação",
    ],

    technologies: [
      {
        name: "ChatGPT",
        symbol: "GPT",
        description: "Planejamento, documentação e esclarecimento de dúvidas.",
      },
      {
        name: "Codex",
        symbol: ">_",
        description: "Implementação, refatoração e revisão de código.",
      },
      {
        name: "Git",
        icon: icon("git"),
        description: "Histórico e controle de alterações.",
      },
      {
        name: "GitHub",
        icon: icon("github"),
        monochrome: true,
        description: "Repositórios e colaboração com pull requests.",
      },
      {
        name: "Postman",
        icon: icon("postman"),
        description: "Validação de requisições e respostas HTTP.",
      },
      {
        name: "Cloudflare",
        icon: icon("cloudflare"),
        description: "Publicação de aplicações web.",
      },
    ],
  },
];