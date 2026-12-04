"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES, type Category } from "@/features/home/categories";
import { EASE } from "@/features/home/motion";
import { VehicleDrive } from "@/features/home/VehicleDrive";
import { ExplainerVideo } from "@/features/explainers/ExplainerVideo";
import { MARKETS, type MarketCode } from "./options";
import type { VehicleKind } from "./vehicles";

/** The owner's 60-second "how it works" video, in a quiet card. */
export function HowItWorksCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-[#0f0f14]/80 p-3 backdrop-blur-xl ${className}`}>
      <p className="flex items-center justify-between px-1 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
        <span>How it works</span>
        <span className="text-a1">60 sec</span>
      </p>
      <ExplainerVideo role="owner" compact className="mx-auto max-w-[210px] [@media(max-height:860px)]:max-w-[170px]" />
    </div>
  );
}

/** Parts called out on each vehicle, as % of its picture (vehicles face left). */
const HOTSPOTS: Record<VehicleKind, { x: number; y: number; label: string; up?: boolean }[]> = {
  car: [
    { x: 55, y: 22, label: "Wrap & PPF", up: true },
    { x: 9, y: 50, label: "Lighting", up: true },
    { x: 23.1, y: 71.6, label: "Rims & tyres" },
  ],
  bike: [
    { x: 30, y: 30, label: "Fairings & paint", up: true },
    { x: 48, y: 58, label: "Engine & frame" },
    { x: 15, y: 75, label: "Wheels" },
  ],
  truck: [
    { x: 22, y: 42, label: "Fleet livery", up: true },
    { x: 60, y: 76, label: "Tanks & chrome" },
    { x: 22.6, y: 84.6, label: "Wheels" },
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

/** What to check so the build stays road legal and the warranty stays intact, per market. */
const ROAD_LEGAL: Record<MarketCode, Record<VehicleKind, string[]>> = {
  IN: {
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
  },
  DE: {
    car: [
      "Wheels, lowering and body kits need papers (ABE or Teilegutachten) and often a TÜV entry.",
      "Report a full colour change to the Zulassungsstelle.",
      "Front side windows only take tint film that has an ABE.",
    ],
    bike: [
      "Aftermarket exhausts need an E-mark or ABE, or they fail the TÜV.",
      "Tail tidies must keep the plate angle, reflector and lights legal.",
      "Ask the shop for the parts' papers before you pay.",
    ],
    truck: [
      "Keep the contour markings and reflectors visible under the livery.",
      "Changes to lights or bodywork may need a TÜV or DEKRA check.",
      "Ask for an invoice with VAT (MwSt.) for the whole fleet.",
    ],
  },
};

/** Road-legal pointers for this market and vehicle. Used in the right rail and under the form on smaller screens. */
export function RoadLegal({ kind, country, className = "" }: { kind: VehicleKind; country: MarketCode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-[#0f0f14]/80 p-4 backdrop-blur-xl ${className}`}>
      <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
        <span>Keep it road legal</span>
        <span className="rounded-full border border-white/10 px-1.5 py-0.5 tracking-[0.15em] text-white/55">{MARKETS[country].label}</span>
      </p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {ROAD_LEGAL[country][kind].map((r) => (
          <li key={r} className="flex gap-2 text-[12px] leading-snug text-white/70">
            <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-cy" />
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The art around the Post a job form: on wide screens the chosen vehicle drives into the
 * left rail and parks with its parts called out, and the right rail shows road-legal pointers for
 * the owner's market with the 60-second how-it-works video under them. On smaller screens the
 * vehicle drives into a strip above the form and the same cards sit under the form.
 */
export function PostStage({ kind, country }: { kind: VehicleKind; country: MarketCode }) {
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

      {/* Wide screens: right rail with road-legal pointers and the how-it-works video */}
      <aside className="fixed top-40 hidden min-[1400px]:block" style={{ left: "calc(50% + 23rem)", width: "min(290px, calc(50vw - 25rem))" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${kind}-${country}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24, transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.35 }}
            className="flex flex-col gap-3"
          >
            <RoadLegal kind={kind} country={country} />
            <HowItWorksCard />
          </motion.div>
        </AnimatePresence>
      </aside>
    </>
  );
}
