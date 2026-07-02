// Shared motion presets for consistent, professional animations across the site.
// All presets respect prefers-reduced-motion via the Reveal component.

import type { Variants, Transition } from "framer-motion";

// Premium easing curve (easeOutExpo-ish) — smooth, decisive, not bouncy.
export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const transitionFast: Transition = { duration: 0.4, ease: EASE_OUT };
export const transitionBase: Transition = { duration: 0.55, ease: EASE_PREMIUM };
export const transitionSlow: Transition = { duration: 0.8, ease: EASE_PREMIUM };

// Staggered container — children reveal in sequence.
export const staggerContainer = (stagger = 0.08, delay = 0.04): Variants => ({
  hidden: {},
  show: {
    transition: { staggerChildren: stagger, delayChildren: delay },
  },
});

// Fade + rise — the workhorse reveal. Subtle y offset for elegance.
export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: transitionBase },
};

// Fade + rise with a slightly larger offset (for headings).
export const fadeRiseLg: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: transitionSlow },
};

// Pure fade (for elements where movement feels off).
export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: transitionBase },
};

// Scale-in (for badges, pills, icons).
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: transitionBase },
};

// Standard viewport config for whileInView reveals.
export const viewportOnce = { once: true, margin: "-60px" } as const;
