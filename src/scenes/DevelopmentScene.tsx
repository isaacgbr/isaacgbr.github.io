// Define a âncora da seção de tecnologias e revela o título e os grupos em sequência ao entrar na tela.
import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import DevelopmentExperience from "../components/development/DevelopmentExperience";

import { createAnimatedContent } from "../animations/animatedContent";

import "../styles/development.css";

export default function DevelopmentScene() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!root.current) return;

      return createAnimatedContent(
        root.current,
        ".development-heading, .development-group",
        {
          distance: 24,
          duration: 0.8,
          stagger: 0.12,
          blur: 0,
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="desenvolvimento"
      className="development-scene"
      tabIndex={-1}
      aria-labelledby="development-title"
    >
      <div className="development-container">
        <header className="development-heading">
          <h2 id="development-title">Tecnologias e Competências</h2>

          <p>Desenvolvimento Web Full Stack</p>
        </header>

        <DevelopmentExperience />
      </div>
    </section>
  );
}