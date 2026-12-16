import { useEffect, useRef } from "react";

// Frames taken from /assets/video2.mp4 (middle figure only, cropped to 4:5)
// and saved as /assets/look/fNNN.webp, where NNN is the original frame number.
// Each "clip" is a continuous stretch of the video that starts on a
// front-facing frame and ends looking in one direction, so scrubbing along it
// gives a real head/eye movement instead of jumping between stills.
const W = 560;
const H = 700;
const frameSrc = (n) => `/assets/look/f${String(n).padStart(3, "0")}.webp`;

const CLIPS = {
  up: { from: 6, to: 20 },
  down: { from: 32, to: 44 },
  right: { from: 90, to: 102 },
  upleft: { from: 90, to: 78 },
  left: { from: 90, to: 70 },
  blink: { from: 116, to: 113 },
};
// Eight 45° sectors clockwise from "right" (screen y grows downward). Angles
// with no footage of their own reuse the closest clip.
const SECTORS = [
  "right", // right
  "right", // down-right
  "down", // down
  "down", // down-left
  "left", // left
  "upleft", // up-left
  "up", // up
  "up", // up-right
];
// Face centre as a fraction of the frame.
const FACE = { x: 0.5, y: 0.38 };
// Inside this radius (fraction of rendered width) he looks straight ahead.
const DEAD_ZONE = 0.12;
// Distance beyond the dead zone (fraction of width) at which a look is full.
const REACH = 1.1;
// Higher = snappier. Used for exponential easing, so motion is frame-rate
// independent and always decelerates smoothly into the target.
const EASE = 7;
const RETURN_EASE = 11;
const NEUTRAL_FADE_MS = 220;
const IDLE_AFTER_MS = 2500;

// One shared, decoded frame cache for every avatar on the page.
const cache = new Map();
let loadAll = null;
function loadFrames() {
  if (loadAll) return loadAll;
  const nums = new Set();
  Object.values(CLIPS).forEach(({ from, to }) => {
    const step = from < to ? 1 : -1;
    for (let n = from; n !== to + step; n += step) nums.add(n);
  });
  // Load the resting frame first so something shows immediately.
  const order = [CLIPS.up.from, ...[...nums].filter((n) => n !== CLIPS.up.from)];
  const load = (n) =>
    new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.src = frameSrc(n);
      const done = () => {
        cache.set(n, img);
        resolve();
      };
      (img.decode ? img.decode() : Promise.reject())
        .then(done)
        .catch(() => (img.complete ? done() : (img.onload = done)));
    });
  const first = load(order[0]);
  loadAll = { first, all: first.then(() => Promise.all(order.slice(1).map(load))) };
  return loadAll;
}

const frameAt = (clip, p) => clip.from + (clip.to - clip.from) * p;

export default function AvatarVideo({ alt }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Animation state.
    let clip = "up"; // clip currently shown
    let p = 0; // progress along it, 0 = facing front
    let wantClip = "up";
    let wantP = 0;
    let fade = null; // { frame, start } — previous neutral frame fading out
    let lastDrawn = "";
    let lastTime = performance.now();
    let lastMove = 0;
    let nextBlink = performance.now() + 3000;
    let blinking = false;
    let visible = true;
    let rafId = 0;

    const drawFrame = (f, alpha = 1) => {
      const lo = Math.floor(f);
      const hi = Math.ceil(f);
      const a = cache.get(lo);
      const b = cache.get(hi);
      if (!a && !b) return false;
      ctx.globalAlpha = alpha;
      ctx.drawImage(a || b, 0, 0, W, H);
      // Blend the next frame in by the fractional part — sub-frame smoothness.
      const frac = f - lo;
      if (b && a && hi !== lo && frac > 0.01) {
        ctx.globalAlpha = alpha * frac;
        ctx.drawImage(b, 0, 0, W, H);
      }
      ctx.globalAlpha = 1;
      return true;
    };

    const render = (now) => {
      const c = CLIPS[clip];
      const f = frameAt(c, p);
      const fadeT = fade ? Math.min(1, (now - fade.start) / NEUTRAL_FADE_MS) : 1;
      const key = `${f.toFixed(3)}|${fadeT.toFixed(3)}`;
      if (key === lastDrawn) return;
      if (fade && fadeT < 1) {
        drawFrame(fade.frame);
        drawFrame(f, fadeT);
      } else {
        fade = null;
        drawFrame(f);
      }
      lastDrawn = key;
    };

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // After a while without movement he relaxes back to facing front.
      if (!blinking && wantP > 0 && now - lastMove > IDLE_AFTER_MS * 3) {
        wantP = 0;
      }
      // Occasional blink while resting.
      if (
        !blinking &&
        now > nextBlink &&
        now - lastMove > IDLE_AFTER_MS / 2 &&
        wantP === 0 &&
        p < 0.03
      ) {
        blinking = true;
        wantClip = "blink";
        wantP = 1;
      }
      if (blinking && clip === "blink" && p > 0.95) wantP = 0;
      if (blinking && clip === "blink" && wantP === 0 && p < 0.03) {
        blinking = false;
        wantClip = "up";
        nextBlink = now + 3000 + Math.random() * 3500;
      }

      if (wantClip !== clip) {
        // Ease back to front first, then hand over to the new clip with a
        // short cross-fade between the two (near-identical) front frames.
        p += (0 - p) * (1 - Math.exp(-RETURN_EASE * dt));
        if (p < 0.04) {
          fade = { frame: frameAt(CLIPS[clip], p), start: now };
          clip = wantClip;
          p = 0;
        }
      } else {
        const ease = clip === "blink" ? 22 : EASE;
        p += (wantP - p) * (1 - Math.exp(-ease * dt));
        if (Math.abs(wantP - p) < 0.002) p = wantP;
      }

      render(now);
      rafId = visible ? requestAnimationFrame(step) : 0;
    };

    const start = () => {
      if (reduceMotion || rafId || !visible) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const onPointerMove = (event) => {
      if (blinking) return;
      lastMove = performance.now();
      const rect = root.getBoundingClientRect();
      if (rect.width < 1) return;
      // The canvas covers the box like object-fit: cover; find the face in it.
      const scale = Math.max(rect.width / W, rect.height / H);
      const dispW = W * scale;
      const dispH = H * scale;
      const fx = rect.left + (rect.width - dispW) / 2 + FACE.x * dispW;
      const fy = rect.top + (rect.height - dispH) / 2 + FACE.y * dispH;
      const dx = event.clientX - fx;
      const dy = event.clientY - fy;
      const dist = Math.hypot(dx, dy) / rect.width;
      if (dist < DEAD_ZONE) {
        wantP = 0;
        return;
      }
      const angle = Math.atan2(dy, dx);
      const sector = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
      wantClip = SECTORS[sector];
      wantP = Math.min(1, (dist - DEAD_ZONE) / REACH + 0.25);
    };
    const onLeave = () => {
      wantP = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { threshold: 0.01 },
    );

    const { first, all } = loadFrames();
    let cancelled = false;
    first.then(() => {
      if (cancelled) return;
      render(performance.now());
      root.classList.add("is-ready");
    });
    all.then(() => {
      if (cancelled || reduceMotion) return;
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      io.observe(root);
      start();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className="avatar-video" role="img" aria-label={alt}>
      <canvas ref={canvasRef} width={W} height={H} aria-hidden="true" />
    </div>
  );
}
