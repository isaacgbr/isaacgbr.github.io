import Header from "./components/Header";
import HeroScene from "./scenes/HeroScene";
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
        <ProjectsScene />
      </main>
    </>
  );
}