import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { PageIntro } from "../components/Page";
import { Reveal, EASE, Magnetic } from "../motion";
import { projects } from "../data";
import { Icon } from "../icons";
import ProjectImageCarousel from "../components/ProjectImageCarousel";

/* Responsive project screenshot: 800px for phones, 1600px for larger screens. */
export function ProjectShot({
  project,
  sizes,
  alt,
  className = "",
  eager = false,
  compact = false,
}) {
  return (
    <ProjectImageCarousel
      className={className}
      compact={compact}
      images={project.images}
      alt={project.alt}
      srcSet={`${project.image}-800.webp 800w, ${project.image}-1600.webp 1600w`}
      sizes={sizes}
      width={project.width}
      height={project.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/* ---------------------------------------------------------------------- */
/* Animation variants â€” the card orchestrates, its children follow.        */
/* ---------------------------------------------------------------------- */

const VIEWPORT = { once: false, amount: 0.2, margin: "0px 0px -60px 0px" };

const cardVariants = {
  hidden: { opacity: 0, y: 70, scale: 0.96, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: EASE,
      when: "beforeChildren",
      staggerChildren: 0.12,
    },
  },
};

// The screenshot wipes open from the side it sits on.
const mediaVariants = (flip) => ({
  hidden: {
    opacity: 0,
    clipPath: flip
      ? "inset(0% 0% 0% 100% round 14px)"
      : "inset(0% 100% 0% 0% round 14px)",
  },
  visible: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 14px)",
    transition: { duration: 1.1, ease: EASE },
  },
});

const zoomVariants = {
  hidden: { scale: 1.18 },
  visible: { scale: 1, transition: { duration: 1.4, ease: EASE } },
};

const bodyVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};

const textVariants = {
  hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

const titleVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const wordVariants = {
  hidden: { y: "110%", rotate: 3 },
  visible: {
    y: "0%",
    rotate: 0,
    transition: { duration: 0.8, ease: EASE },
  },
};

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const featureVariants = (flip) => ({
  hidden: { opacity: 0, x: flip ? 18 : -18 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
});

const checkVariants = {
  hidden: { scale: 0, rotate: -90 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 380, damping: 16, delay: 0.1 },
  },
};

const tagVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.8 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 320, damping: 20 },
  },
};

const lineVariants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.9, ease: EASE } },
};

/* ---------------------------------------------------------------------- */

function ShowcaseItem({ project: p, index }) {
  const reduce = useReducedMotion();
  const flip = index % 2 === 1;
  const ref = useRef(null);

  // Gentle scroll parallax on the screenshot.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const parallax = useSpring(
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [24, -24]),
    { stiffness: 120, damping: 30, mass: 0.4 },
  );

  // Red spotlight that follows the pointer across the card.
  const mx = useMotionValue(-9999);
  const my = useMotionValue(-9999);
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(184, 12, 9, 0.16), transparent 60%)`;

  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const onLeave = () => {
    mx.set(-9999);
    my.set(-9999);
  };

  const number = String(index + 1).padStart(2, "0");
  const total = String(projects.length).padStart(2, "0");

  return (
    <motion.article
      ref={ref}
      id={p.id}
      className={`card showcase__item${flip ? " showcase__item--flip" : ""}`}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.span
        className="showcase__spotlight"
        aria-hidden="true"
        style={{ background: spotlight }}
      />

      <motion.figure
        className="showcase__media"
        variants={mediaVariants(flip)}
        style={{ y: parallax }}
      >
        <motion.div className="showcase__zoom" variants={zoomVariants}>
          <ProjectShot
            project={p}
            eager={index === 0}
            sizes="(max-width: 1279px) 100vw, 52rem"
          />
        </motion.div>
      </motion.figure>

      <motion.div className="showcase__body" variants={bodyVariants}>
        <div className="showcase__intro">
          <motion.p className="card__kicker" variants={textVariants}>
            <span className="showcase__num" aria-hidden="true">
              {number}
              <small>/{total}</small>
            </span>
            <Icon name={p.icon} size={20} weight="duotone" /> {p.type}
          </motion.p>

          <motion.h2 variants={titleVariants} aria-label={p.title}>
            {p.title.split(" ").map((word, w) => (
              <span key={w} className="word-mask" aria-hidden="true">
                <motion.span className="word-mask__inner" variants={wordVariants}>
                  {word}
                </motion.span>
              </span>
            ))}
          </motion.h2>

          <motion.span
            className="showcase__rule"
            aria-hidden="true"
            variants={lineVariants}
            style={{ originX: flip ? 1 : 0 }}
          />

          <motion.p className="showcase__tagline" variants={textVariants}>
            {p.tagline}
          </motion.p>
          <motion.p className="showcase__desc" variants={textVariants}>
            {p.desc}
          </motion.p>
        </div>

        <div className="showcase__details">
          <h3 className="sr-only">Key features</h3>
          <motion.ul
            className="checklist showcase__features"
            variants={listVariants}
          >
            {p.features.map((f) => (
              <motion.li key={f} variants={featureVariants(flip)}>
                <motion.span className="showcase__check" variants={checkVariants}>
                  <Icon name="CheckCircle" size={20} weight="fill" />
                </motion.span>
                {f}
              </motion.li>
            ))}
          </motion.ul>

          <motion.ul
            className="tags"
            aria-label="Built with"
            variants={listVariants}
          >
            {p.tags.map((t) => (
              <motion.li
                key={t}
                variants={tagVariants}
                whileHover={reduce ? undefined : { y: -3, scale: 1.06 }}
              >
                {t}
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </motion.div>
    </motion.article>
  );
}

export default function Projects() {
  return (
    <>
      <PageIntro
        eyebrow="Projects"
        title="Things I've built"
        intro="Full-stack systems built for real organisations â€” equipment, payroll and records management with secure access and audit trails."
      />
      <div className="showcase">
        {projects.map((p, i) => (
          <ShowcaseItem key={p.id} project={p} index={i} />
        ))}
      </div>

      <Reveal className="cta-band" direction="flip">
        <div>
          <h2>Need a system like these?</h2>
          <p>
            I can build a dashboard, records or payroll system for your team.
          </p>
        </div>
        <Magnetic strength={0.25}>
          <Link className="btn btn--light btn--large cta-band__btn" to="/contact">
            Let's talk{" "}
            <span className="cta-band__arrow">
              <Icon name="ArrowRight" size={22} weight="bold" />
            </span>
          </Link>
        </Magnetic>
      </Reveal>
    </>
  );
}
