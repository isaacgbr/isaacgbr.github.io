// Monta as cenas na ordem de leitura e mantém o cabeçalho, o fundo e a transição fora do conteúdo principal.
import { lazy, Suspense, useEffect } from "react";

import Header from "./components/Header";
import HeroScene from "./scenes/HeroScene";
import AboutScene from "./scenes/AboutScene";
import DevelopmentScene from "./scenes/DevelopmentScene";
import ProjectsScene from "./scenes/ProjectsScene";
import ContactScene from "./scenes/ContactScene";

import { createSceneTransition } from "./animations/sceneTransition";

import "./styles/space-atmosphere.css";
import "./styles/scene-transition.css";

// O carregamento sob demanda do fundo 3D permite exibir as cenas enquanto o módulo é baixado.
const SpaceBackground = lazy(() => import("./components/SpaceBackground"));

export default function App() {
  useEffect(() => {
    return createSceneTransition();
  }, []);

  return (
    <>
      <div className="global-space-background" aria-hidden="true">
        <Suspense fallback={null}>
          <SpaceBackground />
        </Suspense>
        <div className="global-space-vignette" />
      </div>

      <Header />

      <main>
        <HeroScene />
        <AboutScene />
        <DevelopmentScene />
        <ProjectsScene />
        <ContactScene />
      </main>

      <div className="scene-transition" aria-hidden="true" />
    </>
  );
}