import { EASE } from "../motion";

/* A card rises into focus, then hands off to its children one by one. */
export const cardVariants = {
  hidden: { opacity: 0, y: 44, scale: 0.96, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: EASE,
      staggerChildren: 0.07,
      delayChildren: 0.15,
    },
  },
};

export const cardHover = {
  y: -6,
  transition: { type: "spring", stiffness: 300, damping: 20 },
};
