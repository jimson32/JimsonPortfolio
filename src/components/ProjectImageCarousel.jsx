import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";

/* How long each screenshot shows while a compact tile is hovered. */
const AUTOPLAY_MS = 1600;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/*
 * Screenshot carousel.
 * - Default: arrows, counter and clickable dots (Projects page).
 * - compact: for small tiles that sit inside a link. No buttons (they would
 *   be nested in the link); instead it plays through the screenshots while
 *   hovered and shows a thin, non-interactive progress bar.
 */
export default function ProjectImageCarousel({
  images = [],
  alt = "Project screenshot",
  className = "",
  compact = false,
  tilt = true,
}) {
  const [current, setCurrent] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const rotateX = useSpring(useMotionValue(0), {
    stiffness: 180,
    damping: 22,
  });

  const rotateY = useSpring(useMotionValue(0), {
    stiffness: 180,
    damping: 22,
  });

  const count = images?.length ?? 0;
  const playing = compact && hovered && count > 1 && !prefersReducedMotion();

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(
      () => setCurrent((prev) => (prev + 1) % count),
      AUTOPLAY_MS,
    );
    return () => clearInterval(id);
  }, [playing, count]);

  if (count === 0) return null;

  const previous = () => {
    setCurrent((prev) => (prev - 1 + count) % count);
  };

  const next = () => {
    setCurrent((prev) => (prev + 1) % count);
  };

  const handleMouseMove = (e) => {
    if (e.pointerType === "touch") return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!compact && tilt) {
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      rotateX.set(-((y - centerY) / centerY) * 7);
      rotateY.set(((x - centerX) / centerX) * 7);
    }

    setPointer({ x, y });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
    // Compact tiles go back to their cover shot.
    if (compact) setCurrent(0);
  };

  return (
    <div
      className={`relative w-full ${compact ? "h-full" : ""}`}
      style={{ perspective: "1200px" }}
    >
      <motion.div
        className={`relative w-full overflow-hidden ${
          compact ? "h-full" : "rounded-xl"
        } ${className}`}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") setHovered(true);
        }}
        onPointerMove={handleMouseMove}
        onPointerLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={compact || !tilt ? undefined : { scale: 1.015 }}
        transition={{
          scale: { duration: 0.3 },
        }}
      >
        {/* Screenshot */}
        <AnimatePresence mode={compact ? "sync" : "wait"} initial={false}>
          <motion.img
            key={images[current]}
            src={images[current]}
            alt={`${alt} ${current + 1}`}
            className={
              compact
                ? "absolute inset-0 block w-full h-full object-cover object-top"
                : "block w-full h-auto object-cover"
            }
            initial={
              compact
                ? { opacity: 0, scale: 1.04 }
                : { opacity: 0, scale: 1.06, x: 20, filter: "blur(5px)" }
            }
            animate={
              compact
                ? { opacity: 1, scale: 1 }
                : { opacity: 1, scale: 1, x: 0, filter: "blur(0px)" }
            }
            exit={
              compact
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, x: -20, filter: "blur(4px)" }
            }
            transition={{
              duration: compact ? 0.5 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </AnimatePresence>

        {/* Cursor-follow spotlight */}
        <div
          className="absolute inset-0 pointer-events-none z-[2]"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(
              350px circle at ${pointer.x}px ${pointer.y}px,
              rgba(255,255,255,0.13),
              transparent 70%
            )`,
            transition: "opacity 0.3s",
          }}
        />

        {count > 1 && compact && (
          <>
            {/* Bottom fade so the progress bar reads on light screenshots */}
            <div
              className="absolute inset-x-0 bottom-0 h-1/3 z-[3] pointer-events-none
              bg-gradient-to-t from-black/60 to-transparent"
              style={{ opacity: hovered ? 1 : 0, transition: "opacity 0.3s" }}
            />

            {/* Photo count badge */}
            <span
              className="absolute top-2 left-2 z-10 pointer-events-none
              inline-flex items-center gap-1
              rounded-full bg-black/65 backdrop-blur-md
              border border-white/15 text-white
              px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums"
              aria-hidden="true"
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="9" cy="10" r="1.6" />
                <path d="m21 16-5-5-8 8" />
              </svg>
              {hovered ? `${current + 1}/${count}` : count}
            </span>

            {/* Progress segments */}
            <div
              className="absolute inset-x-2 bottom-2 z-10 flex gap-1 pointer-events-none"
              style={{ opacity: hovered ? 1 : 0, transition: "opacity 0.3s" }}
              aria-hidden="true"
            >
              {images.map((_, index) => (
                <span
                  key={index}
                  className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/30"
                >
                  {index < current && (
                    <span className="absolute inset-0 bg-white" />
                  )}
                  {index === current && (
                    <motion.span
                      key={`${current}-${playing}`}
                      className="absolute inset-y-0 left-0 bg-white"
                      initial={{ width: playing ? "0%" : "100%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration: playing ? AUTOPLAY_MS / 1000 : 0,
                        ease: "linear",
                      }}
                    />
                  )}
                </span>
              ))}
            </div>
          </>
        )}

        {count > 1 && !compact && (
          <>
            {/* Previous button */}
            <motion.button
              type="button"
              onClick={previous}
              whileHover={{ scale: 1.15, x: -3 }}
              whileTap={{ scale: 0.85 }}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2
              z-10 w-10 h-10 rounded-full
              flex items-center justify-center
              bg-black/70 hover:bg-black/90
              border border-white/20 text-white
              backdrop-blur-md text-2xl"
            >
              ‹
            </motion.button>

            {/* Next button */}
            <motion.button
              type="button"
              onClick={next}
              whileHover={{ scale: 1.15, x: 3 }}
              whileTap={{ scale: 0.85 }}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2
              z-10 w-10 h-10 rounded-full
              flex items-center justify-center
              bg-black/70 hover:bg-black/90
              border border-white/20 text-white
              backdrop-blur-md text-2xl"
            >
              ›
            </motion.button>

            {/* Image counter */}
            <div
              className="absolute bottom-3 right-3 z-10
              bg-black/75 text-white text-xs
              px-3 py-1.5 rounded-full
              border border-white/10 backdrop-blur-md"
            >
              {current + 1} / {count}
            </div>

            {/* Image indicators */}
            <div
              className="absolute bottom-4 left-1/2
              -translate-x-1/2 z-10 flex gap-1.5"
            >
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Go to image ${index + 1}`}
                  onClick={() => setCurrent(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    current === index
                      ? "w-6 bg-white"
                      : "w-1.5 bg-white/40 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
