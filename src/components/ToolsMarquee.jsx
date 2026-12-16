import { useEffect, useRef, useState } from "react";
import { tools } from "../data";
import { Icon } from "../icons";
import { Reveal } from "../motion";

/* One logo: a Simple Icons brand mark, a Phosphor icon or an image file.
   Logos are drawn in one colour so the row reads as a single calm band. */
function ToolLogo({ tool }) {
  const imgRef = useRef(null);
  const [failed, setFailed] = useState(false);

  // An image that 404s before React hydrates never fires onError, so check.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (tool.si) {
    return (
      <svg viewBox="0 0 24 24" className="tool__logo" aria-hidden="true">
        <path d={tool.si.path} fill="currentColor" />
      </svg>
    );
  }
  if (tool.phosphor) {
    return <Icon name={tool.phosphor} size={34} weight="fill" className="tool__logo" />;
  }
  if (tool.img && !failed) {
    return (
      <img
        ref={imgRef}
        src={tool.img}
        alt=""
        className="tool__logo tool__logo--img"
        width="34"
        height="34"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="tool__badge" aria-hidden="true">
      {tool.short || tool.name.slice(0, 2)}
    </span>
  );
}

function ToolRow({ hidden = false }) {
  return (
    <ul className="marquee__list" aria-hidden={hidden || undefined}>
      {tools.map((tool) => (
        <li key={tool.name} className="tool">
          <ToolLogo tool={tool} />
          <span className="tool__name">{tool.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ToolsMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <Reveal as="section" className="tools-strip" aria-labelledby="tools-heading" delay={0.15}>
      <div className="tools-strip__label">
        <p className="eyebrow eyebrow--plain">Daily drivers</p>
        <h2 id="tools-heading">Tools I work with</h2>
      </div>

      <div className={`marquee${paused ? " is-paused" : ""}`}>
        <div className="marquee__track">
          <ToolRow />
          {/* Second copy makes the loop seamless; screen readers skip it. */}
          <ToolRow hidden />
        </div>
      </div>

      <button
        type="button"
        className="icon-button tools-strip__pause"
        aria-pressed={paused}
        aria-label={paused ? "Play tools animation" : "Pause tools animation"}
        title={paused ? "Play animation" : "Pause animation"}
        onClick={() => setPaused((p) => !p)}
      >
        <Icon name={paused ? "Play" : "Pause"} size={22} weight="fill" />
      </button>
    </Reveal>
  );
}
