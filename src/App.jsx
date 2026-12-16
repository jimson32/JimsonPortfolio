import { cleanPath } from "./seo";
import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Sidebar from "./components/Sidebar";
import AIChat from "./components/AIChat";
import { Seo } from "./components/Page";
import { EASE, ScrollProgress } from "./motion";
import { navItems, person } from "./data";
import { Icon } from "./icons";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Services from "./pages/Services";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

export const routes = [
  { path: "/", element: <Home /> },
  { path: "/projects", element: <Projects /> },
  { path: "/services", element: <Services /> },
  { path: "/about", element: <About /> },
  { path: "/contact", element: <Contact /> },
];

/* Scroll to the top on page change, or to #anchor when the link has one
   (e.g. Home → /services#service-3). Runs after the enter animation starts. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 450);
      return () => clearTimeout(t);
    }
    /* Without a #anchor, the scroll to the top happens once the old page has
       faded out (see onExitComplete), so it doesn't jump while visible. */
  }, [pathname, hash]);
  return null;
}

const pageTransition = {
  /* Fade only: no vertical slide, so pages don't shift when you switch. */
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.35, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: "easeIn" } },
};

export default function App() {
  const location = useLocation();
  const path = cleanPath(location.pathname);
  const known = routes.some((r) => r.path === path);
  /* The Home one-screen layout class follows the page actually on screen,
     so the old page doesn't jump into the Home layout while it fades out. */
  const [shownPath, setShownPath] = useState(path);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <ScrollProgress />
      <ScrollManager />
      <Seo path={known ? path : "*"} />
      <Sidebar />
      <div className={shownPath === "/" ? "layout layout--home" : "layout"}>
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => {
            if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
            setShownPath(path);
          }}>
          <motion.main
            id="main"
            key={path}
            tabIndex={-1}
            variants={pageTransition}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <Routes location={location}>
              {routes.map((r) => (
                <Route key={r.path} path={r.path} element={r.element} />
              ))}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.main>
        </AnimatePresence>
        <footer className="footer">
          <nav aria-label="Footer">
            <ul>
              {navItems.map((n) => (
                <li key={n.id}>
                  <Link to={n.path}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            {person.name} · {person.role}
          </p>
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <Icon name="ArrowUp" size={20} weight="bold" /> Back to top
          </button>
        </footer>
      </div>
      <AIChat />
    </MotionConfig>
  );
}
