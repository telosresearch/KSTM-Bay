"use client";

/* eslint-disable @next/next/no-img-element -- pre-cut hero layers are small static webp files */
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE } from "./motion";
import { CATEGORIES, money, type Bid, type Category } from "./categories";
import { VehicleDrive } from "./VehicleDrive";
import { Wheels } from "./Wheels";

const N = CATEGORIES.length;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Smooth start and stop between two resting categories. */
const ease = (u: number) => u * u * (3 - 2 * u);

/**
 * Turns page progress (0..1) into a category position (0..N-1) that rests on
 * each category for a while before easing to the next one.
 */
function positionFromProgress(p: number) {
  const raw = clamp(p) * (N - 1);
  const i = Math.min(Math.floor(raw), N - 2);
  const u = raw - i;
  return i + ease(clamp((u - 0.22) / 0.56));
}

/** Horizontal travel of a vehicle between two categories, as a share of the viewport width. */
const TRAVEL = 0.62;

function useViewport() {
  const [vw, setVw] = useState(1440);
  useEffect(() => {
    const on = () => setVw(window.innerWidth);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return vw;
}

/** Scale of a vehicle at offset v from its resting spot (matches the `scale` transform below). */
const scaleAt = (v: number) => 1 - 0.2 * Math.min(Math.abs(v), 1.5);

/**
 * Distance a wheel has rolled, in px of the vehicle's own unscaled box, after the vehicle moved
 * from offset 0 to v. On screen the vehicle moves travelPx per unit of v while it is drawn at
 * scaleAt(v), so the box rolls travelPx / scale per unit: integrate that exactly.
 */
function rolledPx(v: number, travelPx: number) {
  const a = Math.abs(v);
  const k = Math.min(a, 1.5);
  const f = -5 * Math.log(1 - 0.2 * k) + Math.max(a - 1.5, 0) / scaleAt(1.5);
  // Moving left (v > 0) is a negative roll.
  return -Math.sign(v) * f * travelPx;
}

/** One vehicle on the stage: drives in from the right, rests, drives out to the left. */
function Vehicle({ cat, index, pos, vw, reduce, active, settled }: { cat: Category; index: number; pos: MotionValue<number>; vw: number; reduce: boolean; active: boolean; settled: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(800);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mobile = vw < 768;
  const travelPx = TRAVEL * vw;
  const o = useTransform(pos, (t) => t - index);
  const x = useTransform(o, (v) => (reduce ? 0 : -v * travelPx));
  const scale = useTransform(o, (v) => (reduce ? 1 : scaleAt(v)));
  const roll = useTransform(o, (v) => (reduce ? 0 : rolledPx(v, travelPx)));
  const rotateY = useTransform(o, (v) => (reduce ? 0 : clamp(v, -1, 1) * -16));
  const opacity = useTransform(o, (v) => clamp(1 - Math.abs(v) * (reduce ? 2 : 1.35)));
  const filter = useTransform(o, (v) => {
    const a = Math.abs(v);
    if (reduce || mobile || a < 0.02) return "none";
    return `blur(${(a * 8).toFixed(1)}px) brightness(${(1 - a * 0.5).toFixed(2)})`;
  });
  const visibility = useTransform(o, (v) => (Math.abs(v) > 1.2 ? "hidden" : "visible"));
  const g = cat.img.ground;
  const mask = `url(${cat.img.src})`;

  return (
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{ width: `calc(var(${cat.tall ? "--veh-tall" : "--veh"}) * ${cat.scale})` }} aria-hidden={!active}>
      <motion.div className="relative will-change-transform" style={{ x, scale, rotateY, opacity, filter, visibility, transformOrigin: "50% 100%" }}>
        {/* contact shadow */}
        <div className="pointer-events-none absolute inset-x-[6%] -bottom-[2%] h-[10%] rounded-[50%] bg-[var(--contact)] blur-xl" />
        <div ref={box} className="relative" style={{ aspectRatio: `${cat.img.w} / ${cat.img.h}`, transform: `translateY(${((1 - g) * 100).toFixed(2)}%)` }}>
          {/* light theme with a studio plate: car, contact shadow and floor reflection shot together */}
          {cat.img.plate && (
            <img
              src={cat.img.plate.src}
              alt=""
              aria-hidden
              draggable={false}
              className="car-plate light-only pointer-events-none absolute max-w-none select-none"
              style={{ left: `${cat.img.plate.box[0]}%`, top: `${cat.img.plate.box[1]}%`, width: `${cat.img.plate.box[2]}%`, height: `${cat.img.plate.box[3]}%` }}
            />
          )}
          {/* coloured rooms: the room's own colour wraps the lower body, as a darker room would */}
          {cat.img.plate && (
            <div
              aria-hidden
              className="car-ambient pointer-events-none absolute hidden"
              style={{ left: `${cat.img.plate.box[0]}%`, top: `${cat.img.plate.box[1]}%`, width: `${cat.img.plate.box[2]}%`, height: `${cat.img.plate.box[3]}%`, maskImage: "url(/hero/v5/car-studio-plate.webp)", WebkitMaskImage: "url(/hero/v5/car-studio-plate.webp)", maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
            />
          )}
          {/* coloured rooms: the same car mirrored in a glossy floor (the white-room plate carries its own) */}
          {cat.img.plate && (
            <img
              src="/hero/v5/car-studio-plate.webp"
              alt=""
              aria-hidden
              draggable={false}
              className="car-plate-refl pointer-events-none absolute hidden max-w-none select-none"
              style={{ left: `${cat.img.plate.box[0]}%`, top: `${cat.img.plate.box[1]}%`, width: `${cat.img.plate.box[2]}%`, height: `${cat.img.plate.box[3]}%` }}
            />
          )}
          {/* light theme: the car resting on a bright floor. Underbody darkness fills the gap between the
              sills and the floor, a tight contact line runs the length of the car, the tyres press dark
              spots into it, and a soft penumbra spreads a little way across the floor. */}
          {cat.img.light && !cat.img.plate && (
            <div aria-hidden className="light-only pointer-events-none absolute inset-0">
              {/* penumbra on the floor, mostly just behind and in front of the contact line */}
              <div className="absolute left-[2%] right-[0%] h-[9%] rounded-[50%] bg-[rgba(0,0,0,0.16)] blur-[14px]" style={{ top: `${(g * 100 - 5).toFixed(2)}%` }} />
              {/* underbody: from the sill bottom down to the floor */}
              <div
                className="absolute left-[5%] right-[3.5%] blur-[2.5px]"
                style={{
                  top: "85.5%",
                  height: `${(g * 100 - 85.5 + 0.6).toFixed(2)}%`,
                  background: "linear-gradient(to bottom, rgba(0,0,0,0.35), rgba(0,0,0,0.88) 70%, rgba(0,0,0,0.95))",
                  maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
                  WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
                }}
              />
              {/* contact line */}
              <div className="absolute left-[4%] right-[2%] h-[1.4%] rounded-full bg-[rgba(0,0,0,0.9)] blur-[1.5px]" style={{ top: `${(g * 100 - 0.9).toFixed(2)}%`, maskImage: "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)" }} />
              {cat.wheels.map((w, k) => (
                <div key={k} className="absolute h-[2.2%] w-[10.5%] -translate-x-1/2 rounded-[50%] bg-[rgba(0,0,0,0.95)] blur-[1.5px]" style={{ left: `${w.layers[0].x}%`, top: `${(g * 100 - 1.4).toFixed(2)}%` }} />
              ))}
            </div>
          )}
          {/* floor reflection */}
          {[cat.img.src, cat.img.light].map((s, k) => s && (
            <img
              key={s}
              src={s}
              alt=""
              aria-hidden
              draggable={false}
              className={`pointer-events-none absolute inset-x-0 h-full w-full select-none opacity-[var(--reflect)] [filter:var(--reflect-blur)] [transform:scaleY(-1)] [mask-image:linear-gradient(to_top,black,transparent_var(--reflect-len))] ${cat.img.light ? (k ? (cat.img.plate ? "hidden" : "light-only") : "dark-only") : ""}`}
              style={{ top: `${((2 * g - 1) * 100).toFixed(2)}%` }}
            />
          ))}
          <img src={cat.img.base ?? cat.img.src} alt={`${cat.label}: side view`} className={`absolute inset-0 h-full w-full select-none ${cat.img.light ? "dark-only" : ""}`} draggable={false} fetchPriority={index === 0 ? "high" : "auto"} />
          {cat.img.light && !cat.img.plate && <img src={cat.img.light} alt="" aria-hidden className="light-only absolute inset-0 h-full w-full select-none" draggable={false} />}
          <div className={`absolute inset-0 ${cat.img.plate ? "dark-only" : ""}`}><Wheels cat={cat} roll={roll} boxW={boxW} /></div>
          {cat.img.occ && <img src={cat.img.occ} alt="" className="absolute inset-0 h-full w-full select-none" draggable={false} />}
          {/* light sweep across the body each time this vehicle comes to rest */}
          {!reduce && active && settled && (
            <div
              key={`${cat.key}-sweep`}
              aria-hidden
              className="hero-sweep pointer-events-none absolute inset-0"
              style={{ maskImage: mask, WebkitMaskImage: mask, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Ghost word behind the vehicle; drifts slower than the vehicle for depth.
 * Every word is drawn into the same box at the same size, weight, spacing and baseline,
 * so CARS, BIKES and FLEETS read as one set and sit at the same height behind each vehicle.
 */
function GhostWord({ cat, index, pos, reduce }: { cat: Category; index: number; pos: MotionValue<number>; reduce: boolean }) {
  const x = useTransform(pos, (t) => (reduce ? "0vw" : `${-(t - index) * 28}vw`));
  const opacity = useTransform(pos, (t) => clamp(1 - Math.abs(t - index) * 1.6));
  const fill = `ghost-fill-${cat.key}`;
  return (
    <motion.svg aria-hidden viewBox="0 0 1000 170" preserveAspectRatio="xMidYMid meet" style={{ x, opacity }} className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--ghost-word)", stopOpacity: "var(--ghost-word-a)" }} />
          <stop offset="0.85" style={{ stopColor: "var(--ghost-word)", stopOpacity: "var(--ghost-word-b)" }} />
        </linearGradient>
      </defs>
      <text
        x="500"
        y="166"
        textAnchor="middle"
        fontSize="220"
        letterSpacing="6"
        fontWeight="800"
        fill={`url(#${fill})`}
        className="font-display"
      >
        {cat.word}
      </text>
    </motion.svg>
  );
}

/** Red arrow that takes you to the neighbouring category; hidden where there is none. */
function NavArrow({ dir, to, reduce, onGo }: { dir: -1 | 1; to: Category | undefined; reduce: boolean; onGo: () => void }) {
  const arrow = (
    <motion.span
      aria-hidden
      animate={reduce ? undefined : { x: [0, dir * 7, 0] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      className="inline-block text-lg leading-none text-a1"
    >
      {dir < 0 ? "←" : "→"}
    </motion.span>
  );
  return (
    <button
      type="button"
      onClick={onGo}
      disabled={!to}
      aria-label={to ? `Go to ${to.label}` : undefined}
      aria-hidden={!to}
      tabIndex={to ? 0 : -1}
      className={`pointer-events-auto flex items-center gap-2.5 rounded-full px-2 py-1.5 uppercase transition hover:text-white ${dir < 0 ? "justify-self-end" : "justify-self-start"} ${to ? "" : "invisible"}`}
    >
      {dir < 0 && arrow}
      <span>{to?.label ?? "\u00a0"}</span>
      {dir > 0 && arrow}
    </button>
  );
}

/** Glass card where bids for this category's sample job land one after another. */
function QuoteCard({ cat }: { cat: Category }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? 3 : 0);
  useEffect(() => {
    if (reduce) return;
    setShown(0);
    const t = setInterval(() => setShown((n) => (n >= cat.bids.length + 3 ? 0 : n + 1)), 1400);
    return () => clearInterval(t);
  }, [reduce, cat]);
  const visible: Bid[] = cat.bids.slice(0, Math.min(shown, cat.bids.length));
  const best = visible.length ? Math.min(...visible.map((b) => b.price)) : null;

  return (
    <div className="hero-card w-[290px] rounded-2xl border border-white/10 bg-[var(--card)] p-4 shadow-[var(--card-shadow)] backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Live quotes · {cat.job.city}</p>
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cy">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cy opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cy" />
          </span>
          Live
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold">{cat.job.title}</p>
      <p className="text-xs text-white/50">{cat.job.spec}</p>
      <ul className="mt-3 flex min-h-[150px] flex-col gap-1.5">
        <AnimatePresence initial={false}>
          {visible.map((b) => (
            <motion.li
              key={b.shop}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5, ease: EASE }}
              className={`flex items-center justify-between rounded-lg border px-2.5 py-2 ${
                b.price === best ? "quote-best border-a2/50 bg-a2/[0.07]" : "quote-row border-white/10 bg-white/[0.03]"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{b.shop}</p>
                <p className="text-[11px] text-white/45">★ {b.rating} · {b.days} days</p>
              </div>
              <div className="pl-2 text-right">
                <p className="text-[13px] font-bold tabular-nums">{money(b.price, cat.job.currency)}</p>
                {b.price === best && <p className="text-[9px] font-bold uppercase tracking-wider text-a2">Best</p>}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {visible.length < cat.bids.length && (
          <li className="flex items-center gap-2 px-1 pt-1 text-[11px] text-white/40">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-1 w-1 rounded-full bg-white/40"
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </span>
            Shops are quoting…
          </li>
        )}
      </ul>
      <p className="mt-2 border-t border-white/10 pt-2 text-[11px] text-white/45">Budget {cat.job.budget} · {visible.length} of {cat.bids.length} bids</p>
    </div>
  );
}

/**
 * Played when someone taps "Post my …": a dark circle opens from the button, the chosen
 * vehicle drives in with its wheels turning, and the post page for that category opens.
 */
function LaunchOverlay({ cat, x, y }: { cat: Category; x: number; y: number }) {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--stage)]"
      initial={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
      animate={{ clipPath: `circle(150vmax at ${x}px ${y}px)` }}
      transition={{ duration: 0.75, ease: EASE }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--spot),transparent_60%)]" />
      <div className={cat.tall ? "w-[min(70vw,460px)]" : "w-[min(86vw,720px)]"}>
        <VehicleDrive cat={cat} from={1.1} duration={1.05} delay={0.2} />
      </div>
      <motion.div
        className="mt-6 h-px w-[min(80vw,640px)] origin-center bg-gradient-to-r from-transparent via-a1 to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
      />
      <motion.p
        className="mt-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/70"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE, delay: 0.45 }}
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-a1 shadow-[0_0_10px_var(--a1)]" />
        Opening your {cat.noun} post
      </motion.p>
    </motion.div>
  );
}

function FinishedCard({ cat }: { cat: Category }) {
  return (
    <div className="hero-card w-[290px] rounded-2xl border border-white/10 bg-[var(--card)] p-4 shadow-[var(--card-shadow)] backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Just finished</p>
        <span className="rounded-full border border-cy/30 bg-cy/10 px-2 py-0.5 text-[10px] font-semibold text-cy">Matched the render ✓</span>
      </div>
      <p className="mt-2 text-sm font-semibold">{cat.finished.title}</p>
      <p className="text-xs text-white/50">{cat.finished.mods}</p>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-white/55">★ {cat.finished.rating} from {cat.finished.owner}</span>
        <span className="font-bold tabular-nums">{money(cat.finished.price, cat.job.currency)}</span>
      </div>
    </div>
  );
}

/**
 * Homepage hero. The section is several screens tall and its stage is sticky:
 * scrolling drives the vehicles right to left (Cars → Bikes → Trucks & fleets),
 * each one fading back into depth while the next rolls in with its wheels turning.
 */
export function CategoryHero() {
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const vw = useViewport();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const target = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => target.set(positionFromProgress(p)));
  const smooth = useSpring(target, { stiffness: 90, damping: 22, mass: 0.7, restDelta: 0.0005 });
  const pos = reduce ? target : smooth;

  const [active, setActive] = useState(0);
  const [settled, setSettled] = useState(true);
  useMotionValueEvent(pos, "change", (t) => {
    const i = Math.round(t);
    setActive((a) => (a === i ? a : i));
    setSettled(Math.abs(t - i) < 0.08);
  });

  const floorX = useTransform(pos, (t) => `${-t * 520}px`);

  /** Scroll to the point where category i is resting. */
  const goTo = useCallback((i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    // Category i rests around progress i / (N - 1).
    const p = N === 1 ? 0 : i / (N - 1);
    window.scrollTo({ top: top + span * p, behavior: reduce ? "auto" : "smooth" });
  }, [reduce]);

  const cat = CATEGORIES[active];

  // "Post my …" plays a short launch animation, then opens that category's post page.
  const router = useRouter();
  const [launch, setLaunch] = useState<{ cat: Category; x: number; y: number } | null>(null);
  const launchTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    router.prefetch("/jobs/new");
    // Coming back with the browser's back button must not leave the overlay up.
    const reset = (e: PageTransitionEvent) => e.persisted && setLaunch(null);
    window.addEventListener("pageshow", reset);
    return () => {
      window.removeEventListener("pageshow", reset);
      window.clearTimeout(launchTimer.current);
    };
  }, [router]);
  const onPost = (e: React.MouseEvent<HTMLAnchorElement>, c: Category) => {
    if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    setLaunch({ cat: c, x: r.left + r.width / 2, y: r.top + r.height / 2 });
    window.clearTimeout(launchTimer.current);
    launchTimer.current = window.setTimeout(() => router.push(`/jobs/new?vehicle=${c.key}`), 1150);
  };

  return (
    <section ref={ref} id="top" aria-label="Choose your vehicle" className="relative" style={{ height: `${N * 100 + 40}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[var(--stage)] [--veh:94vw] [--veh-tall:80vw] sm:[--veh:80vw] sm:[--veh-tall:60vw] lg:[--veh:min(55vw,900px)] lg:[--veh-tall:min(36vw,580px)]">
        {/* Light and floor */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-20%] h-[90%] w-[120%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,var(--spot),transparent_60%)]" />
          <div className="absolute inset-x-0 bottom-[20%] h-[21%] [perspective:600px] lg:bottom-0 lg:h-[21%]">
            <motion.div
              className="absolute inset-[-40%_-50%_0_-50%] origin-bottom [transform:rotateX(62deg)] opacity-60 [background-image:linear-gradient(var(--grid)_1px,transparent_1px),linear-gradient(90deg,var(--grid)_1px,transparent_1px)] [background-size:120px_120px] [mask-image:radial-gradient(ellipse_at_50%_0%,black_10%,transparent_70%)]"
              style={{ backgroundPositionX: floorX }}
            />
          </div>
          <div className="horizon absolute inset-x-0 bottom-[41%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent lg:bottom-[21%]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,var(--vignette)_100%)]" />
        </div>

        {/* Ghost word: one shared box, centred on the stage */}
        <div className="pointer-events-none absolute left-1/2 top-[46%] aspect-[1000/170] w-[88vw] -translate-x-1/2 -translate-y-1/2 sm:w-[72vw] lg:top-[50%] lg:w-[min(62vw,960px)]">
          {CATEGORIES.map((c, i) => (
            <GhostWord key={c.key} cat={c} index={i} pos={pos} reduce={reduce} />
          ))}
        </div>

        {/* Headline */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-24 text-center sm:pt-28">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.35em] text-white/60 sm:text-[11px]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-a1 shadow-[0_0_10px_var(--a1)]" />
            The open bay for custom builds
          </motion.p>
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.2 }}
            className="font-display mt-4 text-[13vw] leading-[1] tracking-[-0.03em] sm:text-7xl lg:whitespace-nowrap lg:text-[84px]"
          >
            <span className="font-extralight">Unleash </span>
            <span className="font-extrabold">the ride<span className="ride-dot">.</span></span>
          </motion.h1>
          <motion.ul
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            aria-label="Build it. Bid it. Ride it."
            className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-white/70 sm:mt-6 sm:gap-x-8 sm:text-[11px]"
          >
            {["Build it.", "Bid it.", "Ride it."].map((t, i) => (
              <motion.li
                key={t}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.55 + i * 0.12 }}
                className="flex items-center gap-3"
              >
                <span className="h-px w-5 bg-a1" />
                {t}
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {/* Stage */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[41%] top-[38%] [perspective:1400px] lg:bottom-[21%] lg:top-[36%]">
          {CATEGORIES.map((c, i) => (
            <Vehicle key={c.key} cat={c} index={i} pos={pos} vw={vw} reduce={reduce} active={active === i} settled={settled} />
          ))}
        </div>

        {/* Direction arrows: on every category, pointing to the one before and the one after */}
        <nav
          aria-label="Switch vehicle"
          className="pointer-events-none absolute bottom-[36%] left-1/2 z-10 grid w-[min(94vw,560px)] -translate-x-1/2 grid-cols-[1fr_auto_1fr] items-center gap-2 whitespace-nowrap font-mono text-[10px] tracking-[0.25em] text-white/60 sm:gap-4 sm:tracking-[0.3em] lg:bottom-[16%]"
        >
          <NavArrow dir={-1} to={CATEGORIES[active - 1]} reduce={reduce} onGo={() => goTo(active - 1)} />
          <span className="uppercase text-white/35">Scroll</span>
          <NavArrow dir={1} to={CATEGORIES[active + 1]} reduce={reduce} onGo={() => goTo(active + 1)} />
        </nav>

        {/* Left: category name and sub-filters (desktop) */}
        <div className="light-hide absolute left-6 top-[42%] z-10 hidden w-[230px] lg:block xl:left-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-a1">
                0{active + 1} / 0{N}
              </p>
              <p className="font-display mt-1 text-4xl font-bold">{cat.label}</p>
              <p className="mt-1 text-sm text-white/55">{cat.blurb}</p>
              <p className="mt-3 text-xs text-white/40">{cat.shops} verified shops</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.filters.map((f) => (
                  <Link
                    key={f}
                    href={`/jobs/new?vehicle=${cat.key}&type=${encodeURIComponent(f)}`}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/75 transition hover:border-a1/60 hover:text-white"
                  >
                    {f}
                  </Link>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: live quotes and a finished build for this category (desktop) */}
        <div className="absolute right-6 top-[34%] z-10 hidden flex-col gap-3 xl:right-10 lg:flex">
          <AnimatePresence mode="wait">
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: settled ? 1 : 0.0, x: settled ? 0 : 24 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex flex-col gap-3"
            >
              <QuoteCard cat={cat} />
              <FinishedCard cat={cat} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom bar: category tabs, pop-up CTA, role links */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-5 sm:px-6 sm:pb-7">
          {/* Mobile: category facts under the vehicle */}
          <div className="mb-3 text-center lg:hidden">
            <AnimatePresence mode="wait">
              <motion.div key={cat.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
                <p className="mb-2 flex items-baseline justify-center gap-2">
                  <span className="font-mono text-[10px] tracking-[0.3em] text-a1">0{active + 1}/0{N}</span>
                  <span className="font-display text-2xl font-bold">{cat.label}</span>
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {cat.filters.map((f) => (
                    <span key={f} className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/70">
                      {f}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-white/50">
                  <span className="text-cy">●</span> {cat.bids.length} shops quoting · best {money(Math.min(...cat.bids.map((b) => b.price)), cat.job.currency)}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div role="tablist" aria-label="Vehicle category" className="flex gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur">
              {CATEGORIES.map((c, i) => (
                <button
                  key={c.key}
                  type="button"
                  role="tab"
                  aria-selected={active === i}
                  onClick={() => goTo(i)}
                  className={`relative rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${active === i ? "text-bg" : "text-white/65 hover:text-white"}`}
                >
                  {active === i && (
                    <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  <span className="relative">{c.label}</span>
                </button>
              ))}
            </div>

            <div className="flex h-12 items-center">
              <AnimatePresence mode="wait">
                {settled && (
                  <motion.div
                    key={cat.key}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 6, transition: { duration: 0.15 } }}
                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  >
                    <Link
                      href={`/jobs/new?vehicle=${cat.key}`}
                      onClick={(e) => onPost(e, cat)}
                      className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-a1 to-a2 px-6 py-3 text-sm font-semibold text-[var(--on-accent)] shadow-[var(--cta-shadow)] sm:text-base"
                    >
                      <span className="relative z-10">Post my {cat.noun}, it&apos;s free</span>
                      <span className="relative z-10 transition group-hover:translate-x-1">→</span>
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <a href="#shops" className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-medium text-white/80 backdrop-blur transition hover:border-white/40 hover:text-white">
                I run a shop
              </a>
            </div>
          </div>

          {/* Progress */}
          <div className="light-hide mx-auto mt-4 hidden max-w-7xl gap-1.5 lg:flex">
            {CATEGORIES.map((c, i) => (
              <ProgressBar key={c.key} index={i} pos={pos} />
            ))}
          </div>
        </div>
      </div>
      <AnimatePresence>{launch && <LaunchOverlay key={launch.cat.key} cat={launch.cat} x={launch.x} y={launch.y} />}</AnimatePresence>
    </section>
  );
}

function ProgressBar({ index, pos }: { index: number; pos: MotionValue<number> }) {
  const scaleX = useTransform(pos, (t) => clamp(1 - Math.abs(t - index)));
  return (
    <span className="relative h-[2px] w-10 overflow-hidden rounded bg-white/10">
      <motion.span className="absolute inset-0 origin-left bg-a1" style={{ scaleX }} />
    </span>
  );
}
