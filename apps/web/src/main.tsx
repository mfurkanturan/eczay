import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { listeyiKur } from "./urun-listesi";
import "@fontsource-variable/ibm-plex-sans";
import "./tema.css";

listeyiKur();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
