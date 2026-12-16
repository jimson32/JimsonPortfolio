import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Production HTML is pre-rendered at build time (see scripts/prerender.mjs),
// so hydrate it; in dev the root is empty and we render from scratch.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
