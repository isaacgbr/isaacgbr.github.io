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
      className="hero"
      aria-labelledby="hero-title"
    >
      <div className="hero-environment" aria-hidden="true">
        <div className="hero-ambient" />
        <div className="hero-bloom" />
      </div>

      <div className="hero-portrait">
        <div className="hero-portrait-motion">
          <img
            src={`${import.meta.env.BASE_URL}images/profile/hero-portrait-03.png`}
            alt="Retrato de Isaac Gabriel"
            fetchPriority="high"
          />
        </div>
      </div>

      <div className="hero-fade" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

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