// A galeria e o modal compartilham este catálogo. A ordem define a navegação e a numeração dos projetos.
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

// Os nomes das tecnologias são usados como chaves no mapa de ícones de ProjectShowcase.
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
    id: "studio-voce-bonita",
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
];