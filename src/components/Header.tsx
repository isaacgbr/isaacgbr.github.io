import { ArrowUpRight } from "lucide-react";

import "../styles/header.css";

/**
 * Apresenta a identidade visual e a navegação
 * principal entre as cenas do portfólio.
 */
export default function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <a
          href="#inicio"
          className="header-logo"
          aria-label="Isaac Gabriel - Início"
        >
          IG<span>.</span>
        </a>

        <nav className="header-nav" aria-label="Navegação principal">
          <a href="#projetos">Projetos</a>
          <a href="#desenvolvimento">Tecnologias</a>
          <a href="#contato">Contato</a>
        </nav>

        <a href="#contato" className="header-resume">
          Currículo
          <ArrowUpRight size={16} />
        </a>
      </div>
    </header>
  );
}