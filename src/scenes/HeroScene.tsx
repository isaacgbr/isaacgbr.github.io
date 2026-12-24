// Monta a apresentação inicial e associa suas camadas à animação de abertura e saída.
import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { ArrowDown } from "lucide-react";

import { createHeroAnimations } from "../animations/heroAnimations";

import "../styles/hero.css";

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
      tabIndex={-1}
      className="hero"
      aria-labelledby="hero-title"
    >
      <div className="hero-environment" aria-hidden="true">
        <div className="hero-ambient" />
        <div className="hero-bloom" />
      </div>

      {/* A camada externa acompanha a rolagem e a interna recebe a iluminação de abertura. */}
      <div className="hero-portrait">
        <div className="hero-portrait-motion">
          {/* Carrega a versão otimizada do retrato conforme a largura da tela. */}
          <picture>
            <source
              media="(max-width: 640px)"
              srcSet={`${import.meta.env.BASE_URL}images/profile/hero-portrait-mobile.webp`}
              type="image/webp"
              width={640}
              height={633}
            />

            <img
              src={`${import.meta.env.BASE_URL}images/profile/hero-portrait.webp`}
              alt="Retrato de Isaac Gabriel"
              width={1000}
              height={989}
              fetchPriority="high"
              loading="eager"
            />
          </picture>
        </div>
      </div>

      <div className="hero-fade" aria-hidden="true" />

      <div className="hero-content">
        <h1 id="hero-title" className="hero-title">
          Isaac Gabriel
        </h1>

        <p className="hero-role">Desenvolvedor Web</p>

        <div className="hero-action">
          <a href="#projetos" className="hero-button">
            <span>Ver projetos</span>
            <ArrowDown size={17} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </section>
  );
}