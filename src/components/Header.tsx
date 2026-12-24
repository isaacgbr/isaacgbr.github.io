import { useEffect, useRef, useState } from "react";

import { House, UserRound, Code2, Layers3, Mail } from "lucide-react";

import { FaGithub, FaLinkedin } from "react-icons/fa6";

import { compactViewportQuery } from "../hooks/useMediaQuery";

import "../styles/header.css";
// Reúne as âncoras das cenas e os perfis profissionais em uma navegação com menu compacto.

const navigation = [
  { label: "Início", href: "#inicio", icon: House },
  { label: "Sobre mim", href: "#sobre", icon: UserRound },
  { label: "Tecnologias", href: "#desenvolvimento", icon: Code2 },
  { label: "Projetos", href: "#projetos", icon: Layers3 },
  { label: "Contato", href: "#contato", icon: Mail },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Os ouvintes de fechamento ficam ativos apenas com o menu aberto.
    if (!menuOpen) return;

    const compactViewport = window.matchMedia(compactViewportQuery);

    function handleViewportChange() {
      if (!compactViewport.matches) setMenuOpen(false);
    }

    function dismissFromOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    // Ao fechar com Escape, devolve o foco ao botão se a navegação ainda estiver em uso.
    function dismissWithEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      setMenuOpen(false);

      if (headerRef.current?.contains(document.activeElement)) {
        toggleRef.current?.focus({ preventScroll: true });
      }
    }

    compactViewport.addEventListener("change", handleViewportChange);
    document.addEventListener("pointerdown", dismissFromOutside);
    document.addEventListener("keydown", dismissWithEscape);

    return () => {
      compactViewport.removeEventListener("change", handleViewportChange);
      document.removeEventListener("pointerdown", dismissFromOutside);
      document.removeEventListener("keydown", dismissWithEscape);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="header"
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setMenuOpen(false);
        }
      }}
    >
      <div className="header-container">
        <a
          href="#inicio"
          className="header-logo"
          aria-label="Isaac Gabriel - Início"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="/images/brand/logo.webp"
            alt=""
            width={192}
            height={192}
            draggable={false}
          />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="header-menu-toggle"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls="header-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="header-menu-line" aria-hidden="true" />
          <span className="header-menu-line" aria-hidden="true" />
        </button>

        <div id="header-menu" className="header-menu" data-open={menuOpen}>
          <nav className="header-nav" aria-label="Navegação principal">
            {navigation.map(({ label, href, icon: Icon }) => (
              <a
                key={href}
                href={href}
                className={href === "#inicio" ? "header-menu-home" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <Icon
                  className="header-nav-icon"
                  size={17}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

                <span>{label}</span>
              </a>
            ))}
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
      </div>
    </header>
  );
}