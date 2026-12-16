import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { PageIntro } from "../components/Page";
import { EASE, Magnetic, VIEW, stagger } from "../motion";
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
  tilt = true,
}) {
  return (
    <ProjectImageCarousel
      className={className}
      compact={compact}
      tilt={tilt}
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
/* Entrance variants for the text and the screenshot frame.                 */
/* They play each time a slide fills the screen; the 3D movement itself     */
/* follows the scroll (see useSlideProgress).                               */
/* ---------------------------------------------------------------------- */

const SLIDE_VIEW = { once: false, amount: 0.35 };

const orchestrate = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

// The screenshot wipes open from the side it sits on, then settles from a zoom.
const frameIn = (flip) => ({
  hidden: {
    opacity: 0,
    clipPath: flip
      ? "inset(0% 0% 0% 100% round 18px)"
      : "inset(0% 100% 0% 0% round 18px)",
  },
  visible: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 18px)",
    transition: { duration: 1.2, ease: EASE },
  },
});
const zoomIn = {
  hidden: { scale: 1.22 },
  visible: { scale: 1, transition: { duration: 1.5, ease: EASE } },
};
const plateIn = (delay) => ({
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.9, delay, ease: EASE } },
});

const kickerIn = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
};
// Title words flip up from below, in 3D.
const titleIn = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};
const wordIn = {
  hidden: { y: "115%", rotateX: -75, opacity: 0 },
  visible: {
    y: "0%",
    rotateX: 0,
    opacity: 1,
    transition: { duration: 0.95, ease: EASE },
  },
};
// Tagline: wipes in left to right while sharpening. Only clip, blur and
// opacity change, never the letter spacing, so the line never re-wraps.
const taglineIn = {
  hidden: {
    opacity: 0,
    x: -12,
    clipPath: "inset(0% 100% 0% 0%)",
    filter: "blur(6px)",
  },
  visible: {
    opacity: 1,
    x: 0,
    clipPath: "inset(0% 0% 0% 0%)",
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE },
  },
};
const descIn = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE },
  },
};
const ruleIn = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 1, ease: EASE } },
};
const featureIn = {
  hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: EASE },
  },
};
const checkIn = {
  hidden: { scale: 0, rotate: -120 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 380, damping: 15, delay: 0.1 },
  },
};
const tagIn = {
  hidden: { opacity: 0, y: 14, scale: 0.7, rotateX: -60 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: { type: "spring", stiffness: 300, damping: 18 },
  },
};

/* ---------------------------------------------------------------------- */
/* Scroll + pointer motion                                                  */
/* ---------------------------------------------------------------------- */

/* `enter` runs 0 → 1 while a slide comes up into view, `leave` 0 → 1 while
   it scrolls away. Separate trackers keep a tall slide steady while read. */
function useSlideProgress(ref) {
  const { scrollYProgress: enter } = useScroll({
    target: ref,
    offset: ["start end", "start 0.2"],
  });
  const { scrollYProgress: leave } = useScroll({
    target: ref,
    offset: ["end 0.8", "end start"],
  });
  const smooth = { stiffness: 120, damping: 26, mass: 0.5 };
  return { enter: useSpring(enter, smooth), leave: useSpring(leave, smooth) };
}

/* Phones get half-strength 3D movement: less room to swing into. */
function useNarrowAmp() {
  // A motion value (not state), so scroll-driven transforms read it live.
  const amp = useMotionValue(1);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => amp.set(mq.matches ? 0.5 : 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [amp]);
  return amp;
}

/* Reports which slide is mostly on screen, for the side navigation. */
function useActiveSlide(ref, index, onActive) {
  const inView = useInView(ref, { amount: 0.5 });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);
}

/* ---------------------------------------------------------------------- */
/* One project = one full screen, no card around it                         */
/* ---------------------------------------------------------------------- */

function ProjectSlide({ project: p, index, onActive }) {
  const reduce = useReducedMotion();
  const flip = index % 2 === 1;
  const side = flip ? -1 : 1; // which way the screenshot turns
  const ref = useRef(null);
  useActiveSlide(ref, index + 1, onActive);
  const { enter, leave } = useSlideProgress(ref);

  // Pointer over the screenshot, -0.5 … 0.5, smoothed.
  const px = useSpring(0, { stiffness: 150, damping: 18 });
  const py = useSpring(0, { stiffness: 150, damping: 18 });
  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  // The screenshot swings in from deep and turned, rests angled toward the
  // text, eases flat under the pointer, and turns away as it leaves.
  const amp = useNarrowAmp();
  const mix = (fn) =>
    useTransform([enter, leave, px, py, amp], ([e, l, x, y, a]) =>
      reduce ? 0 : fn(e, l, x, y) * a,
    );
  const rotateY = mix((e, l, x) => side * (11 + 32 * (1 - e) + 18 * l) + x * 14);
  const rotateX = mix((e, l, x, y) => 5 + 12 * (1 - e) - 10 * l - y * 12);
  const mediaX = mix((e, l) => -side * (140 * (1 - e) + 60 * l));
  const mediaZ = mix((e, l) => -260 * (1 - e) - 180 * l);
  const mediaOpacity = useTransform([enter, leave], ([e, l]) =>
    Math.min(1, e * 1.8) * (1 - 0.85 * l),
  );

  // Text glides in from the opposite side and lifts away on leave.
  const textX = mix((e) => side * 90 * (1 - e));
  const textY = mix((e, l) => -70 * l);
  const textOpacity = useTransform([enter, leave], ([e, l]) =>
    Math.min(1, Math.max(0, e * 1.6 - 0.2)) * (1 - l),
  );

  // Big outline number drifts slower than the page.
  const numY = mix((e, l) => 120 * (1 - e) - 120 * l);

  // Glare that follows the pointer across the glass.
  const gx = useTransform(px, (v) => `${(v + 0.5) * 100}%`);
  const gy = useTransform(py, (v) => `${(v + 0.5) * 100}%`);
  const glare = useMotionTemplate`radial-gradient(600px circle at ${gx} ${gy}, rgba(255,255,255,0.16), transparent 45%)`;

  const number = String(index + 1).padStart(2, "0");
  const total = String(projects.length).padStart(2, "0");

  return (
    <motion.section
      ref={ref}
      id={p.id}
      className={`project-slide${flip ? " project-slide--flip" : ""}`}
      aria-labelledby={`${p.id}-title`}
      initial="hidden"
      whileInView="visible"
      viewport={SLIDE_VIEW}
      variants={orchestrate}
    >
      {/* ---- Screenshot in 3D ---- */}
      <div className="project-slide__scene">
        <motion.div
          className="project-3d"
          style={{
            rotateY,
            rotateX,
            x: mediaX,
            z: mediaZ,
            opacity: mediaOpacity,
          }}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <motion.span
            className="project-3d__plate project-3d__plate--back"
            aria-hidden="true"
            variants={plateIn(0.35)}
          />
          <motion.span
            className="project-3d__plate project-3d__plate--mid"
            aria-hidden="true"
            variants={plateIn(0.2)}
          />
          <motion.figure className="project-3d__frame" variants={frameIn(flip)}>
            <motion.div className="project-3d__zoom" variants={zoomIn}>
              <ProjectShot
                project={p}
                tilt={false}
                eager={index === 0}
                sizes="(max-width: 1279px) 100vw, 64rem"
              />
            </motion.div>
            {!reduce && (
              <motion.span
                className="project-3d__glare"
                aria-hidden="true"
                style={{ background: glare }}
              />
            )}
          </motion.figure>
          <span className="project-3d__shadow" aria-hidden="true" />
        </motion.div>
      </div>

      {/* ---- Text, no box ---- */}
      <motion.div
        className="project-slide__text"
        style={{ x: textX, y: textY, opacity: textOpacity }}
      >
        <motion.span
          className="project-slide__bignum"
          aria-hidden="true"
          style={{ y: numY }}
        >
          {number}
        </motion.span>

        <motion.p className="project-slide__kicker" variants={kickerIn}>
          <span className="project-slide__count">
            {number}
            <small> / {total}</small>
          </span>
          <Icon name={p.icon} size={20} weight="duotone" />
          {p.type}
        </motion.p>

        <motion.h2
          id={`${p.id}-title`}
          className="project-slide__title"
          variants={titleIn}
        >
          {p.title.split(" ").map((word, w, all) => (
            <span key={w}>
              <span className="word-mask word-mask--3d">
                <motion.span className="word-mask__inner" variants={wordIn}>
                  {word}
                </motion.span>
              </span>
              {w < all.length - 1 ? " " : null}
            </span>
          ))}
        </motion.h2>

        <motion.span
          className="project-slide__rule"
          aria-hidden="true"
          variants={ruleIn}
        />

        <motion.p className="project-slide__tagline" variants={taglineIn}>
          {p.tagline}
        </motion.p>
        <motion.p className="project-slide__desc" variants={descIn}>
          {p.desc}
        </motion.p>

        <h3 className="sr-only">Key features</h3>
        <motion.ul className="project-slide__features" variants={stagger(0.07)}>
          {p.features.map((f) => (
            <motion.li key={f} variants={featureIn}>
              <motion.span className="project-slide__check" variants={checkIn}>
                <Icon name="CheckCircle" size={18} weight="fill" />
              </motion.span>
              {f}
            </motion.li>
          ))}
        </motion.ul>

        <motion.ul
          className="project-slide__tags"
          aria-label="Built with"
          variants={stagger(0.05)}
        >
          {p.tags.map((t) => (
            <motion.li
              key={t}
              variants={tagIn}
              whileHover={reduce ? undefined : { y: -3 }}
            >
              {t}
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </motion.section>
  );
}

/* Full-screen opening slide: the page heading plus a scroll cue. */
function IntroSlide({ onActive }) {
  const ref = useRef(null);
  useActiveSlide(ref, 0, onActive);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const reduce = useReducedMotion();
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -140]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="project-slide project-slide--intro">
      <motion.div className="project-intro" style={{ y, scale, opacity }}>
        <PageIntro
          eyebrow="Projects"
          title="Things I've built"
          intro="Full-stack systems built for real organisations — equipment, payroll and records management with secure access and audit trails."
        />
        <motion.a
          href={`#${projects[0].id}`}
          className="scroll-cue"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
          onClick={(e) => {
            e.preventDefault();
            document
              .getElementById(projects[0].id)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          <span className="scroll-cue__mouse" aria-hidden="true">
            <span className="scroll-cue__wheel" />
          </span>
          Scroll to explore {projects.length} projects
        </motion.a>
      </motion.div>
    </section>
  );
}

/* Dots on the right: where you are, and a jump to any slide. */
function SlideNav({ active }) {
  const items = [
    { id: "projects-top", label: "Intro" },
    ...projects.map((p) => ({ id: p.id, label: p.short })),
  ];
  const go = (id) => {
    if (id === "projects-top") window.scrollTo({ top: 0, behavior: "smooth" });
    else
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <nav className="slide-nav" aria-label="Projects">
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              className={`slide-nav__dot${active === i ? " is-active" : ""}`}
              aria-current={active === i ? "true" : undefined}
              onClick={() => go(it.id)}
            >
              <span className="slide-nav__label">{it.label}</span>
              <span className="slide-nav__mark" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <span className="slide-nav__count" aria-hidden="true">
        {String(Math.max(active, 1)).padStart(2, "0")}
        <small> / {String(projects.length).padStart(2, "0")}</small>
      </span>
    </nav>
  );
}

/* Closing screen: plain text and a button, no band behind it. */
function Outro() {
  return (
    <motion.section
      className="project-outro"
      initial="hidden"
      whileInView="visible"
      viewport={VIEW}
      variants={stagger(0.12)}
    >
      <h2 className="project-outro__title">
        {["Need", "a", "system", "like", "these?"].map((w, i, all) => (
          <span key={i}>
            <span className="word-mask word-mask--3d">
              <motion.span className="word-mask__inner" variants={wordIn}>
                {w}
              </motion.span>
            </span>
            {i < all.length - 1 ? " " : null}
          </span>
        ))}
      </h2>
      <motion.p className="project-outro__text" variants={descIn}>
        I can build a dashboard, records or payroll system for your team.
      </motion.p>
      <motion.div variants={descIn}>
        <Magnetic strength={0.25}>
          <Link className="btn btn--primary btn--large btn--arrow" to="/contact">
            Let's talk{" "}
            <span className="btn__arrow">
              <Icon name="ArrowRight" size={22} weight="bold" />
            </span>
          </Link>
        </Magnetic>
      </motion.div>
    </motion.section>
  );
}

export default function Projects() {
  const [active, setActive] = useState(0);
  const onActive = useCallback((i) => setActive(i), []);

  // Snap from slide to slide (and use the wider layout) while this page is open.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("snap-slides");
    return () => root.classList.remove("snap-slides");
  }, []);

  return (
    <>
      <IntroSlide onActive={onActive} />
      {projects.map((p, i) => (
        <ProjectSlide key={p.id} project={p} index={i} onActive={onActive} />
      ))}
      <Outro />
      <SlideNav active={active} />
    </>
  );
}
