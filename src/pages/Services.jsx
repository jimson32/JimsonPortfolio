import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PageIntro } from "../components/Page";
import {
  Magnetic,
  Reveal,
  StaggerContainer,
  StaggerItem,
  fadeUp,
  popIn,
  slideIn,
  stagger,
  trackSpotlight,
} from "../motion";
import { services } from "../data";
import { Icon } from "../icons";
import { cardHover, cardVariants } from "./shared";

const numIn = {
  hidden: { opacity: 0, y: -14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.2 } },
};
const checkIn = {
  hidden: { scale: 0, rotate: -90 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 380, damping: 16, delay: 0.08 },
  },
};

export default function Services() {
  return (
    <>
      <PageIntro
        eyebrow="Services"
        title="How I can help you"
        intro="Clear communication, honest timelines and work that keeps running after it's delivered."
      />
      <StaggerContainer
        as="ol"
        className="grid grid--3 service-cards"
        stagger={0.12}
      >
        {services.map((s, i) => (
          <StaggerItem
            as="li"
            key={s.title}
            id={`service-${i + 1}`}
            className="card service spotlight"
            variants={cardVariants}
            whileHover={cardHover}
            onPointerMove={trackSpotlight}
          >
            <div className="service__top">
              <motion.div
                className="card__icon"
                aria-hidden="true"
                variants={popIn}
              >
                <Icon name={s.icon} size={34} weight="duotone" />
              </motion.div>
              <motion.span
                className="service__num"
                aria-hidden="true"
                variants={numIn}
              >
                {String(i + 1).padStart(2, "0")}
              </motion.span>
            </div>
            <motion.h2 variants={fadeUp}>{s.title}</motion.h2>
            <motion.p variants={fadeUp}>{s.text}</motion.p>
            <motion.ul className="checklist" variants={stagger(0.07)}>
              {s.points.map((pt) => (
                <motion.li key={pt} variants={slideIn(-14)}>
                  <motion.span className="check-icon" variants={checkIn}>
                    <Icon name="CheckCircle" size={22} weight="fill" />
                  </motion.span>
                  {pt}
                </motion.li>
              ))}
            </motion.ul>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <Reveal className="cta-band" direction="flip">
        <div>
          <h2>Have a project in mind?</h2>
          <p>Tell me what you need — I'll reply with a clear, simple plan.</p>
        </div>
        <Magnetic strength={0.25}>
          <Link className="btn btn--light btn--large btn--arrow" to="/contact">
            Let's talk{" "}
            <span className="btn__arrow">
              <Icon name="ArrowRight" size={22} weight="bold" />
            </span>
          </Link>
        </Magnetic>
      </Reveal>
    </>
  );
}
