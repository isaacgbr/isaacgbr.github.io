import Header from "./components/Header";
import HeroScene from "./scenes/HeroScene";
import AboutScene from "./scenes/AboutScene";
import DevelopmentScene from "./scenes/DevelopmentScene";
import ProjectsScene from "./scenes/ProjectsScene";

/**
 * Organiza a navegação e as cenas do portfólio.
 */
export default function App() {
  return (
    <>
      <Header />

      <main>
        <HeroScene />
        <AboutScene />
        <DevelopmentScene />
        <ProjectsScene />
      </main>
    </>
  );
}