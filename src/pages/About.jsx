import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PageIntro } from "../components/Page";
import {
  EASE,
  Magnetic,
  MaskedText,
  VIEW,
  fadeUp,
  popIn,
  slideIn,
  stagger,
  tagPop,
  trackSpotlight,
} from "../motion";
import { credentials, facts, learning, person, skillGroups } from "../data";
import { Icon } from "../icons";
import { cardHover, cardVariants } from "./shared";

const SKILL_ICONS = {
  Development: "TerminalWindow",
  "AI & Automation": "Robot",
  "IT Support": "Headset",
};

// The portrait rises out of its panel while the glow behind it grows.
const panelIn = {
  hidden: { opacity: 0, y: 40, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: EASE,
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};
const glowIn = {
  hidden: { opacity: 0, scale: 0.6 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: EASE } },
};
const portraitIn = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.1, ease: EASE } },
};
const checkIn = {
  hidden: { scale: 0, rotate: -90 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 380, damping: 16, delay: 0.08 },
  },
};

/* A card that rises in, then reveals its contents. */
function Card({ children, className = "", as = "div", ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={`card spotlight ${className}`}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEW}
      whileHover={cardHover}
      onPointerMove={trackSpotlight}
      {...rest}
    >
      {children}
    </Tag>
  );
}

function CardHead({ icon, title, meta }) {
  return (
    <motion.div className="about-card__head" variants={fadeUp}>
      <motion.span className="about-card__icon" variants={popIn}>
        <Icon name={icon} size={24} weight="duotone" />
      </motion.span>
      <h3>{title}</h3>
      {meta && <span className="about-card__meta">{meta}</span>}
    </motion.div>
  );
}

function SectionHead({ id, eyebrow, title }) {
  return (
    <motion.div
      className="about-section__head"
      initial="hidden"
      whileInView="visible"
      viewport={VIEW}
      variants={stagger(0.08)}
    >
      <motion.p className="eyebrow" variants={fadeUp}>
        {eyebrow}
      </motion.p>
      <MaskedText as="h2" id={id} text={title} />
    </motion.div>
  );
}

export default function About() {
  return (
    <>
      <PageIntro
        eyebrow="About"
        title="A little about me"
        intro={`${person.degree} graduate, Technical Officer and web developer from ${person.location}.`}
      />

      {/* ---------------------------------------------------------------- */}
      {/* Profile: portrait panel + story                                   */}
      {/* ---------------------------------------------------------------- */}
      <section className="about-hero" aria-label="Profile">
        <motion.figure
          className="about-portrait spotlight"
          initial="hidden"
          whileInView="visible"
          viewport={VIEW}
          variants={panelIn}
          onPointerMove={trackSpotlight}
        >
          <motion.span
            className="about-portrait__glow"
            aria-hidden="true"
            variants={glowIn}
          />
          <span className="about-portrait__grid" aria-hidden="true" />
          <motion.img
            className="about-portrait__img"
            src="/assets/jimson.png"
            alt={`Portrait of ${person.name}`}
            width="480"
            height="600"
            loading="lazy"
            decoding="async"
            variants={portraitIn}
          />
          <motion.figcaption className="about-portrait__caption" variants={fadeUp}>
            <strong>{person.name}</strong>
            <span>{person.role}</span>
          </motion.figcaption>
          <motion.span className="about-portrait__badge" variants={popIn}>
            <Icon name="MapPin" size={16} weight="fill" />
            {person.location}
          </motion.span>
        </motion.figure>

        <motion.div
          className="about-story"
          initial="hidden"
          whileInView="visible"
          viewport={VIEW}
          variants={stagger(0.1)}
        >
          <motion.p className="eyebrow" variants={fadeUp}>
            My story
          </motion.p>
          <MaskedText
            as="p"
            className="about-story__lead"
            text="I'm a Computer Science graduate with hands-on experience as a Technical Officer."
            accent={["Technical", "Officer"]}
            each={0.03}
          />
          <motion.p className="about-story__text" variants={fadeUp}>
            I enjoy building modern, responsive web applications and exploring
            AI-powered tools that make work simpler. My IT support background
            means I care about things that are reliable, easy to use and easy
            to maintain â€” not just good-looking.
          </motion.p>

          <motion.dl className="about-facts" variants={stagger(0.08)}>
            {facts.map((f) => (
              <motion.div
                key={f.label}
                className="about-fact"
                variants={slideIn(-20)}
                whileHover={{ y: -4 }}
              >
                <motion.span className="about-fact__icon" variants={popIn}>
                  <Icon name={f.icon} size={24} weight="duotone" />
                </motion.span>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </motion.div>
            ))}
          </motion.dl>

          <motion.div className="about-story__actions" variants={fadeUp}>
            <Magnetic strength={0.25}>
              <Link className="btn btn--primary btn--large btn--arrow" to="/contact">
                Work with me{" "}
                <span className="btn__arrow">
                  <Icon name="ArrowUpRight" size={22} weight="bold" />
                </span>
              </Link>
            </Magnetic>
            <Link className="btn btn--ghost btn--large" to="/projects">
              <Icon name="Briefcase" size={22} weight="duotone" /> See my
              projects
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Skills                                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="about-section" aria-labelledby="skills-heading">
        <SectionHead id="skills-heading" eyebrow="Skills" title="What I work with" />
        <div className="about-skills">
          {skillGroups.map((g) => (
            <Card key={g.title} className="about-card">
              <CardHead
                icon={SKILL_ICONS[g.title] || "Sparkle"}
                title={g.title}
                meta={`${g.items.length} skills`}
              />
              <motion.ul className="tags" variants={stagger(0.04)}>
                {g.items.map((t) => (
                  <motion.li
                    key={t}
                    variants={tagPop}
                    whileHover={{ y: -3, scale: 1.06 }}
                  >
                    {t}
                  </motion.li>
                ))}
              </motion.ul>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Background: credentials + learning                                */}
      {/* ---------------------------------------------------------------- */}
      <section className="about-section" aria-labelledby="growth-heading">
        <SectionHead
          id="growth-heading"
          eyebrow="Background"
          title="Experience & growth"
        />
        <div className="about-duo">
          <Card className="about-card">
            <CardHead icon="Medal" title="Credentials" />
            <motion.ol className="about-timeline" variants={stagger(0.12)}>
              {credentials.map((c) => (
                <motion.li key={c.title} variants={slideIn(-20)}>
                  <motion.span
                    className="about-timeline__dot"
                    aria-hidden="true"
                    variants={popIn}
                  >
                    <Icon name={c.icon} size={20} weight="duotone" />
                  </motion.span>
                  <div>
                    <strong>{c.title}</strong>
                    <small>{c.sub}</small>
                  </div>
                </motion.li>
              ))}
            </motion.ol>
          </Card>

          <Card className="about-card">
            <CardHead icon="BookOpen" title="Currently learning" />
            <motion.ul className="checklist about-learning" variants={stagger(0.08)}>
              {learning.map((t) => (
                <motion.li key={t} variants={slideIn(-14)}>
                  <motion.span className="check-icon" variants={checkIn}>
                    <Icon name="CheckCircle" size={22} weight="fill" />
                  </motion.span>
                  {t}
                </motion.li>
              ))}
            </motion.ul>
          </Card>
        </div>
      </section>
    </>
  );
}
