"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { EASE, Reveal } from "@/features/home/motion";
import { ExplainerVideo } from "./ExplainerVideo";
import { EXPLAINERS, ROLES, type Role } from "./videos";

const HASH: Record<string, Role> = { "#watch-owner": "owner", "#watch-shop": "shop", "#watch-freelancer": "freelancer" };

/**
 * Homepage "I'm a…" picker: one 60-second video per role. Links to
 * #watch-owner, #watch-shop or #watch-freelancer open it on that role.
 */
export function RolePicker() {
  const reduce = useReducedMotion();
  const [role, setRole] = useState<Role>("owner");

  useEffect(() => {
    const sync = () => {
      const r = HASH[window.location.hash];
      if (r) setRole(r);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const v = EXPLAINERS[role];

  return (
    <section id="explainers" className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      {/* Anchors so hero links can jump straight to a role. */}
      <span id="watch-owner" className="absolute -top-24" aria-hidden />
      <span id="watch-shop" className="absolute -top-24" aria-hidden />
      <span id="watch-freelancer" className="absolute -top-24" aria-hidden />

      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-a2">KSTM Bay in 60 seconds</p>
          <h2 className="disp mt-4 text-5xl leading-[0.95] sm:text-6xl">
            Who are you? <span className="grad-text pr-[0.12em]">Watch your part.</span>
          </h2>

          <div role="tablist" aria-label="Choose your role" className="mt-8 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={role === r}
                aria-controls="explainer-panel"
                onClick={() => setRole(r)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  role === r ? "border-a1 bg-a1/15 text-white" : "border-white/15 bg-white/5 text-white/70 hover:border-white/40 hover:text-white"
                }`}
              >
                {EXPLAINERS[r].label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={role}
              id="explainer-panel"
              role="tabpanel"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">{v.pitch}</p>
              <Link
                href={v.cta.href}
                className="mt-7 inline-block rounded-xl bg-gradient-to-r from-a1 to-a2 px-6 py-3.5 font-semibold text-bg shadow-[0_12px_40px_-10px_rgba(255,80,40,.8)] transition hover:brightness-110"
              >
                {v.cta.label}
              </Link>
            </motion.div>
          </AnimatePresence>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mx-auto w-full max-w-[320px]">
            {/* key resets the player when the role changes */}
            <ExplainerVideo key={role} role={role} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
