import { FaGithub, FaLinkedin } from "react-icons/fa6";

import "../styles/header.css";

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
          <a href="#sobre">Sobre mim</a>
          <a href="#desenvolvimento">Tecnologias</a>
          <a href="#projetos">Projetos</a>
          <a href="#contato">Contato</a>
        </nav>

        <div className="header-socials">
          <a
            href="https://github.com/isaacgbr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          >
            <FaGithub size={20} />
          </a>

          <a
            href="https://www.linkedin.com/in/isaacgbr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <FaLinkedin size={19} />
          </a>
        </div>
      </div>
    </header>
  );
}