"use client";

/* eslint-disable @next/next/no-img-element -- pre-cut vehicle layers are small static webp files */
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { EASE } from "./motion";
import type { Category } from "./categories";
import { Wheels } from "./Wheels";

/**
 * A category vehicle that drives in from the right and parks, its wheels turning
 * exactly as far as it travels. Used on the post page and in the hero's launch overlay.
 * `from` is the start offset as a share of the vehicle's own width.
 */
export function VehicleDrive({
  cat,
  from = 0.6,
  duration = 1.4,
  delay = 0,
  className = "",
  children,
}: {
  cat: Category;
  from?: number;
  duration?: number;
  delay?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const reduce = !!useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const on = () => setBoxW(el.offsetWidth);
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const x = useMotionValue(0);
  const opacity = useMotionValue(reduce ? 1 : 0);

  const ready = boxW > 0;
  const widthRef = useRef(0);
  widthRef.current = boxW;
  useEffect(() => {
    if (!ready) return;
    if (reduce) {
      x.set(0);
      opacity.set(1);
      return;
    }
    x.set(from * widthRef.current);
    opacity.set(0);
    const a = animate(x, 0, { duration, delay, ease: EASE });
    const b = animate(opacity, 1, { duration: duration * 0.45, delay, ease: "easeOut" });
    return () => {
      a.stop();
      b.stop();
    };
    // Drive in once per vehicle; resizing the window must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat.key, ready, reduce]);

  const g = cat.img.ground;
  return (
    <div className={`relative ${className}`}>
      <motion.div className="relative will-change-transform" style={{ x, opacity }}>
        <div className="pointer-events-none absolute inset-x-[8%] -bottom-[3%] h-[12%] rounded-[50%] bg-black/80 blur-lg" />
        <div ref={box} className="relative" style={{ aspectRatio: `${cat.img.w} / ${cat.img.h}`, transform: `translateY(${((1 - g) * 100).toFixed(2)}%)` }}>
          <img
            src={cat.img.src}
            alt=""
            aria-hidden
            draggable={false}
            className="pointer-events-none absolute inset-x-0 h-full w-full select-none opacity-[0.14] [transform:scaleY(-1)] [mask-image:linear-gradient(to_top,black,transparent_35%)]"
            style={{ top: `${((2 * g - 1) * 100).toFixed(2)}%` }}
          />
          <img src={cat.img.base ?? cat.img.src} alt={`${cat.label}: side view`} className={`absolute inset-0 h-full w-full select-none ${cat.img.light ? "dark-only" : ""}`} draggable={false} />
          {cat.img.light && <img src={cat.img.light} alt="" className="light-only absolute inset-0 h-full w-full select-none" draggable={false} />}
          <Wheels cat={cat} roll={x} boxW={boxW} />
          {cat.img.occ && <img src={cat.img.occ} alt="" className="absolute inset-0 h-full w-full select-none" draggable={false} />}
          {children}
        </div>
      </motion.div>
    </div>
  );
}
