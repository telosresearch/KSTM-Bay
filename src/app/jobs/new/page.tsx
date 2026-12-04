"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Suspense, useEffect, useState } from "react";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { DemoBanner } from "@/features/marketplace/DemoBanner";
import { createJob, isDemoMode, makeTitle } from "@/features/marketplace/jobs-repo";
import {
  BIDDING_DAYS,
  MARKETS,
  MARKET_CODES,
  MAX_PHOTOS,
  formatMoney,
  modLabel,
  type MarketCode,
} from "@/features/marketplace/options";
import { shrinkPhoto } from "@/features/marketplace/photos";
import { JobDraft } from "@/features/marketplace/types";
import { HowItWorksCard, PostStage, RoadLegal } from "@/features/marketplace/PostStage";
import { VEHICLE_COPY, VEHICLE_KINDS, toVehicleKind, type VehicleKind } from "@/features/marketplace/vehicles";

type Form = {
  make: string;
  model: string;
  variant: string;
  year: string;
  photos: string[];
  modTypes: string[];
  description: string;
  country: MarketCode;
  city: string;
  budgetMin: string;
  budgetMax: string;
  biddingDays: number;
};

const STEPS = [
  { title: "Your vehicle", fields: ["make", "model", "variant", "year", "photos"] },
  { title: "The mods", fields: ["modTypes", "description"] },
  { title: "Where & budget", fields: ["country", "city", "budgetMin", "budgetMax"] },
  { title: "Review", fields: [] },
] as const;

const input =
  "w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-a2/70 focus:bg-black/40 focus:shadow-[0_0_0_3px_rgba(255,170,40,0.12)]";

/**
 * Preview: this is a preview site, so in demo mode Continue moves to the next step without
 * checking the fields, and every step tab can be opened. Publishing still checks everything.
 */
const PREVIEW = isDemoMode;

function toDraft(f: Form) {
  return {
    ...f,
    variant: f.variant.trim() || undefined,
    year: Number(f.year) || 0,
    budgetMin: Number(f.budgetMin) || 0,
    budgetMax: Number(f.budgetMax) || 0,
  };
}

export default function PostJobPage() {
  // useSearchParams needs a Suspense boundary so the page can still be prerendered.
  return (
    <Suspense>
      <PostJobForm />
    </Suspense>
  );
}

function PostJobForm() {
  const router = useRouter();
  const params = useSearchParams();
  const vehicle: VehicleKind = toVehicleKind(params.get("vehicle"));
  const type = params.get("type");
  const copy = VEHICLE_COPY[vehicle];
  const reduce = !!useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const, delay } };
  const steps = STEPS.map((s, i) => (i === 0 ? { ...s, title: copy.stepTitle } : s));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Form>({
    make: "",
    model: "",
    variant: "",
    year: "",
    photos: [],
    modTypes: [],
    description: "",
    country: "IN",
    city: "",
    budgetMin: "",
    budgetMax: "",
    biddingDays: 7,
  });

  // German browsers start on Germany; everyone else on India. The owner can switch.
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("de")) setF((p) => ({ ...p, country: "DE" }));
  }, []);
  const market = MARKETS[f.country];

  // Switching vehicle drops mods that the new vehicle doesn't offer.
  useEffect(() => {
    const ids: string[] = VEHICLE_COPY[vehicle].mods.map((m) => m.id);
    setF((p) => (p.modTypes.every((m) => ids.includes(m)) ? p : { ...p, modTypes: p.modTypes.filter((m) => ids.includes(m)) }));
  }, [vehicle]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  /** Errors for the given fields only (so step 1 doesn't complain about step 3). */
  function check(fields: readonly string[]) {
    const res = JobDraft.safeParse(toDraft(f));
    const errs: Record<string, string> = {};
    if (!res.success) {
      for (const issue of res.error.issues) {
        const k = String(issue.path[0]);
        if (fields.includes(k) && !errs[k]) errs[k] = k in copy.errors ? copy.errors[k as keyof typeof copy.errors] : issue.message;
      }
    }
    setErrors(errs);
    return errs;
  }

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - f.photos.length;
    const picked = Array.from(files).filter((x) => x.type.startsWith("image/")).slice(0, room);
    try {
      const urls = await Promise.all(picked.map((x) => shrinkPhoto(x)));
      set("photos", [...f.photos, ...urls]);
    } catch {
      setErrors((e) => ({ ...e, photos: "One of those photos couldn't be read. Try a JPG or PNG." }));
    }
  }

  async function publish() {
    const errs = check(STEPS.flatMap((s) => s.fields));
    const bad = STEPS.findIndex((s) => s.fields.some((k) => errs[k]));
    if (bad !== -1) {
      setStep(bad);
      return;
    }
    setBusy(true);
    const job = await createJob(JobDraft.parse(toDraft(f)));
    router.push(`/jobs/${job.id}?posted=1`);
  }

  const next = () => {
    if (PREVIEW) {
      setErrors({});
      setStep(step + 1);
      return;
    }
    if (Object.keys(check(STEPS[step].fields)).length === 0) setStep(step + 1);
  };
  const setCountry = (c: MarketCode) => {
    setF((p) => ({ ...p, country: c, city: (MARKETS[c].cities as readonly string[]).includes(p.city) ? p.city : "", budgetMin: "", budgetMax: "" }));
    setErrors((e) => ({ ...e, country: "", city: "", budgetMin: "", budgetMax: "" }));
  };
  const dash = (v: string) => v.trim() || "—";
  const draft = toDraft(f);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <SiteHeader />
      <DemoBanner />
      <main className="mx-auto mt-8 max-w-2xl">
        <PostStage kind={vehicle} country={f.country} />
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <motion.p key={`${vehicle}-eyebrow`} {...rise(0.1)} className="font-mono text-xs uppercase tracking-widest text-a2">
              {copy.eyebrow}
              {type && <span className="ml-2 rounded-full border border-line px-2 py-0.5 normal-case tracking-normal text-mut">{type}</span>}
            </motion.p>
            <motion.h1 key={`${vehicle}-title`} {...rise(0.18)} className="disp mt-2 text-4xl sm:text-5xl">
              {copy.heading[0]}
              <span className="grad-text">{copy.heading[1]}</span>
              {copy.heading[2]}
            </motion.h1>
          </div>
          <motion.nav {...rise(0.05)} aria-label="Vehicle" className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {VEHICLE_KINDS.map((k) => (
              <Link
                key={k}
                href={`/jobs/new?vehicle=${k}`}
                replace
                scroll={false}
                aria-current={k === vehicle ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm transition ${k === vehicle ? "bg-white font-semibold text-bg" : "text-mut hover:text-txt"}`}
              >
                {VEHICLE_COPY[k].tab}
              </Link>
            ))}
          </motion.nav>
        </div>

        <motion.div {...rise(0.25)} className="form-shell mt-7">
        <ol className="grid grid-cols-4 gap-2 px-5 pt-5 sm:px-7 sm:pt-6" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                disabled={!PREVIEW && i > step}
                onClick={() => setStep(i)}
                className="group flex w-full flex-col gap-2 text-left disabled:cursor-default"
                aria-current={i === step ? "step" : undefined}
              >
                <span className={`h-1 rounded-full transition ${i <= step ? "bg-gradient-to-r from-a1 to-a2" : "bg-white/10 group-enabled:group-hover:bg-white/20"}`} />
                <span className={`text-xs sm:text-sm ${i === step ? "font-semibold" : "text-mut"}`}>
                  <span className="font-mono">0{i + 1}</span> {s.title}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <section className="flex flex-col gap-6 p-5 sm:p-7">
          {step === 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Field label="Make" error={errors.make}>
                  <input className={input} value={f.make} onChange={(e) => set("make", e.target.value)} placeholder={copy.placeholders.make} />
                </Field>
                <Field label="Model" error={errors.model}>
                  <input className={input} value={f.model} onChange={(e) => set("model", e.target.value)} placeholder={copy.placeholders.model} />
                </Field>
                <Field label="Variant" optional error={errors.variant}>
                  <input className={input} value={f.variant} onChange={(e) => set("variant", e.target.value)} placeholder={copy.placeholders.variant} />
                </Field>
                <Field label="Year" error={errors.year}>
                  <input className={input} inputMode="numeric" value={f.year} onChange={(e) => set("year", e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder={copy.placeholders.year} />
                </Field>
              </div>
              <Field label={`Photos (${f.photos.length}/${MAX_PHOTOS})`} hint={copy.photoHint} error={errors.photos}>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {f.photos.map((src, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`${copy.stepTitle.replace("Your ", "")} photo ${i + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => set("photos", f.photos.filter((_, j) => j !== i))}
                        className="absolute right-1 top-1 rounded-md bg-bg/80 px-1.5 text-xs"
                        aria-label={`Remove photo ${i + 1}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {f.photos.length < MAX_PHOTOS && (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-black/20 text-mut transition hover:border-a2 hover:text-a2">
                      <span className="text-2xl">+</span>
                      <span className="text-xs">Add photos</span>
                      <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                    </label>
                  )}
                </div>
              </Field>
            </>
          )}

          {step === 1 && (
            <>
              <Field label={copy.modsLabel} hint="Pick everything you're open to." error={errors.modTypes}>
                <div className="grid gap-2 sm:grid-cols-3">
                  {copy.mods.map((m) => {
                    const on = f.modTypes.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("modTypes", on ? f.modTypes.filter((x) => x !== m.id) : [...f.modTypes, m.id])}
                        className={`rounded-xl border p-3 text-left transition ${on ? "border-a1 bg-a1/10" : "border-white/10 bg-black/20 hover:border-white/25"}`}
                      >
                        <span className="block font-semibold">{on ? "✓ " : ""}{modLabel(m.id)}</span>
                        <span className="block text-xs text-mut">{m.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label={copy.descLabel} hint={copy.descHint} error={errors.description}>
                <textarea
                  className={`${input} min-h-32`}
                  value={f.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder={copy.descPlaceholder}
                />
                <span className="text-right text-xs text-mut">{f.description.trim().length}/1500</span>
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
                <Field label="Country" error={errors.country}>
                  <div role="radiogroup" aria-label="Country" className="flex gap-1 rounded-xl border border-white/10 bg-black/30 p-1">
                    {MARKET_CODES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={f.country === c}
                        onClick={() => setCountry(c)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${f.country === c ? "bg-white/10 font-semibold text-txt" : "text-mut hover:text-txt"}`}
                      >
                        <span className="font-mono text-[11px] tracking-widest text-a2">{c}</span>
                        {MARKETS[c].label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="City" hint="Shops near you see your job first." error={errors.city}>
                  <select className={input} value={f.city} onChange={(e) => set("city", e.target.value)}>
                    <option value="">Choose a city in {market.label}</option>
                    {market.cities.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Budget" hint="Pick a range or type your own." error={errors.budgetMin || errors.budgetMax}>
                <div className="flex flex-wrap gap-2">
                  {market.presets.map((b) => {
                    const on = f.budgetMin === String(b.min) && f.budgetMax === String(b.max);
                    return (
                      <button
                        key={b.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => { set("budgetMin", String(b.min)); set("budgetMax", String(b.max)); }}
                        className={`rounded-full border px-3 py-1.5 text-sm transition ${on ? "border-a1 bg-a1/10" : "border-white/10 bg-black/20 hover:border-white/25"}`}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 focus-within:border-a2/70">
                    <span className="text-mut">Min {market.currency === "EUR" ? "€" : "₹"}</span>
                    <input className="w-full bg-transparent py-2.5 outline-none" inputMode="numeric" value={f.budgetMin} onChange={(e) => set("budgetMin", e.target.value.replace(/\D/g, ""))} placeholder={market.placeholder.min} />
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 focus-within:border-a2/70">
                    <span className="text-mut">Max {market.currency === "EUR" ? "€" : "₹"}</span>
                    <input className="w-full bg-transparent py-2.5 outline-none" inputMode="numeric" value={f.budgetMax} onChange={(e) => set("budgetMax", e.target.value.replace(/\D/g, ""))} placeholder={market.placeholder.max} />
                  </label>
                </div>
              </Field>
              <Field label="Keep bidding open for">
                <div className="flex flex-wrap gap-2">
                  {BIDDING_DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={f.biddingDays === d}
                      onClick={() => set("biddingDays", d)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition ${f.biddingDays === d ? "border-a1 bg-a1/10" : "border-white/10 bg-black/20 hover:border-white/25"}`}
                    >
                      {d} days
                    </button>
                  ))}
                </div>
              </Field>
            </>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-5">
              {f.photos.length > 0 && (
                <div className="flex gap-2 overflow-x-auto">
                  {f.photos.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={src} alt="" className="h-24 w-32 flex-none rounded-lg object-cover" />
                  ))}
                </div>
              )}
              <h2 className="text-xl font-bold">
                {f.make || f.model ? makeTitle({ ...draft, modTypes: f.modTypes }) : <span className="text-mut">Your {copy.noun} · title appears here</span>}
              </h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <Row k={copy.tab} v={[f.make, f.model, f.variant].filter((x) => x.trim()).join(" ") + (f.year ? ` (${f.year})` : "") || "—"} />
                <Row k="Where" v={`${dash(f.city)}, ${market.label}`} />
                <Row k="Budget" v={draft.budgetMax ? `${formatMoney(draft.budgetMin, market.currency)} – ${formatMoney(draft.budgetMax, market.currency)}` : "—"} />
                <Row k="Bidding open" v={`${f.biddingDays} days`} />
                <Row k="Mods" v={f.modTypes.map(modLabel).join(", ") || "—"} />
              </dl>
              <p className="whitespace-pre-line rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-mut">{dash(f.description)}</p>
              <p className="flex items-start gap-2 text-sm text-mut">
                <span className="mt-1.5 inline-block h-2 w-2 flex-none rounded-full bg-cy" />
                Verified shops in {f.city || market.label} reply with renders and itemised quotes. You pay nothing until you pick one.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className={`rounded-lg border border-line px-4 py-2 font-medium hover:bg-panel ${step === 0 ? "invisible" : ""}`}
            >
              ← Back
            </button>
            {PREVIEW && step < STEPS.length - 1 && (
              <span className="hidden text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 sm:block">Preview · Continue skips checks</span>
            )}
            {step < STEPS.length - 1 ? (
              <button type="button" onClick={next} className="rounded-lg bg-gradient-to-r from-a1 to-a2 px-5 py-2.5 font-semibold text-bg">
                Continue →
              </button>
            ) : (
              <button type="button" disabled={busy} onClick={publish} className="rounded-lg bg-gradient-to-r from-a1 to-a2 px-5 py-2.5 font-semibold text-bg disabled:opacity-60">
                {busy ? "Publishing…" : "Publish job"}
              </button>
            )}
          </div>
        </section>
        </motion.div>

        {/* Below 1400px the right rail is hidden, so its cards sit under the form */}
        <div className="mt-6 grid items-start gap-4 sm:grid-cols-[1fr_auto] min-[1400px]:hidden">
          <RoadLegal kind={vehicle} country={f.country} />
          <HowItWorksCard className="sm:w-[240px]" />
        </div>
      </main>
    </div>
  );
}

function Field({ label, hint, error, optional, children }: { label: string; hint?: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="font-semibold">
        {label}
        {optional && <span className="ml-1.5 text-xs font-normal text-mut">optional</span>}
      </span>
      {hint && <span className="-mt-1 text-sm text-mut">{hint}</span>}
      {children}
      {error && <span role="alert" className="text-sm text-a1">{error}</span>}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="font-mono text-xs uppercase tracking-widest text-mut">{k}</dt>
      <dd className="mt-0.5 font-medium">{v}</dd>
    </div>
  );
}
