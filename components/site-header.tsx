import Link from "next/link";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 text-sm font-semibold tracking-wide ${light ? "text-white" : "text-ink"}`}>
      <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 fill-current">
        <path d="M1 17 L8 6 L11 10 L13.5 7 L19 17 Z" />
      </svg>
      AHON
    </Link>
  );
}

/** Top bar. `light` is for use over a dark photo (the home hero). */
export function SiteHeader({ light, className = "" }: { light?: boolean; className?: string }) {
  const link = light ? "text-white/85 hover:text-white" : "text-moss hover:text-ink";
  const cta = light
    ? "bg-white/15 text-white backdrop-blur hover:bg-white/25"
    : "bg-ink text-white hover:bg-pine";
  return (
    <header className={`flex items-center justify-between ${className}`}>
      <Logo light={light} />
      <nav className="flex items-center gap-6 text-sm">
        <Link href="/explore" className={`hidden sm:inline ${link}`}>Explore</Link>
        <Link href="/about" className={`hidden sm:inline ${link}`}>Bakit Ahon</Link>
        <Link href="/plan" className={`rounded-full px-4 py-2 font-medium ${cta}`}>
          Mag-plan
        </Link>
      </nav>
    </header>
  );
}
