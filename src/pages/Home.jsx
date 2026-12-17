import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ToolsMarquee from "../components/ToolsMarquee";
import { BentoCard, bentoChild, useFocusOnNavigate } from "../components/Page";
import {
  EASE,
  Magnetic,
  MaskedText,
  popIn,
  slideIn,
  stagger,
  tagPop,
} from "../motion";
import { ProjectShot } from "./Projects";
import {
  emailHref,
  factNotes,
  facts,
  person,
  projects,
  services,
  socials,
} from "../data";
import { Icon, SOCIAL_ICONS } from "../icons";
import { openViber } from "../viber";

/* Entrance pieces used inside the Home cards. */
const tileIn = {
  hidden: { opacity: 0, y: 18, scale: 0.96, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};
// The two cards behind the portrait fan out from under it.
const fanIn = (rotate, x) => ({
  hidden: { opacity: 0, rotate: 0, x: 0 },
  visible: {
    opacity: 1,
    rotate,
    x,
    transition: { type: "spring", stiffness: 140, damping: 16, delay: 0.25 },
  },
});
const photoIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 18 },
  },
};

function HomeHeader() {
  const headingRef = useFocusOnNavigate();
  return (
    <header className="page-header">
      <div>
        <MaskedText
          as="h1"
          text="I build useful things."
          accent={["useful"]}
          headingRef={headingRef}
          tabIndex={-1}
          trigger="mount"
          delay={0.05}
          each={0.09}
        />
        <motion.p
          className="page-header__lead"
          initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
        >
          Web developer &amp; IT specialist in {person.location} — websites, AI
          automations, and IT support that keeps working.
        </motion.p>
      </div>
      <motion.div
        className="page-header__cta"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.6 }}
      >
        <Magnetic strength={0.25}>
          <Link className="btn btn--primary btn--large btn--arrow" to="/contact">
            Get in touch{" "}
            <span className="btn__arrow">
              <Icon name="ArrowUpRight" size={22} weight="bold" />
            </span>
          </Link>
        </Magnetic>
      </motion.div>
    </header>
  );
}

function ProjectsCard() {
  return (
    <BentoCard
      id="home-projects"
      icon="Briefcase"
      title="Projects"
      desc="Full-stack systems for equipment, payroll and records."
      to="/projects"
      linkLabel="View projects"
      className="bento--projects"
      index={0}
    >
      <motion.ul className="project-tiles" variants={stagger(0.1)}>
        {projects.map((p) => (
          <motion.li key={p.id} variants={tileIn}>
            <Link to={`/projects#${p.id}`} className="project-tile">
              <span className="project-tile__media">
                <ProjectShot
                  project={p}
                  compact
                  alt=""
                  sizes="(max-width: 767px) 9rem, 20rem"
                />
                <span className="project-tile__go" aria-hidden="true">
                  <Icon name="ArrowUpRight" size={18} weight="bold" />
                </span>
              </span>
              <span className="project-tile__text">
                <strong>{p.short}</strong>
                <small>{p.type}</small>
              </span>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </BentoCard>
  );
}

function AboutCard() {
  return (
    <BentoCard
      id="home-about"
      icon="UserCircle"
      title="About"
      desc="Who I am and how I work."
      to="/about"
      linkLabel="More"
      className="bento--about"
      index={1}
    >
      <motion.p className="about-intro" variants={bentoChild}>
        Aspiring Full-Stack Developer passionate about building modern web
        applications, IT solutions, and AI-powered systems.
      </motion.p>
      <div className="about-body">
        <motion.div
          className="about-visual"
          aria-hidden="true"
          variants={stagger(0.12)}
        >
          <motion.span
            className="about-visual__back about-visual__back--1"
            variants={fanIn(-10, "-2.25rem")}
          />
          <motion.span
            className="about-visual__back about-visual__back--2"
            variants={fanIn(9, "2.25rem")}
          />
          {/* Outer element enters, inner one floats forever. */}
          <motion.span className="about-visual__photo" variants={photoIn}>
            <motion.img
              src="/assets/jimson.png"
              alt=""
              width="480"
              height="600"
              loading="lazy"
              decoding="async"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.span>
        </motion.div>

        <motion.ul className="mini-facts" variants={stagger(0.08)}>
          {facts.map((f) => (
            <motion.li key={f.label} variants={slideIn(-16)}>
              <Icon name={f.icon} size={22} weight="duotone" />
              <span className="mini-facts__text">
                <span className="sr-only">{f.label}: </span>
                <strong>
                  {f.label === "Education" ? person.degree : f.value}
                </strong>
                <span className="mini-facts__note">{factNotes[f.label]}</span>
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      <motion.ul
        className="about-focus"
        aria-label="Focus areas"
        variants={stagger(0.08)}
      >
        {["Web apps", "AI automation", "IT support"].map((t) => (
          <motion.li key={t} variants={tagPop} whileHover={{ y: -3 }}>
            {t}
          </motion.li>
        ))}
      </motion.ul>
    </BentoCard>
  );
}

/* Numbered list — each row links to the full Services page. */
function ServicesCard() {
  return (
    <BentoCard
      id="home-services"
      icon="Wrench"
      title="Services"
      desc="What I build for businesses and agencies."
      to="/services"
      linkLabel="Details"
      className="bento--services bento--wide"
      index={0}
    >
      <motion.ol className="service-list" variants={stagger(0.06)}>
        {services.map((s, i) => (
          <motion.li key={s.title} variants={slideIn(-22)}>
            <Link to={`/services#service-${i + 1}`}>
              <Icon
                name={s.icon}
                size={24}
                weight="duotone"
                className="service-list__icon"
              />
              <span className="service-list__title" title={s.title}>
                {s.short}
              </span>
              <span className="service-list__num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </Link>
          </motion.li>
        ))}
      </motion.ol>
    </BentoCard>
  );
}

function ContactCard() {
  return (
    <BentoCard
      id="home-contact"
      icon="EnvelopeSimple"
      title="Contact"
      desc="Have a project or a question? Let's talk."
      to="/contact"
      linkLabel="More"
      className="bento--contact"
      index={2}
    >
      <div className="home-contact">
        <motion.div
          className="contact-email contact-email--compact"
          variants={bentoChild}
        >
          <p className="contact-email__value">
            {person.email.split("@")[0]}
            <wbr />@{person.email.split("@")[1]}
          </p>
          <a
            className="btn btn--primary btn--small"
            href={emailHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="PaperPlaneRight" size={20} weight="fill" /> Email me
            <span className="sr-only"> (opens Gmail in a new tab)</span>
          </a>
        </motion.div>
        <motion.ul
          className="profile__socials home-contact__socials"
          aria-label="Social links"
          variants={stagger(0.07)}
        >
          {socials
            .filter((s) => s.id !== "email")
            .map((s) => (
              <motion.li key={s.id} variants={popIn}>
                <motion.a
                  href={s.href}
                  onClick={s.id === "viber" ? openViber : undefined}
                  {...(s.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  aria-label={`${s.label}: ${s.value} (${
                    s.href.startsWith("http") ? "opens in a new tab" : "opens the app"
                  })`}
                  whileHover={{ y: -4, rotate: -6, scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                >
                  <Icon name={SOCIAL_ICONS[s.id]} size={24} weight="duotone" />
                </motion.a>
              </motion.li>
            ))}
        </motion.ul>
      </div>
    </BentoCard>
  );
}

export default function Home() {
  return (
    <>
      <HomeHeader />
      <ToolsMarquee />
      <div className="bento bento--home">
        <ProjectsCard />
        <AboutCard />
        <ServicesCard />
        <ContactCard />
      </div>
    </>
  );
}
