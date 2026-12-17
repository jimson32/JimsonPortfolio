import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PageIntro } from "../components/Page";
import {
  EASE,
  MaskedText,
  StaggerContainer,
  StaggerItem,
  VIEW,
  fadeUp,
  stagger,
  trackSpotlight,
} from "../motion";
import { emailHref, person, socials } from "../data";
import { Icon, SOCIAL_ICONS } from "../icons";
import { openViber } from "../viber";

const emailCard = {
  hidden: { opacity: 0, x: -50, rotateY: 12, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: EASE,
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};
const envelopeIn = {
  hidden: { opacity: 0, scale: 0.4, rotate: -20, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 14 },
  },
};
const linkIn = {
  hidden: { opacity: 0, x: 40, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};
const swap = {
  initial: { opacity: 0, y: 8, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.9 },
  transition: { duration: 0.2 },
};

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  return (
    <>
      <PageIntro
        eyebrow="Contact"
        title="Let's work together"
        intro="Have a project, a job opportunity or a question? Send me a message — I'll get back to you as soon as I can."
      />
      <div className="contact">
        <motion.div
          className="contact-email contact-email--large spotlight spotlight--light"
          variants={emailCard}
          initial="hidden"
          whileInView="visible"
          viewport={VIEW}
          style={{ transformPerspective: 1200 }}
          onPointerMove={trackSpotlight}
        >
          <motion.span className="contact-email__icon" variants={envelopeIn}>
            <motion.span
              className="contact-email__float"
              animate={{ y: [0, -5, 0], rotate: [0, -4, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Icon name="EnvelopeSimple" size={48} weight="duotone" />
            </motion.span>
          </motion.span>
          <MaskedText as="h2" text="Email me directly" />
          <motion.p className="contact-email__value" variants={fadeUp}>
            {person.email.split("@")[0]}
            <wbr />@{person.email.split("@")[1]}
          </motion.p>
          <motion.div
            className="contact-email__actions"
            variants={stagger(0.08)}
          >
            <motion.a
              className="btn btn--primary btn--large"
              href={emailHref}
              target="_blank"
              rel="noopener noreferrer"
              variants={fadeUp}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              <Icon name="PaperPlaneRight" size={22} weight="fill" /> Send an
              email
              <span className="sr-only"> (opens Gmail in a new tab)</span>
            </motion.a>
            <motion.button
              type="button"
              className="btn btn--ghost btn--large"
              onClick={copyEmail}
              variants={fadeUp}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied ? "done" : "copy"}
                  className="btn__swap"
                  {...swap}
                >
                  <Icon name={copied ? "CheckCircle" : "Copy"} size={22} />
                  {copied ? "Copied!" : "Copy email"}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </motion.div>
          <p className="sr-only" aria-live="polite">
            {copied ? "Email address copied to clipboard" : ""}
          </p>
        </motion.div>

        <div>
          <MaskedText
            as="h2"
            className="contact__subhead"
            text="Or find me on"
            trigger="view"
          />
          <StaggerContainer
            as="ul"
            className="contact-links contact-links--large"
            stagger={0.1}
            delay={0.15}
          >
            {socials
              .filter((s) => s.id !== "email")
              .map((s) => (
                <StaggerItem as="li" key={s.id} variants={linkIn}>
                  <motion.a
                    href={s.href}
                    onClick={s.id === "viber" ? openViber : undefined}
                    {...(s.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="spotlight"
                    onPointerMove={trackSpotlight}
                    whileHover={{ x: 6 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <span className="contact-links__icon">
                      <Icon name={SOCIAL_ICONS[s.id]} size={34} weight="duotone" />
                    </span>
                    <span>
                      <strong>{s.label}</strong>
                      <small>{s.value}</small>
                    </span>
                    <Icon
                      name="ArrowUpRight"
                      size={24}
                      className="contact-links__arrow"
                    />
                    <span className="sr-only">
                      {s.href.startsWith("http")
                        ? "(opens in a new tab)"
                        : "(opens the app)"}
                    </span>
                  </motion.a>
                </StaggerItem>
              ))}
          </StaggerContainer>
        </div>
      </div>
    </>
  );
}
