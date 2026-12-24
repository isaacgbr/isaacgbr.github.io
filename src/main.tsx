// Inicia o React no elemento definido em index.html e importa os estilos comuns.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";
// A folha responsiva vem após os estilos globais e os das cenas importadas por App.
import "./styles/responsive.css";

// O StrictMode ajuda a detectar problemas de renderização e limpeza de efeitos durante o desenvolvimento.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
