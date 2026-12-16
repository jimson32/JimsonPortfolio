import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValueEvent,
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

// The screenshot frame wipes in again whenever its slide comes back into
// view, scrolling down or up. (The text follows the scroll itself.)
const SLIDE_VIEW = { once: false, amount: 0.25 };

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

const wordIn = {
  hidden: { y: "110%", rotateX: -55, opacity: 0 },
  visible: {
    y: "0%",
    rotateX: 0,
    opacity: 1,
    transition: { duration: 0.85, ease: EASE },
  },
};

const descIn = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

/* ---------------------------------------------------------------------- */
/* Scroll-scrubbed text                                                     */
/* Every text piece is tied to its own position on screen: it builds as it */
/* scrolls up into view and rewinds when you scroll back. Only transform   */
/* and opacity change, so it stays smooth.                                 */
/* ---------------------------------------------------------------------- */

/* 0 → 1 while the element's top moves from near the bottom of the screen
   to 60% of the way up. Smoothed with a spring so it glides. */
function useScrubProgress(ref, offset = ["start 0.95", "start 0.6"]) {
  // In: builds as the element rises from the bottom edge of the screen.
  const { scrollYProgress: enter } = useScroll({ target: ref, offset });
  // Out: dissolves as it leaves through the top edge, and builds again when
  // you scroll back down onto it. So it plays in both scroll directions.
  const { scrollYProgress: exit } = useScroll({
    target: ref,
    offset: ["end 0.22", "end 0.02"],
  });
  const shown = useTransform([enter, exit], ([a, b]) => Math.min(a, 1 - b));
  return useSpring(shown, { stiffness: 120, damping: 26, mass: 0.4 });
}

/* The slice of a group's progress that item i of n plays in. */
const stepRange = (i, n, span = 0.5) => {
  const step = n > 1 ? (1 - span) / (n - 1) : 0;
  return [i * step, i * step + span];
};

/* An element whose `from` state blends to its resting state along `range`
   of the progress `p`. */
function Scrub({
  p,
  range = [0, 1],
  as = "span",
  from = {},
  innerRef,
  className = "",
  style,
  children,
  ...rest
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const f = {
    opacity: 0,
    x: 0,
    y: 0,
    scale: 1,
    scaleX: 1,
    scaleY: 1,
    rotate: 0,
    rotateX: 0,
    ...from,
  };
  const rest0 = typeof f.y === "string" ? "0%" : 0;
  const map = (a, b) => useTransform(p, range, reduce ? [b, b] : [a, b]);
  const opacity = map(f.opacity, 1);
  const x = map(f.x, 0);
  const y = map(f.y, rest0);
  const scale = map(f.scale, 1);
  const scaleX = map(f.scaleX, 1);
  const scaleY = map(f.scaleY, 1);
  const rotate = map(f.rotate, 0);
  const rotateX = map(f.rotateX, 0);
  return (
    <Tag
      ref={innerRef}
      className={className}
      style={{ opacity, x, y, scale, scaleX, scaleY, rotate, rotateX, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* Kicker: number rolls up, divider grows, icon spins, type slides in. */
function ScrollKicker({ number, total, icon, type }) {
  const ref = useRef(null);
  const p = useScrubProgress(ref);
  return (
    <p ref={ref} className="project-slide__kicker">
      <span className="project-slide__count">
        <span className="roll-mask">
          <Scrub
            p={p}
            range={[0, 0.5]}
            className="roll-mask__inner"
            from={{ y: "100%", opacity: 1 }}
          >
            {number}
          </Scrub>
        </span>
        <Scrub as="small" p={p} range={[0.2, 0.6]}>
          {"\u00a0/\u00a0"}
          {total}
        </Scrub>
      </span>
      <Scrub
        p={p}
        range={[0.25, 0.65]}
        className="project-slide__divider"
        aria-hidden="true"
        from={{ scaleY: 0 }}
      />
      <Scrub
        p={p}
        range={[0.35, 0.8]}
        className="project-slide__type-icon"
        from={{ scale: 0.4, rotate: -120 }}
      >
        <Icon name={icon} size={20} weight="duotone" />
      </Scrub>
      <Scrub p={p} range={[0.45, 1]} from={{ x: -24 }}>
        {type}
      </Scrub>
    </p>
  );
}

/* Title: words flip up out of their masks one after another. */
function ScrollTitle({ id, text }) {
  const ref = useRef(null);
  const p = useScrubProgress(ref, ["start 0.95", "start 0.45"]);
  const words = text.split(" ");
  return (
    <h2 ref={ref} id={id} className="project-slide__title">
      {words.map((word, i) => (
        <span key={i}>
          <span className="word-mask word-mask--3d">
            <Scrub
              p={p}
              range={stepRange(i, words.length, 0.45)}
              className="word-mask__inner"
              from={{ y: "110%", rotateX: -55 }}
            >
              <span className="project-slide__word" style={{ "--i": i }}>
                {word}
              </span>
            </Scrub>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h2>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/";

/* Tagline that decodes as you scroll: scrambled characters settle into the
   real ones, left to right, in step with the scroll (and back again). */
function ScrollScramble({ text }) {
  const ref = useRef(null);
  const p = useScrubProgress(ref, ["start 0.95", "start 0.55"]);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text);
  const opacity = useTransform(p, [0, 0.25], reduce ? [1, 1] : [0, 1]);

  useMotionValueEvent(p, "change", (v) => {
    if (reduce) return;
    const settled = Math.round(Math.max(0, Math.min(1, v)) * text.length);
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      out +=
        i < settled || c === " " || c === "·" || c === "&"
          ? c
          : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    setShown(out);
  });

  return (
    <motion.p
      ref={ref}
      className="project-slide__tagline"
      style={{ opacity }}
      aria-label={text}
    >
      {/* The real text (invisible) sets the size; the scrambled copy sits on
          top, so changing glyph widths never shift the layout. */}
      <span className="scramble">
        <span className="scramble__size" aria-hidden="true">
          {text}
        </span>
        <span className="scramble__live" aria-hidden="true">
          {shown}
        </span>
      </span>
    </motion.p>
  );
}

/* Description: words brighten from dim to full, one after another. */
function ScrollWords({ text, className = "" }) {
  const ref = useRef(null);
  const p = useScrubProgress(ref, ["start 0.9", "end 0.6"]);
  const words = text.split(" ");
  return (
    <p ref={ref} className={`scroll-words ${className}`} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true">
          <Scrub
            p={p}
            range={[i / words.length, (i + 1) / words.length]}
            className="scroll-words__word"
            from={{ opacity: 0.18 }}
          >
            {word}
          </Scrub>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}

/* Features: each row's check spins in, then its text rises. */
function ScrollFeatures({ items }) {
  const ref = useRef(null);
  const p = useScrubProgress(ref, ["start 0.95", "end 0.7"]);
  return (
    <ul ref={ref} className="project-slide__features">
      {items.map((f, i) => {
        const [a, b] = stepRange(i, items.length, 0.4);
        return (
          <li key={f}>
            <Scrub
              p={p}
              range={[a, a + (b - a) * 0.6]}
              className="project-slide__check"
              from={{ scale: 0, rotate: -120 }}
            >
              <Icon name="CheckCircle" size={18} weight="fill" />
            </Scrub>
            <span className="feature-mask">
              <Scrub
                p={p}
                range={[a + (b - a) * 0.2, b]}
                className="project-slide__feature-text"
                from={{ y: "100%" }}
              >
                {f}
              </Scrub>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/* Tags: chips flip up one after another. */
function ScrollTags({ items }) {
  const ref = useRef(null);
  const p = useScrubProgress(ref, ["start 0.98", "start 0.7"]);
  return (
    <ul ref={ref} className="project-slide__tags" aria-label="Built with">
      {items.map((t, i) => (
        <li key={t} className="tag-slot">
          <Scrub
            p={p}
            range={stepRange(i, items.length, 0.4)}
            className="project-slide__tag"
            from={{ y: 16, scale: 0.7, rotateX: -60 }}
          >
            {t}
          </Scrub>
        </li>
      ))}
    </ul>
  );
}

/* Red rule under the title draws in from the left. */
function ScrollRule() {
  const ref = useRef(null);
  const p = useScrubProgress(ref, ["start 0.95", "start 0.6"]);
  return (
    <Scrub
      p={p}
      innerRef={ref}
      className="project-slide__rule"
      aria-hidden="true"
      from={{ scaleX: 0, opacity: 1 }}
    >
      <span className="project-slide__rule-glint" />
    </Scrub>
  );
}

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

  // The text only drifts up gently as the slide leaves. Its entrance is
  // time-based (variants), so it always lands in place however far you scroll.
  const textY = mix((e, l) => -40 * l);
  const textOpacity = useTransform(leave, (l) => 1 - 0.6 * l);

  // Big outline number drifts slower than the page and settles in.
  const numOpacity = useTransform(enter, [0.2, 1], [0, 1]);
  const numScale = useTransform(enter, (e) => (reduce ? 1 : 1 + 0.25 * (1 - e)));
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

      {/* ---- Text, no box: every piece follows the scroll ---- */}
      <motion.div
        className="project-slide__text"
        style={{ y: textY, opacity: textOpacity }}
      >
        <motion.span
          className="project-slide__bignum"
          aria-hidden="true"
          style={{ y: numY, opacity: numOpacity, scale: numScale }}
        >
          {number}
        </motion.span>

        <ScrollKicker number={number} total={total} icon={p.icon} type={p.type} />
        <ScrollTitle id={`${p.id}-title`} text={p.title} />
        <ScrollRule />
        <ScrollScramble text={p.tagline} />
        <ScrollWords className="project-slide__desc" text={p.desc} />

        <h3 className="sr-only">Key features</h3>
        <ScrollFeatures items={p.features} />
        <ScrollTags items={p.tags} />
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
