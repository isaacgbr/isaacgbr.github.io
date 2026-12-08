import Header from "./components/Header";
import HeroScene from "./scenes/HeroScene";

/**
 * Organiza a navegação e as cenas do portfólio.
 */
export default function App() {
  return (
    <>
      <Header />

      <main>
        <HeroScene />
      </main>
    </>
  );
}