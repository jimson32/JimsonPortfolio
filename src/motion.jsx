import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];
const SOFT_SPRING = { stiffness: 160, damping: 20, mass: 0.6 };

// Only real mice drive hover effects; touch/pen would leave cards stuck tilted.
const isMouse = (e) => e.pointerType === "mouse";

/* ---------------------------------------------------------------------- */
/* Scroll reveals                                                          */
/* ---------------------------------------------------------------------- */

// Scroll reveals replay every time an element re-enters the viewport, both
// scrolling down and back up (once: false).
const VIEWPORT = { once: false, margin: "0px 0px -35px 0px" };

// Per-section entrance styles: [hidden state, extra style].
const OFFSETS = {
  up: { y: 60, filter: "blur(8px)" },
  down: { y: -60, filter: "blur(8px)" },
  left: { x: -64, filter: "blur(7px)" },
  right: { x: 64, filter: "blur(7px)" },
  scale: { scale: 0.92, filter: "blur(8px)" },
  // Hero — blur reveal + fade up.
  blurUp: { y: 42, filter: "blur(14px)" },
  // Skills — scale pop.
  pop: { y: 28, scale: 0.78, filter: "blur(6px)" },
  // Projects — 3D perspective + zoom blur.
  zoom3d: { y: 34, z: -90, scale: 0.88, filter: "blur(10px)" },
  // Contact — flip up from the bottom edge.
  flip: { rotateX: 14, y: 32, filter: "blur(8px)" },
};
const SHOWN = {
  opacity: 1,
  x: 0,
  y: 0,
  z: 0,
  scale: 1,
  rotateX: 0,
  filter: "blur(0px)",
};
const STYLE_FOR = {
  zoom3d: { transformPerspective: 1100 },
  flip: { transformPerspective: 1000, transformOrigin: "50% 100%" },
};

export const revealVariants = (direction = "up", duration = 0.85) => ({
  hidden: { opacity: 0, ...OFFSETS[direction] },
  visible: { ...SHOWN, transition: { duration, ease: EASE } },
});

export function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
  as = "div",
  amount = 0.1,
  style,
  ...rest
}) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, ...OFFSETS[direction] }}
      whileInView={SHOWN}
      viewport={{ ...VIEWPORT, amount }}
      transition={{ duration: 0.85, delay, ease: EASE }}
      className={className}
      style={{ ...STYLE_FOR[direction], ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function StaggerContainer({
  children,
  className = "",
  stagger = 0.12,
  delay = 0,
  amount = 0.12,
  as = "div",
  ...rest
}) {
  const Tag = motion[as];
  return (
    <Tag
      initial="hidden"
      whileInView="visible"
      viewport={{ ...VIEWPORT, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export const itemVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.96, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: EASE },
  },
};

export const popVariants = {
  hidden: { opacity: 0, scale: 0.6, y: 14 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 18 },
  },
};

export const zoom3dVariants = revealVariants("zoom3d", 0.85);
export const flipVariants = revealVariants("flip", 0.7);

export function StaggerItem({
  children,
  className = "",
  as = "div",
  variants = itemVariants,
  ...rest
}) {
  const Tag = motion[as];
  return (
    <Tag variants={variants} className={className} {...rest}>
      {children}
    </Tag>
  );
}

/* Headline that rises in word by word from behind a mask. */
export function SplitWords({ lines, className = "", delay = 0 }) {
  let i = 0;
  return (
    <motion.h1
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        visible: { transition: { staggerChildren: 0.09, delayChildren: delay } },
      }}
    >
      {lines.map((line, li) => (
        <span key={li} className="split-line">
          {line.map(({ text, accent }) => {
            const key = i++;
            const word = (
              <motion.span
                className={`split-word${accent ? " accent" : ""}`}
                variants={{
                  hidden: { y: "110%", rotate: 4 },
                  visible: {
                    y: "0%",
                    rotate: 0,
                    transition: { duration: 0.9, ease: EASE },
                  },
                }}
              >
                {text}
              </motion.span>
            );
            return (
              <span key={key} className="split-mask">
                {word}
              </span>
            );
          })}
        </span>
      ))}
    </motion.h1>
  );
}

/* ---------------------------------------------------------------------- */
/* Text and list building blocks                                           */
/* ---------------------------------------------------------------------- */

export const VIEW = { once: false, amount: 0.15, margin: "0px 0px -40px 0px" };

export const wordVariants = {
  hidden: { y: "110%", rotate: 3 },
  visible: { y: "0%", rotate: 0, transition: { duration: 0.85, ease: EASE } },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

export const stagger = (each = 0.07, delay = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren: each, delayChildren: delay } },
});

export const slideIn = (x = -18) => ({
  hidden: { opacity: 0, x },
  visible: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
});

export const popIn = {
  hidden: { opacity: 0, scale: 0.5, rotate: -14 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 340, damping: 17 },
  },
};

export const tagPop = {
  hidden: { opacity: 0, y: 10, scale: 0.82 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 320, damping: 20 },
  },
};

/*
 * Text whose words rise one by one from behind a mask.
 * `accent` words are wrapped in <em>. `trigger`:
 *   "mount"   — plays once when the page opens,
 *   "view"    — plays whenever it scrolls into view,
 *   "inherit" — follows a parent's hidden/visible variants.
 */
export function MaskedText({
  text,
  as = "h2",
  accent = [],
  className = "",
  trigger = "inherit",
  delay = 0,
  each = 0.07,
  headingRef,
  ...rest
}) {
  const Tag = motion[as];
  const triggerProps =
    trigger === "mount"
      ? { initial: "hidden", animate: "visible" }
      : trigger === "view"
        ? { initial: "hidden", whileInView: "visible", viewport: VIEW }
        : {};
  const words = text.split(" ");
  return (
    <Tag
      ref={headingRef}
      className={className}
      variants={stagger(each, delay)}
      {...triggerProps}
      {...rest}
    >
      {words.map((word, i) => {
        const bare = word.replace(/[.,!?]$/, "");
        const punct = word.slice(bare.length);
        const inner = accent.includes(bare) ? (
          <>
            <em>{bare}</em>
            {punct}
          </>
        ) : (
          word
        );
        return (
          <span key={i}>
            <span className="word-mask">
              <motion.span className="word-mask__inner" variants={wordVariants}>
                {inner}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </Tag>
  );
}

/* Feeds the pointer position to CSS (--mx / --my) for a `.spotlight` card. */
export function trackSpotlight(e) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/* ---------------------------------------------------------------------- */
/* Pointer-driven effects                                                  */
/* ---------------------------------------------------------------------- */

/* A card that tilts toward the cursor in 3D and carries a soft spotlight
   that follows the pointer across its surface. */
export function TiltCard({
  children,
  className = "",
  max = 8,
  lift = 6,
  glare = true,
  as = "div",
  style,
  ...rest
}) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);

  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), SOFT_SPRING);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), SOFT_SPRING);
  const y = useSpring(useTransform(hover, [0, 1], [0, -lift]), SOFT_SPRING);
  const glow = useSpring(hover, { stiffness: 200, damping: 30 });

  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgba(255,255,255,0.11), transparent 45%)`;

  const onMove = (e) => {
    if (reduce || !isMouse(e) || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
    hover.set(1);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  };

  const Tag = motion[as];
  return (
    <Tag
      ref={ref}
      className={`tilt-card ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={
        reduce
          ? style
          : { ...style, rotateX, rotateY, y, transformPerspective: 1000 }
      }
      {...rest}
    >
      {children}
      {glare && !reduce && (
        <motion.span
          className="tilt-glare"
          aria-hidden="true"
          style={{ background: spotlight, opacity: glow }}
        />
      )}
    </Tag>
  );
}

/* Gently pulls its child toward the cursor, springing back on leave. */
export function Magnetic({ children, strength = 0.3, className = "" }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 });

  const onMove = (e) => {
    if (reduce || !isMouse(e) || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      className={`magnetic ${className}`}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </motion.span>
  );
}

/* Shared pointer position for a whole stage, normalised to -0.5 … 0.5 and
   smoothed with springs. Children read it with useDepth(). */
export function usePointerStage() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18, mass: 0.8 });
  const sy = useSpring(my, { stiffness: 70, damping: 18, mass: 0.8 });

  const bind = {
    onPointerMove: (e) => {
      if (reduce || !isMouse(e)) return;
      const r = e.currentTarget.getBoundingClientRect();
      mx.set((e.clientX - r.left) / r.width - 0.5);
      my.set((e.clientY - r.top) / r.height - 0.5);
    },
    onPointerLeave: () => {
      mx.set(0);
      my.set(0);
    },
  };
  return { x: sx, y: sy, bind };
}

/* Converts the stage pointer into a parallax offset; bigger depth = closer. */
export function useDepth(stage, depth) {
  const x = useTransform(stage.x, (v) => v * depth);
  const y = useTransform(stage.y, (v) => v * depth);
  return { x, y };
}

/* ---------------------------------------------------------------------- */
/* Page chrome                                                             */
/* ---------------------------------------------------------------------- */

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });
  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}
