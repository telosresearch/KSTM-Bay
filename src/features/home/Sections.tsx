"use client";

import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CITIES, MARKET_CODES, MARKETS, MOD_TYPES } from "@/features/marketplace/options";
import { CountUp, EASE, Img, Reveal } from "./motion";
import { Stage, Unveil } from "./Stage";
import { CATEGORIES } from "./categories";
import { Wheels } from "./Wheels";
import { PHOTOS } from "./photos";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-xs uppercase tracking-[0.25em] text-a2">{children}</p>;
}

/* ───────────────────────── Marquee ───────────────────────── */

const MODS = ["Satin wraps", "Forged rims", "2\" lift kits", "PPF", "Projector headlamps", "Ceramic coating", "Coilovers", "Ambient lighting", "Roof racks", "Body kits", "Exhaust", "Bucket seats"];
const BRANDS = ["Avero Films", "Kaveri Forge", "Ridgeline", "TrailCore", "Lumora", "IronPeak", "Dyno Sound", "Basecamp", "AirRaid"];

function Row({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className={`flex shrink-0 items-center gap-8 pr-8 ${reverse ? "animate-marquee-rev" : "animate-marquee"}`}>
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap">
            {t}
            <span className="h-1.5 w-1.5 rotate-45 bg-a1" />
          </span>
        ))}
      </div>
      <div aria-hidden className={`flex shrink-0 items-center gap-8 pr-8 ${reverse ? "animate-marquee-rev" : "animate-marquee"}`}>
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap">
            {t}
            <span className="h-1.5 w-1.5 rotate-45 bg-a1" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <div className="relative -rotate-1 border-y border-white/10 bg-panel/80 py-5">
      <div className="disp flex flex-col gap-3 text-2xl text-white/90 sm:text-3xl">
        <Row items={MODS} />
        <div className="font-mono text-sm not-italic tracking-widest text-white/40 uppercase">
          <Row items={BRANDS} reverse />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Stats ───────────────────────── */

export function Stats() {
  const stats: { value: number; label: string; suffix?: string }[] = [
    { value: MARKET_CODES.length, label: "countries live: India and Germany" },
    { value: CITIES.length, label: "cities you can post from" },
    { value: MOD_TYPES.length, label: "mod categories, from wraps to full builds" },
    { value: 0, label: "fee to post a job and collect quotes" },
    { value: 100, suffix: "%", label: "of payments held in KSTM Pay escrow" },
  ];
  return (
    <Stage label="KSTM Bay in numbers" floor={false} className="py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 px-0 lg:grid-cols-5">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="bg-[var(--stage2)] p-6 sm:p-8">
            <p className="disp text-5xl sm:text-6xl">
              <span className="grad-text">
                <CountUp to={s.value} suffix={s.suffix} />
              </span>
            </p>
            <p className="mt-3 max-w-[16rem] text-sm text-white/60">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </Stage>
  );
}

/* ───────────────────────── Featured build with hotspots ───────────────────────── */

const HOTSPOTS = [
  { x: 36, y: 14, label: "Roof lamp bar, 4 pods", brand: "Lumora", price: 34000 },
  { x: 25, y: 32, label: "Raised air intake", brand: "AirRaid", price: 16500 },
  { x: 66, y: 40, label: "Auxiliary spot lamps", brand: "Lumora", price: 22500 },
  { x: 72, y: 58, label: "Steel bumper + skid plate", brand: "IronPeak", price: 100000 },
  { x: 39, y: 82, label: "A/T tyres 285/70 R17", brand: "Ridgeline", price: 114000 },
  { x: 19, y: 75, label: "Rock sliders", brand: "IronPeak", price: 21000 },
];

export function FeaturedBuild() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20%" });
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);
  const total = HOTSPOTS.reduce((a, h) => a + h.price, 0);

  return (
    <Stage label="Featured build" className="py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <Eyebrow>Featured build · Kochi</Eyebrow>
          <h2 className="disp mt-4 text-5xl leading-[0.95] sm:text-6xl">
            Every mod, <span className="grad-text">labelled.</span>
          </h2>
          <p className="mt-4 text-lg text-white/65">
            Finished builds show exactly what went in: part, brand, price and whether it is road-legal. Like it? Copy the
            spec and get quotes for your own.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[var(--card)] px-5 py-4 backdrop-blur">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/50">Parts shown</p>
          <p className="disp text-4xl">{inView ? <CountUp to={total} prefix="₹" /> : "₹0"}</p>
        </div>
      </Reveal>

      <Unveil className="mt-10">
      <div ref={ref} className="on-photo relative aspect-[16/9] overflow-hidden rounded-3xl border border-white/10">
        <motion.div style={{ y }} className="absolute -inset-y-[8%] inset-x-0">
          <Img photo={PHOTOS.offroad} sizes="(min-width:1280px) 1280px, 100vw" className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-bg/20" />
        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest backdrop-blur">
          Sample build · Project Sandstorm
        </span>

        {HOTSPOTS.map((h, i) => (
          <motion.button
            key={h.label}
            type="button"
            aria-label={`${h.label}, ${h.brand}, ${inr(h.price)}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => setHover(hover === i ? null : i)}
            initial={{ scale: 0, opacity: 0 }}
            animate={inView ? { scale: 1, opacity: 1 } : {}}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.3 + i * 0.18 }}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-a2/60" />
            <span className="relative grid h-6 w-6 place-items-center rounded-full border-2 border-a2 sm:h-8 sm:w-8 bg-bg/80 text-xs font-bold text-a2 backdrop-blur">
              {i + 1}
            </span>
            <AnimatePresence>
              {(hover === i || (hover === null && inView && i === 0)) && (
                <motion.span
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.25 }}
                  className={`absolute w-44 sm:w-52 ${h.y > 50 ? "bottom-10" : "top-10"} rounded-xl border border-white/10 bg-[var(--card-solid)] p-3 text-left shadow-2xl backdrop-blur ${h.x > 60 ? "right-0" : "left-0"}`}
                >
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-a2">{h.brand}</span>
                  <span className="mt-1 block text-sm font-semibold">{h.label}</span>
                  <span className="mt-1 block text-sm tabular-nums text-white/60">{inr(h.price)}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>
      </Unveil>
    </div>
    </Stage>
  );
}

/* ───────────────────────── Build of the Month ───────────────────────── */

const BOTM = [
  { city: "Kochi", country: "IN", name: "Project Sandstorm", car: "Overland 4x4 · satin khaki", shop: "Torque Theory Customs", likes: 2140, photo: PHOTOS.offroad },
  { city: "Stuttgart", country: "DE", name: "Silver Line", car: "Rear-engine coupe · OEM+ stance", shop: "Neckar Autohaus", likes: 1876, photo: PHOTOS.porsche },
  { city: "Berlin", country: "DE", name: "Lime Spark", car: "Hot hatch · gloss lime + LED lights", shop: "Spree Wrap Lab", likes: 1652, photo: PHOTOS.mini },
  { city: "Coimbatore", country: "IN", name: "Ghat Runner", car: "Adventure bike · touring kit", shop: "Kovai Moto Garage", likes: 1489, photo: PHOTOS.bike },
] as const;

export function BuildOfTheMonth() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % BOTM.length), 6000);
    return () => clearTimeout(t);
  }, [i, paused, reduce]);
  const b = BOTM[i];

  return (
    <Stage id="builds" word="BUILDS" label="Build of the month" className="pb-24 pt-28">
    <div className="mx-auto max-w-7xl px-4 sm:px-6" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>Build of the month · November</Eyebrow>
          <h2 className="disp mt-4 text-5xl leading-[0.95] sm:text-6xl">
            Two countries. <span className="grad-text">One crown per city.</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist">
          {BOTM.map((t, n) => (
            <button
              key={t.city}
              role="tab"
              aria-selected={n === i}
              onClick={() => setI(n)}
              className={`relative overflow-hidden rounded-full border px-4 py-2 text-sm font-semibold transition ${
                n === i ? "border-a2/60 text-white" : "border-white/15 text-white/60 hover:text-white"
              }`}
            >
              {n === i && <motion.span layoutId="botm-pill" className="absolute inset-0 -z-10 bg-a2/15" transition={{ duration: 0.5, ease: EASE }} />}
              <span className="mr-1.5 font-mono text-[10px] tracking-widest text-white/40">{t.country}</span>
              {t.city}
              {n === i && !paused && !reduce && (
                <motion.span
                  key={`bar-${i}`}
                  className="absolute bottom-0 left-0 h-[2px] bg-a2"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 6, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </div>
      </Reveal>

      <Unveil className="mt-10">
      <div className="on-photo group relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 sm:aspect-[16/8]">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={b.city}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <Img photo={b.photo} sizes="(min-width:1280px) 1280px, 100vw" className="h-full w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest backdrop-blur">
          Sample builds
        </span>

        <AnimatePresence mode="wait">
          <motion.div
            key={b.city}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
            className="absolute inset-x-5 bottom-5 flex flex-col gap-4 sm:inset-x-8 sm:bottom-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-a2">
                <span className="text-base">♛</span> {b.city}, {MARKETS[b.country].label} · Build of the month
              </p>
              <h3 className="disp mt-2 text-4xl sm:text-6xl">{b.name}</h3>
              <p className="mt-1 text-white/70">{b.car} · by {b.shop}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm backdrop-blur">
                ♥ <span className="tabular-nums">{b.likes.toLocaleString(b.country === "DE" ? "de-DE" : "en-IN")}</span> votes
              </span>
              <Link href="/jobs/new" className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-bg transition hover:bg-a2">
                Build like this →
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      </Unveil>
    </div>
    </Stage>
  );
}


/* ───────────────────────── Shops ───────────────────────── */

const PERKS = [
  { n: "01", t: "Qualified leads", d: "Every job comes with photos, budget and the exact render the owner picked." },
  { n: "02", t: "Escrow, not chasing", d: "Owners pay into KSTM Pay upfront. You get paid when they approve the build." },
  { n: "03", t: "Your work, showcased", d: "Finished builds credit your shop on every labelled mod." },
  { n: "04", t: "Win Build of the month", d: "The top build in each city is featured to the whole city." },
];

export function Shops() {
  return (
    <Stage id="shops" word="SHOPS" label="For shops" className="pb-28 pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Unveil>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[var(--shops-bg)] p-6 sm:p-12 lg:p-16">
            {/* rim light along the bottom edge, like the hero's floor line */}
            <div aria-hidden className="pointer-events-none absolute inset-x-[8%] bottom-0 h-px bg-gradient-to-r from-transparent via-a1/70 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-[70%] -translate-x-1/2 rounded-[50%] bg-a1/10 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,var(--spot),transparent_55%)]" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
              <Reveal>
                <Eyebrow>For detailing &amp; mod shops</Eyebrow>
                <h2 className="disp mt-4 text-5xl leading-[0.95] sm:text-6xl">Stop chasing DMs. Start winning bids.</h2>
                <p className="mt-5 max-w-lg text-lg text-white/65">
                  List your shop free, bid on jobs in your city, in India or Germany, and turn every finished build into a
                  portfolio piece that sells the next one.
                </p>
                <Link href="/login" className="mt-8 inline-block rounded-xl bg-gradient-to-r from-a1 to-a2 px-6 py-3.5 font-semibold text-bg transition hover:brightness-110">
                  List your shop →
                </Link>
              </Reveal>
              <div className="grid gap-3 sm:grid-cols-2">
                {PERKS.map((p, i) => (
                  <Reveal key={p.t} delay={i * 0.08}>
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="group h-full rounded-2xl border border-white/10 bg-black/40 p-5 transition-colors hover:border-white/25"
                    >
                      <p className="font-mono text-[10px] tracking-[0.3em] text-a1">{p.n}</p>
                      <p className="mt-2 font-bold">{p.t}</p>
                      <p className="mt-2 text-sm leading-relaxed text-white/60">{p.d}</p>
                      <span className="mt-4 block h-px w-8 bg-white/15 transition-all duration-500 group-hover:w-full group-hover:bg-a1/50" />
                    </motion.div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Unveil>
      </div>
    </Stage>
  );
}

/* ───────────────────────── Contact ───────────────────────── */

const ROLES_CONTACT = ["I own a vehicle", "I run a shop", "Press or partnership"] as const;

export function Contact() {
  const [sent, setSent] = useState(false);
  const [country, setCountry] = useState<(typeof MARKET_CODES)[number]>("IN");
  const field =
    "w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-a2/70";
  return (
    <Stage id="contact" word="CONTACT" label="Contact" className="pb-28 pt-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:items-start">
        <Reveal>
          <Eyebrow>Contact</Eyebrow>
          <h2 className="disp mt-4 text-5xl leading-[0.95] sm:text-6xl">
            Talk to <span className="grad-text">the bay.</span>
          </h2>
          <p className="mt-5 max-w-md text-lg text-white/65">
            Questions about a build, listing your shop or working with us. A real person from the team in your country replies.
          </p>
          <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
            {MARKET_CODES.map((c) => {
              const m = MARKETS[c];
              return (
                <div key={c} className="rounded-2xl border border-white/10 bg-[var(--card)] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-a1">{c}</p>
                  <p className="mt-1 font-bold">{m.label}</p>
                  <p className="mt-1 text-xs text-white/50">
                    {m.cities.length} cities · prices in {m.currency} · {m.dial}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="form-shell p-5 sm:p-7">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-10 text-center">
                  <p className="disp text-3xl">Message ready.</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-white/60">
                    This is a preview, so nothing was sent. When the site goes live, this form reaches the {MARKETS[country].label} team.
                  </p>
                  <button type="button" onClick={() => setSent(false)} className="mt-6 rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/5">
                    Write another
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <label className="flex flex-col gap-2 text-sm font-semibold">
                    Name
                    <input required className={field} placeholder="Your name" autoComplete="name" />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold">
                    Email
                    <input required type="email" className={field} placeholder="you@example.com" autoComplete="email" />
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold">
                    Country
                    <select className={field} value={country} onChange={(e) => setCountry(e.target.value as typeof country)}>
                      {MARKET_CODES.map((c) => (
                        <option key={c} value={c}>
                          {MARKETS[c].label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-2 text-sm font-semibold">
                    Phone <span className="-mt-1 text-xs font-normal text-white/40">optional</span>
                    <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 focus-within:border-a2/70">
                      <span className="font-mono text-xs text-white/50">{MARKETS[country].dial}</span>
                      <input type="tel" className="w-full bg-transparent py-2.5 text-sm font-normal outline-none placeholder:text-white/25" placeholder={country === "DE" ? "151 2345678" : "98765 43210"} autoComplete="tel-national" />
                    </span>
                  </label>
                  <fieldset className="flex flex-wrap gap-2 sm:col-span-2">
                    <legend className="mb-2 text-sm font-semibold">About</legend>
                    {ROLES_CONTACT.map((r, i) => (
                      <label key={r} className="cursor-pointer">
                        <input type="radio" name="about" defaultChecked={i === 0} className="peer sr-only" />
                        <span className="block rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-white/70 transition peer-checked:border-a1 peer-checked:bg-a1/10 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-a2/50">
                          {r}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
                    Message
                    <textarea required className={`${field} min-h-28`} placeholder="Tell us what you're building." />
                  </label>
                  <div className="flex items-center justify-between gap-3 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Preview · not sent yet</span>
                    <button type="submit" className="rounded-xl bg-gradient-to-r from-a1 to-a2 px-6 py-3 font-semibold text-bg transition hover:brightness-110">
                      Send message →
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Stage>
  );
}

/* ───────────────────────── Final CTA ───────────────────────── */

/** "Elevate the machine." The silver car rolls in as you scroll, its wheels turning with the distance. */
export function FinalCta() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const car = CATEGORIES[0];
  const box = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  // Rolls in from the right by 60% of its own width and parks when the section is centred.
  const x = useTransform(scrollYProgress, (p) => (reduce ? 0 : (1 - Math.min(Math.max(p, 0), 1)) * 0.6 * boxW));
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const g = car.img.ground;

  return (
    <Stage label="Post your vehicle" className="pb-24 pt-28 sm:pt-36">
      <div ref={ref} className="mx-auto max-w-5xl px-4 text-center">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-white/55">Build it. Bid it. Ride it.</p>
          <h2 className="font-display mt-4 text-5xl leading-[1] tracking-[-0.03em] sm:text-7xl">
            <span className="font-extralight">Elevate </span>
            <span className="font-extrabold">the machine.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/65">
            Post your car, bike or truck for free. Shops render it and quote it, and you pick the one you love.
          </p>
        </Reveal>

        <div aria-hidden className="relative mx-auto mt-12 w-[min(92vw,760px)]">
          <motion.div style={{ x, opacity }} className="relative will-change-transform">
            <div className="absolute inset-x-[6%] -bottom-[2%] h-[10%] rounded-[50%] bg-[var(--contact)] blur-xl" />
            <div ref={box} className="relative" style={{ aspectRatio: `${car.img.w} / ${car.img.h}`, transform: `translateY(${((1 - g) * 100).toFixed(2)}%)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={car.img.src} alt="" className={`absolute inset-0 h-full w-full select-none ${car.img.light ? "dark-only" : ""}`} draggable={false} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {car.img.light && <img src={car.img.light} alt="" className="light-only absolute inset-0 h-full w-full select-none" draggable={false} loading="lazy" />}
              <Wheels cat={car} roll={x} boxW={boxW} />
            </div>
          </motion.div>
          <div className="mx-auto mt-1 h-px w-full bg-gradient-to-r from-transparent via-a1/60 to-transparent" />
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/jobs/new" className="rounded-xl bg-gradient-to-r from-a1 to-a2 px-7 py-4 font-semibold text-[var(--on-accent)] shadow-[var(--cta-shadow)] transition hover:brightness-110">
            Post my ride →
          </Link>
          <a href="#contact" className="rounded-xl border border-white/20 bg-white/5 px-7 py-4 font-semibold backdrop-blur transition hover:bg-white/10">
            Talk to us
          </a>
        </div>
      </div>
    </Stage>
  );
}
