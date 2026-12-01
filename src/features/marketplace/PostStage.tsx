"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES, type Category } from "@/features/home/categories";
import { EASE } from "@/features/home/motion";
import { VehicleDrive } from "@/features/home/VehicleDrive";
import type { VehicleKind } from "./vehicles";

/** Parts called out on each vehicle, as % of its picture (vehicles face left). */
const HOTSPOTS: Record<VehicleKind, { x: number; y: number; label: string; up?: boolean }[]> = {
  car: [
    { x: 55, y: 22, label: "Wrap & PPF", up: true },
    { x: 9, y: 50, label: "Lighting", up: true },
    { x: 21.8, y: 72, label: "Rims & tyres" },
  ],
  bike: [
    { x: 30, y: 30, label: "Fairings & paint", up: true },
    { x: 48, y: 58, label: "Engine & frame" },
    { x: 15, y: 75, label: "Wheels" },
  ],
  truck: [
    { x: 33, y: 58, label: "Fleet livery", up: true },
    { x: 74, y: 66, label: "Deck & chrome", up: true },
    { x: 16, y: 86, label: "Wheels" },
  ],
};

const STEP_TIPS: Record<VehicleKind, string[]> = {
  car: [
    "Shoot the full side in daylight. Shops trace their renders over it.",
    "Not sure? Pick Full build and let the shops pitch the look.",
    "A realistic range brings more serious quotes.",
    "Shops reply with renders and itemised quotes. You pay nothing until you pick one.",
  ],
  bike: [
    "Shoot both sides with the bike upright, stand up if you can.",
    "Tell shops if it's a daily, a tourer or a track bike.",
    "Exhaust and fairing work varies a lot by model, so give a range.",
    "Bike shops reply with renders and itemised quotes. You pay nothing until you pick one.",
  ],
  truck: [
    "One clear side shot of one unit is enough for a whole fleet.",
    "Say how many units and whether they share one livery.",
    "Fleet jobs are quoted per unit and for the whole batch.",
    "Fleet shops reply with a per-unit price and a batch price. You pay nothing until you pick one.",
  ],
};

function categoryFor(kind: VehicleKind): Category {
  return CATEGORIES.find((c) => c.key === kind) ?? CATEGORIES[0];
}

/** Pulsing call-outs that appear once the vehicle has parked. */
function Hotspots({ kind, delay }: { kind: VehicleKind; delay: number }) {
  return (
    <>
      {HOTSPOTS[kind].map((h, i) => (
        <motion.span
          key={h.label}
          className="pointer-events-none absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${h.x}%`, top: `${h.y}%` }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE, delay: delay + i * 0.18 }}
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-a1 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white/70 bg-a1" />
          {/* leader line and label, above or below the dot */}
          <span className={`absolute left-1/2 w-px -translate-x-1/2 bg-white/30 ${h.up ? "bottom-full h-5" : "top-full h-5"}`} />
          <span
            className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-black/75 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/80 backdrop-blur ${h.up ? "bottom-[calc(100%+1.25rem)]" : "top-[calc(100%+1.25rem)]"}`}
          >
            {h.label}
          </span>
        </motion.span>
      ))}
    </>
  );
}

/** Guide costs and times per category, shown beside the form so buyers set a realistic budget. */
const GUIDE: Record<VehicleKind, { job: string; cost: string; time: string }[]> = {
  car: [
    { job: "Full colour wrap", cost: "₹45k – ₹1.2L", time: "5–7 days" },
    { job: "Full-body PPF", cost: "₹80k – ₹2L", time: "4–6 days" },
    { job: "Alloys & tyres", cost: "₹40k – ₹1.5L", time: "1–2 days" },
    { job: "Stage-1 tune", cost: "₹25k – ₹60k", time: "1 day" },
  ],
  bike: [
    { job: "Fairing repaint", cost: "₹25k – ₹80k", time: "7–14 days" },
    { job: "Slip-on exhaust", cost: "₹20k – ₹90k", time: "1 day" },
    { job: "Rearsets & clip-ons", cost: "₹8k – ₹40k", time: "1–2 days" },
    { job: "Full wrap", cost: "₹12k – ₹35k", time: "2–3 days" },
  ],
  truck: [
    { job: "Cab livery, per unit", cost: "₹35k – ₹80k", time: "3–5 days" },
    { job: "Door logos & decals", cost: "₹6k – ₹20k", time: "1 day" },
    { job: "Chrome & deck plates", cost: "₹10k – ₹30k", time: "1–2 days" },
    { job: "Light bar & beacons", cost: "₹8k – ₹25k", time: "1 day" },
  ],
};

/** What to check so the build stays road legal and the warranty stays intact. */
const ROAD_LEGAL: Record<VehicleKind, string[]> = {
  car: [
    "A full colour change must be updated on your RC at the RTO.",
    "Keep window tint off the glass; only factory-tinted glass is allowed.",
    "Ask the shop which mods could affect your warranty or insurance.",
  ],
  bike: [
    "Loud aftermarket exhausts can be fined. Ask for a road-legal option.",
    "A full colour change must be updated on your RC at the RTO.",
    "Keep the number plate, mirrors and indicators in place.",
  ],
  truck: [
    "Keep the registration number and permit markings clear of the livery.",
    "Reflective tape and rear markings must stay visible.",
    "Ask for a batch invoice with GST for the whole fleet.",
  ],
};

/**
 * The art around the Post a job form: on wide screens the chosen vehicle drives into the
 * left rail and parks with its parts called out, and the right rail shows guide costs, a tip
 * for the current step and road-legal pointers. On smaller screens the vehicle drives into a strip above the form.
 */
export function PostStage({ kind, step }: { kind: VehicleKind; step: number }) {
  const cat = categoryFor(kind);
  const wide = cat.tall ? "w-[88%]" : "w-full";

  return (
    <>
      {/* Phone and tablet: a short strip above the heading */}
      <div aria-hidden className="relative -mx-4 mb-6 overflow-hidden min-[1400px]:hidden">
        {/* the hero's stage black, so photo-backed vehicles sit seamlessly */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_60%,#050507_55%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-[14%] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <div className="mx-auto flex h-40 max-w-md items-end px-6 pb-[14%] sm:h-48">
          <AnimatePresence mode="wait">
            <motion.div key={kind} className={`mx-auto ${cat.tall ? "w-[64%]" : "w-full"}`} exit={{ opacity: 0, x: -40, transition: { duration: 0.25 } }}>
              <VehicleDrive cat={cat} from={0.9} duration={1.3} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Wide screens: left rail with the vehicle */}
      <aside aria-hidden className="pointer-events-none fixed top-40 hidden min-[1400px]:block" style={{ right: "calc(50% + 23rem)", width: "min(420px, calc(50vw - 25rem))" }}>
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${kind}-word`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="font-display select-none text-[88px] font-extrabold leading-none tracking-tight text-white/[0.05]"
            >
              {cat.word}
            </motion.p>
          </AnimatePresence>
          <div className="relative -mt-6 pt-10">
            <div className="pointer-events-none absolute -inset-x-10 -inset-y-6 bg-[radial-gradient(ellipse_at_50%_60%,#050507_50%,transparent_72%)]" />
            <div className="absolute inset-x-0 bottom-0 h-24 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_top,black,transparent)]" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-a1/50 to-transparent" />
            <AnimatePresence mode="wait">
              <motion.div key={kind} className={`relative ${wide}`} exit={{ opacity: 0, x: -60, transition: { duration: 0.3 } }}>
                <VehicleDrive cat={cat} from={0.9} duration={1.5}>
                  <Hotspots kind={kind} delay={1.3} />
                </VehicleDrive>
              </motion.div>
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${kind}-facts`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.6 }}
              className="mt-10"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-a1">{cat.label}</p>
              <p className="mt-1 text-sm text-white/55">{cat.blurb}</p>
              <p className="mt-2 text-xs text-white/40">{cat.shops} verified shops ready to quote</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </aside>

      {/* Wide screens: right rail with guide costs, a tip for this step and road-legal pointers */}
      <aside aria-hidden className="pointer-events-none fixed top-40 hidden min-[1400px]:block" style={{ left: "calc(50% + 23rem)", width: "min(300px, calc(50vw - 25rem))" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={kind}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24, transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.35 }}
            className="flex flex-col gap-3"
          >
            <div className="rounded-2xl border border-white/10 bg-[#0f0f14]/80 p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Typical cost & time · {cat.noun}s</p>
              <ul className="mt-3 flex flex-col divide-y divide-white/[0.06]">
                {GUIDE[kind].map((g) => (
                  <li key={g.job} className="flex items-baseline justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate text-[12px] font-semibold">{g.job}</span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[12px] font-bold tabular-nums">{g.cost}</span>
                      <span className="block text-[10px] text-white/45">{g.time}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] leading-snug text-white/35">Guide ranges. Your final price comes from the shops&apos; quotes.</p>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${kind}-${step}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="rounded-2xl border border-a1/25 bg-a1/[0.06] p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-a1">Tip · step 0{step + 1}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">{STEP_TIPS[kind][step] ?? STEP_TIPS[kind][0]}</p>
              </motion.div>
            </AnimatePresence>
            <div className="hidden rounded-2xl border border-white/10 bg-[#0f0f14]/80 p-4 backdrop-blur-xl [@media(min-height:800px)]:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Keep it road legal</p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {ROAD_LEGAL[kind].map((r) => (
                  <li key={r} className="flex gap-2 text-[12px] leading-snug text-white/70">
                    <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-cy" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </aside>
    </>
  );
}
