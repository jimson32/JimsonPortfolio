import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App, { routes } from "./App.jsx";

export { SITE_URL, person, services, skillGroups, socials } from "./data";
export { pageMeta } from "./seo";
export const paths = routes.map((r) => r.path);

export function render(url) {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>,
  );
}
