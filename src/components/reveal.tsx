"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { fadeRise, staggerContainer, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Use stagger to reveal children wrapped in <RevealItem>. */
  as?: "div" | "section" | "ul" | "dl";
  /** Stagger delay between children (seconds). */
  stagger?: number;
  /** Initial delay before the first child reveals. */
  delay?: number;
}

/**
 * Reveal — a container that animates into view on scroll.
 * Children animate as a staggered group when wrapped in <RevealItem>,
 * or the container itself fades/rises if used standalone.
 * Honors prefers-reduced-motion (renders static).
 */
export function Reveal({
  as = "div",
  stagger = 0.08,
  delay = 0.04,
  className,
  children,
  ...props
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const MotionTag = motion[as] as typeof motion.div;

  if (reduceMotion) {
    const Tag = as as React.ElementType;
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag
      variants={staggerContainer(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      className={className}
      {...props}
    >
      {children}
    </MotionTag>
  );
}

interface RevealItemProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: "div" | "li" | "article" | "dt" | "dd" | "span";
  variants?: Variants;
}

/** Child of <Reveal>. Animates with the parent's stagger. */
export function RevealItem({
  as = "div",
  variants = fadeRise,
  className,
  children,
  ...props
}: RevealItemProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    const Tag = as as React.ElementType;
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag variants={variants} className={className} {...props}>
      {children}
    </MotionTag>
  );
}

/** Standalone single-element reveal (no stagger). */
export function RevealSingle({
  children,
  className,
  variants = fadeRise,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variants?: Variants }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={variants}
      className={className}
      {...(props as any)}
    >
      {children}
    </motion.div>
  );
}

export { cn };
