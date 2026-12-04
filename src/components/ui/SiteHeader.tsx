import Link from "next/link";
import { Logo } from "./Logo";
import { MarketTag } from "./MarketTag";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-line py-5">
      <div className="flex items-center gap-4">
        <Link href="/"><Logo size={40} /></Link>
        <MarketTag className="hidden md:inline-flex" />
      </div>
      <nav className="flex items-center gap-3 text-sm">
        <MarketTag compact className="md:hidden" />
        <Link href="/login" className="rounded-lg border border-line px-4 py-2 font-medium hover:bg-panel">Log in</Link>
      </nav>
    </header>
  );
}
