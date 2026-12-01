"use client";

import Link from "next/link";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";

/** Transparent header that turns into a frosted bar once the page scrolls. */
export function HomeHeader() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 24));
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? "border-b border-white/10 bg-bg/75 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" aria-label="KSTM Bay home"><Logo size={36} /></Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-white/70 md:flex">
          <a href="#how" className="transition hover:text-white">How it works</a>
          <a href="#builds" className="transition hover:text-white">Builds</a>
          <a href="#designers" className="transition hover:text-white">3D creators</a>
          <a href="#shops" className="transition hover:text-white">For shops</a>
          <Link href="/jobs" className="transition hover:text-white">Open jobs</Link>
        </nav>
        <div className="flex items-center gap-2 text-sm">
          <Link href="/login" className="hidden rounded-lg px-4 py-2 font-medium text-white/80 transition hover:bg-white/10 hover:text-white sm:inline-block">Log in</Link>
          <Link href="/jobs/new" className="rounded-lg bg-gradient-to-r from-a1 to-a2 px-4 py-2 font-semibold text-bg shadow-[0_8px_30px_-8px_rgba(255,80,40,.7)] transition hover:brightness-110">
            Post your vehicle
          </Link>
        </div>
      </div>
    </header>
  );
}
