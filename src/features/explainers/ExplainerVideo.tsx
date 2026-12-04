"use client";

/* eslint-disable @next/next/no-img-element -- posters come from Wikimedia's CDN at fixed widths. */
import { useState } from "react";
import { EXPLAINERS, type Role } from "./videos";

/** Decorative poster photo that fades in once loaded and stays hidden if it fails. */
function Poster({ src, className }: { src: string; className: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      ref={(el) => {
        if (el?.complete && el.naturalWidth) setLoaded(true);
      }}
      className={`${className} transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
    />
  );
}

/**
 * A vertical 9:16 explainer video spot. Shows a poster until tapped, then loads
 * the YouTube player (so the page stays fast). With no video ID yet, it shows a
 * "coming soon" poster listing what the video will cover.
 */
export function ExplainerVideo({ role, className = "", compact = false }: { role: Role; className?: string; compact?: boolean }) {
  const v = EXPLAINERS[role];
  const [playing, setPlaying] = useState(false);
  const ready = Boolean(v.youtubeId);

  return (
    <div
      className={`relative aspect-[9/16] w-full overflow-hidden rounded-3xl border border-white/10 bg-panel shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)] ${className}`}
    >
      {ready && playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
          title={`KSTM Bay explainer: ${v.title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <>
          <Poster src={v.poster.small} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/20" />
          <span className="absolute left-4 top-4 rounded-md bg-black/60 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-white/80 backdrop-blur">
            {ready ? "60 sec" : "Video coming soon"}
          </span>

          {ready ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play: ${v.title}`}
              className="group absolute inset-0 grid place-items-center"
            >
              <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-r from-a1 to-a2 text-2xl text-bg shadow-[0_12px_40px_-8px_rgba(255,80,40,.9)] transition group-hover:scale-110">
                ▶
              </span>
            </button>
          ) : (
            <div className="absolute inset-x-0 top-1/3 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/25 bg-white/10 text-2xl text-white/70 backdrop-blur">
                ▶
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
            <p className={`disp leading-tight ${compact ? "text-lg" : "text-2xl"}`}>{v.title}</p>
            {!ready && !compact && (
              <ul className="mt-3 flex flex-col gap-1.5 text-sm text-white/70">
                {v.covers.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-a2" />
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** A small "watch in 60 seconds" row that opens the video inline. For forms and sign-up pages. */
export function ExplainerStrip({ role }: { role: Role }) {
  const v = EXPLAINERS[role];
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-line bg-panel/50 p-3">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className="relative h-16 w-10 flex-none overflow-hidden rounded-lg">
          <Poster src={v.poster.small} className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-xs">▶</span>
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold">New here? How it works in 60 seconds</span>
          <span className="block text-xs text-mut">{v.youtubeId ? v.title : `${v.title} · video coming soon`}</span>
        </span>
        <span className="text-sm text-a2">{open ? "Hide" : "Watch"}</span>
      </button>
      {open && <ExplainerVideo role={role} className="mx-auto mt-3 max-w-[280px]" />}
    </div>
  );
}
