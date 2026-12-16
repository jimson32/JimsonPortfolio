import { useEffect, useId, useRef, useState } from "react";

// Real head-turn photos instead of warping a single image. Each frame is the
// same 1254 x 1254 shot with only the head swapped, so the body, laptop and
// hands never move between frames.
const SIZE = 1254;
const POSE_DIR = "/assets/poses";
const POSES = [
  "front",
  "up",
  "down",
  "left",
  "right",
  "upleft",
  "upright",
  "downleft",
  "downright",
];
// Eight 45° sectors starting at "right" and going clockwise (screen y grows
// downward), used once the cursor is outside the dead zone around the face.
const SECTORS = [
  "right",
  "downright",
  "down",
  "downleft",
  "left",
  "upleft",
  "up",
  "upright",
];
// Face centre in photo pixels.
const FACE = { x: 627, y: 420 };
// Cursor this close to the face (as a fraction of the rendered width) keeps
// him looking straight ahead.
const DEAD_ZONE = 0.16;
// When the cursor is idle he looks back down at the laptop, as if typing.
const IDLE_POSE = "down";
const IDLE_AFTER_MS = 2600;
// Small delay before committing to a new pose so the head doesn't flicker
// when the cursor sits right on a sector boundary.
const SETTLE_MS = 70;

const poseSrc = (pose) => `${POSE_DIR}/${pose}.webp`;

export default function AnimatedAvatar({ alt }) {
  const uid = useId().replace(/:/g, "");
  const id = (name) => `${uid}-${name}`;
  const rootRef = useRef(null);
  const [pose, setPose] = useState({ current: "front", previous: null });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let wanted = "front";
    let shown = "front";
    let idleTimer = 0;
    let settleTimer = 0;

    const show = (next) => {
      wanted = next;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (wanted === shown) return;
        setPose({ current: wanted, previous: shown });
        shown = wanted;
      }, SETTLE_MS);
    };

    const onPointerMove = (event) => {
      const rect = root.getBoundingClientRect();
      if (rect.width < 1) return;
      const unit = rect.width / SIZE;
      const dx = event.clientX - (rect.left + FACE.x * unit);
      const dy = event.clientY - (rect.top + FACE.y * unit);
      if (Math.hypot(dx, dy) < rect.width * DEAD_ZONE) {
        show("front");
      } else {
        const angle = Math.atan2(dy, dx); // 0 = right, +PI/2 = down
        const sector =
          ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
        show(SECTORS[sector]);
      }
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => show(IDLE_POSE), IDLE_AFTER_MS);
    };
    const onLeave = () => show(IDLE_POSE);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onLeave);
      window.clearTimeout(idleTimer);
      window.clearTimeout(settleTimer);
    };
  }, []);

  // Each hand is a softly masked copy of the photo that taps up and down.
  // The mask stops above the desk edge so the desk line never doubles.
  const handSrc = poseSrc("front");
  const hand = (side, x) => (
    <g mask={`url(#${id(`hand-${side}`)})`}>
      <g className={`avatar-hand avatar-hand--${side}`}>
        <image href={handSrc} width={SIZE} height={SIZE} />
      </g>
      <defs>
        <mask id={id(`hand-${side}`)} maskUnits="userSpaceOnUse">
          <rect
            x={x}
            y={1090}
            width={100}
            height={92}
            rx={18}
            fill="#fff"
            filter={`url(#${id("soft")})`}
          />
        </mask>
      </defs>
    </g>
  );

  return (
    <div className="animated-avatar" ref={rootRef}>
      {POSES.map((name) => {
        const state =
          name === pose.current
            ? "is-current"
            : name === pose.previous
              ? "is-previous"
              : "";
        return (
          <img
            key={name}
            src={poseSrc(name)}
            alt={name === "front" ? alt : ""}
            aria-hidden={name === "front" ? undefined : "true"}
            className={`avatar-pose ${state}`}
            draggable="false"
            decoding="async"
          />
        );
      })}
      <svg
        className="animated-avatar__fx"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
      >
        <defs>
          <filter id={id("soft")} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <radialGradient id={id("glow")} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#9be7ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#9be7ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Typing hands on either side of the laptop. */}
        {hand("left", 206)}
        {hand("right", 950)}

        {/* Laptop screen light on the face and a pulsing lid logo. */}
        <ellipse
          className="avatar-screen-glow"
          cx={627}
          cy={760}
          rx={330}
          ry={300}
          fill={`url(#${id("glow")})`}
        />
        <circle
          className="avatar-logo-glow"
          cx={627}
          cy={1053}
          r={31}
          fill="#cfefff"
        />
      </svg>
    </div>
  );
}
