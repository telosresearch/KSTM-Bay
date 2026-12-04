"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/**
 * The hero's stage carried down the page: the same near-black, a soft light from above,
 * a faint floor grid that slides as you scroll, and a ghost word behind the content that
 * drifts slower than the page, like CARS / BIKES / FLEETS in the hero.
 */
export function Stage({
  id,
  word,
  label,
  className = "",
  floor = true,
  children,
}: {
  id?: string;
  word?: string;
  label?: string;
  className?: string;
  floor?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const wordX = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["8%", "-8%"]);
  const floorX = useTransform(scrollYProgress, [0, 1], reduce ? ["0px", "0px"] : ["0px", "-480px"]);
  const light = useTransform(scrollYProgress, [0.1, 0.45, 0.9], [0.4, 1, 0.5]);

  return (
    <section id={id} ref={ref} aria-label={label} className={`relative isolate scroll-mt-20 overflow-hidden bg-[#050507] ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div style={{ opacity: light }} className="absolute left-1/2 top-[-30%] h-[80%] w-[120%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08),transparent_60%)]" />
        {word && (
          <motion.p
            style={{ x: wordX }}
            className="font-display absolute inset-x-0 top-10 select-none whitespace-nowrap text-center text-[22vw] font-extrabold leading-none tracking-tight text-transparent [background:linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.005)_85%)] [-webkit-background-clip:text] [background-clip:text] lg:text-[16vw]"
          >
            {word}
          </motion.p>
        )}
        {floor && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] overflow-hidden">
            <motion.div style={{ backgroundPositionX: floorX }} className="stage-floor absolute inset-[-40%_-50%_0_-50%] opacity-70" />
          </div>
        )}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.75)_100%)]" />
      </div>
      {children}
    </section>
  );
}

/**
 * A panel that opens like a garage door as it scrolls in: it starts inset with rounded
 * corners and a little smaller, and settles to full size by the time it is centred.
 */
export function Unveil({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const clip = useTransform(scrollYProgress, [0, 1], reduce ? ["inset(0% 0% 0% 0% round 24px)", "inset(0% 0% 0% 0% round 24px)"] : ["inset(10% 8% 10% 8% round 48px)", "inset(0% 0% 0% 0% round 24px)"]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.94, 1]);
  const bright = useTransform(scrollYProgress, [0, 1], reduce ? ["brightness(1)", "brightness(1)"] : ["brightness(0.45)", "brightness(1)"]);
  return (
    <motion.div ref={ref} style={{ clipPath: clip, scale, filter: bright }} className={`will-change-transform ${className}`}>
      {children}
    </motion.div>
  );
}
