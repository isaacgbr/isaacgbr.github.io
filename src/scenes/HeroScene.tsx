import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";

import { createHeroAnimations } from "../animations/heroAnimations";

import "../styles/hero.css";

/**
 * Apresenta a identidade profissional por meio
 * de uma experiência cinematográfica.
 */
export default function HeroScene() {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!heroRef.current) return;

      return createHeroAnimations(heroRef.current);
    },
    { scope: heroRef },
  );

  return (
    <section
      ref={heroRef}
      id="inicio"
      className="hero"
      aria-labelledby="hero-title"
    >
      {/* Iluminação ambiental */}
      <div className="hero-environment" aria-hidden="true">
        <div className="hero-ambient" />
        <div className="hero-bloom" />
      </div>

      {/* Retrato profissional */}
      <div className="hero-portrait">
        <div className="hero-portrait-motion">
          <img
            src={`${import.meta.env.BASE_URL}images/profile/hero-portrait-03.png`}
            alt="Retrato de Isaac Gabriel"
            fetchPriority="high"
          />
        </div>
      </div>

      {/* Integração da fotografia com o ambiente */}
      <div className="hero-fade" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

      {/* Identidade profissional */}
      <div className="hero-content">
        <h1 id="hero-title" className="hero-title">
          Isaac Gabriel
        </h1>

        <p className="hero-role">Desenvolvedor Web</p>

        <div className="hero-action">
          <a href="#projetos" className="hero-button">
            <span>Explorar projetos</span>
            <ArrowUpRight size={17} strokeWidth={1.5} />
          </a>
        </div>
      </div>

      {/* Redes profissionais */}
      <div className="hero-footer">
        <div className="hero-socials">
          <a
            href="https://github.com/isaacgbr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <FaGithub size={21} />
          </a>

          <a
            href="https://www.linkedin.com/in/isaacgbr/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <FaLinkedin size={21} />
          </a>
        </div>
      </div>
    </section>
  );
}