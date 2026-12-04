"use client";

import Link from "next/link";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { MarketTag } from "@/components/ui/MarketTag";

const NAV = [
  { href: "#builds", label: "Build of the month" },
  { href: "#shops", label: "For shops" },
  { href: "#contact", label: "Contact" },
];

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
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="KSTM Bay home"><Logo size={36} /></Link>
          <MarketTag className="hidden lg:inline-flex" />
        </div>
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium text-white/70 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="group relative transition hover:text-white">
              {n.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-a1 transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 text-sm">
          <MarketTag compact className="lg:hidden" />
          <Link href="/login" className="rounded-lg px-3 py-2 font-medium text-white/80 transition hover:bg-white/10 hover:text-white sm:px-4">Log in</Link>
        </div>
      </div>
    </header>
  );
}
