import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";
import "./styles/responsive.css";

/**
 * Ponto de entrada da aplicação React.
 * O StrictMode auxilia na identificação de problemas
 * durante o desenvolvimento.
 */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
