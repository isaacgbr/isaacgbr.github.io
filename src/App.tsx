import { useEffect } from "react";

import Header from "./components/Header";
import SpaceBackground from "./components/SpaceBackground";
import HeroScene from "./scenes/HeroScene";
import AboutScene from "./scenes/AboutScene";
import DevelopmentScene from "./scenes/DevelopmentScene";
import ProjectsScene from "./scenes/ProjectsScene";
import ContactScene from "./scenes/ContactScene";

import { createSceneTransition } from "./animations/sceneTransition";

import "./styles/space-atmosphere.css";
import "./styles/scene-transition.css";

export default function App() {
  useEffect(() => {
    return createSceneTransition();
  }, []);

  return (
    <>
      <SpaceBackground />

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