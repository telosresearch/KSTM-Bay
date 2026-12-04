"use client";

/* eslint-disable @next/next/no-img-element -- wheel layers are small static webp files */
import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Category, WheelLayer } from "./categories";

function Layer({ l, angle }: { l: WheelLayer; angle: MotionValue<number> }) {
  return (
    <div className="pointer-events-none absolute aspect-square" style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.d}%`, transform: "translate(-50%, -50%)" }}>
      {l.spin ? (
        <motion.img src={l.src} alt="" draggable={false} className="block h-full w-full select-none will-change-transform" style={{ rotate: angle }} />
      ) : (
        <img src={l.src} alt="" draggable={false} className="block h-full w-full select-none" />
      )}
    </div>
  );
}

function OneWheel({ w, roll, boxW }: { w: Category["wheels"][number]; roll: MotionValue<number>; boxW: number }) {
  // Rolling without slip: angle (rad) = distance / tyre radius. Positive roll = moving right = clockwise.
  const radiusPx = Math.max((w.r / 100) * boxW, 1);
  const angle = useTransform(roll, (d) => (d / radiusPx) * (180 / Math.PI));
  return (
    <>
      {w.layers.map((l) => (
        <Layer key={l.src} l={l} angle={angle} />
      ))}
    </>
  );
}

/**
 * The turning wheels of one vehicle. `roll` is how far the vehicle has rolled, in px of its
 * own (unscaled) layout box, positive to the right; `boxW` is that box's width in px.
 */
export function Wheels({ cat, roll, boxW }: { cat: Category; roll: MotionValue<number>; boxW: number }) {
  if (boxW <= 0) return null;
  return (
    <>
      {cat.wheels.map((w, i) => (
        <OneWheel key={i} w={w} roll={roll} boxW={boxW} />
      ))}
    </>
  );
}
