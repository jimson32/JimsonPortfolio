import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { SITE_URL } from "../data";
import { pageMeta } from "../seo";
import { Icon } from "../icons";
import { EASE, MaskedText, stagger, trackSpotlight } from "../motion";

/* Keeps <title>, description, canonical and share tags in step with the
   current page after client-side navigation. (The pre-rendered HTML already
   has the right values for the first page load.) */
export function Seo({ path }) {
  useEffect(() => {
    const { title, description } = pageMeta(path);
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;
    document.title = title;
    const set = (selector, attr, value) => {
      const el = document.head.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    set('meta[name="description"]', "content", description);
    if (path !== "*") {
      set('link[rel="canonical"]', "href", url);
      set('meta[property="og:url"]', "content", url);
    }
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", description);
    set('meta[name="twitter:title"]', "content", title);
    set('meta[name="twitter:description"]', "content", description);
  }, [path]);
  return null;
}

/* Moves keyboard/screen-reader focus to the page heading after navigating,
   so the new page is announced. Skipped on the very first load. */
let firstPage = true;
export function useFocusOnNavigate() {
  const ref = useRef(null);
  useEffect(() => {
    if (firstPage) {
      firstPage = false;
      return;
    }
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

/* Header used by the inner pages (Projects, Services, About, Contact). */
export function PageIntro({ eyebrow, title, intro, children }) {
  const headingRef = useFocusOnNavigate();
  return (
    <motion.header
      className="page-intro"
      initial="hidden"
      animate="visible"
      variants={stagger(0.12)}
    >
      <div>
        <motion.p className="eyebrow eyebrow--line eyebrow--animated" variants={eyebrowIn}>
          <motion.span
            className="eyebrow__line"
            aria-hidden="true"
            variants={lineIn}
          />
          {eyebrow}
        </motion.p>
        <MaskedText
          as="h1"
          text={title}
          headingRef={headingRef}
          tabIndex={-1}
          each={0.08}
        />
        {intro && (
          <motion.p className="page-intro__lead" variants={leadIn}>
            {intro}
          </motion.p>
        )}
      </div>
      {children}
    </motion.header>
  );
}

const eyebrowIn = {
  hidden: { opacity: 0, x: -14 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } },
};
const lineIn = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.7, ease: EASE } },
};
const leadIn = {
  hidden: { opacity: 0, y: 18, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, delay: 0.2, ease: EASE },
  },
};

/* ------------------------------------------------------------------------ */
/* Bento card used on Home: icon badge + uppercase title + optional link.    */
/* ------------------------------------------------------------------------ */
const cardIn = {
  /* Home cards stay in place (no slide or grow, so the one-screen layout
     never shifts): they sharpen from a blur, then their contents follow. */
  hidden: { opacity: 0, filter: "blur(10px)" },
  visible: (i = 0) => ({
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      delay: i * 0.1,
      ease: EASE,
      staggerChildren: 0.06,
      delayChildren: i * 0.1 + 0.15,
    },
  }),
};
// Inner pieces of a bento card, revealed after the card itself.
export const bentoChild = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};
const badgeIn = {
  hidden: { scale: 0.4, rotate: -25, opacity: 0 },
  visible: {
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 320, damping: 16 },
  },
};

export function BentoCard({
  id,
  icon,
  title,
  desc,
  to,
  linkLabel,
  index = 0,
  className = "",
  children,
}) {
  const headingId = `${id}-heading`;
  return (
    <motion.section
      className={`bento-card spotlight ${className}`}
      aria-labelledby={headingId}
      variants={cardIn}
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.15 }}
      whileHover={{ y: -4, transition: { type: "spring", stiffness: 300, damping: 22 } }}
      onPointerMove={trackSpotlight}
    >
      <motion.div className="bento-card__head" variants={bentoChild}>
        <motion.span
          className="bento-card__badge"
          aria-hidden="true"
          variants={badgeIn}
        >
          <Icon name={icon} size={26} weight="fill" />
        </motion.span>
        <h2 id={headingId} className="bento-card__title">
          {title}
        </h2>
        {to && (
          <Link to={to} className="bento-card__link">
            {linkLabel || "View all"}
            <span className="sr-only"> {title}</span>
            <Icon name="ArrowUpRight" size={20} weight="bold" />
          </Link>
        )}
      </motion.div>
      {desc && (
        <motion.p className="bento-card__desc" variants={bentoChild}>
          {desc}
        </motion.p>
      )}
      {children}
    </motion.section>
  );
}
