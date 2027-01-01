import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PaginaSonidos } from "./PaginaSonidos";
import "./sonidos.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PaginaSonidos />
  </StrictMode>,
);
