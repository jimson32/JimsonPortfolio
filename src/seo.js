// Per-page <title> and meta description. Used by <Seo /> in the browser and
// by scripts/prerender.mjs at build time, so both always agree.
export const pages = {
  "/": {
    title: "Jimson Lagare — Web Developer, AI Automation & IT Support | Taguig, Philippines",
    description:
      "Jimson Lagare is a web developer and IT specialist in Taguig, Philippines. He builds fast, accessible websites and web apps, AI tools and automations with Claude, and provides IT technical support.",
  },
  "/projects": {
    title: "Projects — Asset, Payroll & Reservist Management Systems | Jimson Lagare",
    description:
      "Projects by Jimson Lagare: a company asset management system, a payroll and attendance management system, and RIMS for reservist records — full-stack React, Node.js and MySQL.",
  },
  "/services": {
    title: "Services — Websites, AI Automation, Systems & IT Support | Jimson Lagare",
    description:
      "Website and web app development, AI integration and automation with Claude, system development and IT technical support.",
  },
  "/about": {
    title: "About Jimson Lagare — BS Computer Science Graduate & Technical Officer",
    description:
      "About Jimson Lagare: BS Computer Science graduate from Taguig City University and Technical Officer with skills in React, Python, MySQL and AI automation.",
  },
  "/contact": {
    title: "Contact Jimson Lagare — Hire a Web Developer & Automation Specialist",
    description:
      "Contact Jimson Lagare by email, LinkedIn, GitHub or Telegram about web development and AI automation projects, or IT support.",
  },
  "*": {
    title: "Page not found — Jimson Lagare",
    description: "This page doesn't exist. Go back to Jimson Lagare's portfolio home page.",
  },
};

export const pageMeta = (path) => pages[path] || pages["*"];

/* "/projects/" and "/projects" are the same page: many static hosts add the
   trailing slash, so strip it before comparing against routes. */
export const cleanPath = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
