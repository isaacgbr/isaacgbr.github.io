/* Define a estrutura dos projetos apresentados no portfólio */
export interface Project {
  id: string;
  name: string;
  category: string;
  type: "personal" | "commercial";
  image: string;
  description: string;
  technologies: string[];
  features: string[];
  website?: string;
  repository?: string;
}

/* Centraliza as informações dos projetos */
export const projects: Project[] = [
  {
    id: "projetae",
    name: "Projetaê",
    category: "Ferramenta de Briefing",
    type: "personal",
    image: "/images/projects/projetae.webp",

    description:
      "Aplicação web para receber solicitações de projetos digitais por meio de um briefing interativo, organizando as respostas em uma ficha de projeto.",

    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS"],

    features: [
      "Briefing interativo em etapas",
      "Revisão e organização da ficha de projeto",
      "Seleção de referências visuais",
    ],

    website: "https://projetae.pages.dev/",

    repository: "https://github.com/isaacgbr/projetae",
  },

  {
    id: "focuslist",
    name: "FocusList",
    category: "Produtividade e Organização",
    type: "personal",
    image: "/images/projects/focuslist.webp",

    description:
      "Aplicação web para organizar atividades em áreas, listas e tarefas, com acompanhamento de prazos, prioridades e progresso.",

    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "React Router",
      "Tailwind CSS",
    ],

    features: [
      "Organização por áreas, listas e tarefas",
      "Dashboard com indicadores de progresso",
      "Gestão de tarefas e instalação como PWA",
    ],

    repository: "https://github.com/isaacgbr/focus-list",
  },

  {
    id: "edivaldo-bebidas",
    name: "Edivaldo Bebidas",
    category: "Catálogo Digital e Gestão Comercial",
    type: "commercial",
    image: "/images/projects/edivaldo-bebidas.webp",

    description:
      "Aplicação web para um depósito de bebidas, integrando catálogo digital, pedidos via WhatsApp e painel administrativo para gestão de vendas e estoque.",

    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Cloudflare",
    ],

    features: [
      "Catálogo digital com carrinho e pedidos via WhatsApp",
      "Gestão de produtos, estoque, pedidos e vendas",
      "Autenticação multifator, PWA e notificações push",
    ],

    website: "https://edivaldo-bebidas.pages.dev/",
  },

  {
    id: "studio-mary-jane",
    name: "Studio Você Bonita",
    category: "Landing Page — Beleza e Estética",
    type: "commercial",
    image: "/images/projects/studio-voce-bonita.webp",

    description:
      "Landing page desenvolvida para um estúdio de beleza, com apresentação de procedimentos, galeria de resultados e agendamento pelo WhatsApp.",

    technologies: ["React", "TypeScript", "CSS", "Vite", "Cloudflare"],

    features: [
      "Navegação com transições cinematográficas",
      "Catálogo de procedimentos e resultados",
      "Agendamento pelo WhatsApp",
    ],

    website: "https://studio-voce-bonita.pages.dev/",
  },

  {
    id: "lyluhxz-3d",
    name: "Lyluhxz 3D",
    category: "Landing Page — Impressão 3D",
    type: "commercial",
    image: "/images/projects/lyluhxz-3d.webp",

    description:
      "Landing page cinematográfica para um estúdio de action figures personalizadas em resina 3D, apresentando seu processo de produção, inspirações e trabalhos.",

    technologies: ["React", "TypeScript", "CSS", "Vite", "GSAP"],

    features: [
      "Animações cinematográficas controladas pela rolagem",
      "Carrossel interativo de personagens",
      "Solicitação de orçamentos pelo WhatsApp",
    ],
  },
];