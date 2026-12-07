import Link from "next/link";
import { getDict, localePath, type Lang } from "@/lib/i18n";
import { LangSwitch } from "./lang-switch";

/** The Ahon mark ("Pataas"): layered ridges that read as an up arrow (ahon = go up), with a sunrise.
 *  Ridges follow the text color; the sun is always ember. Same drawing as app/icon.svg and public/brand/. */
export function AhonMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      <path d="M4 25 L16 11 L28 25" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M10 26.5 L16 19.5 L22 26.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity=".5"
      />
      <circle cx="24.5" cy="7" r="2.6" className="fill-ember" />
    </svg>
  );
}

export function Logo({ lang, light }: { lang: Lang; light?: boolean }) {
  return (
    <Link
      href={localePath(lang, "/")}
      className={`flex items-center gap-2 text-[15px] font-bold tracking-[0.12em] ${light ? "text-white" : "text-ink"}`}
    >
      <AhonMark className="h-6 w-6" />
      AHON
    </Link>
  );
}

/** Top bar. `light` is for use over a dark photo (the home hero). */
export function SiteHeader({ lang, light, className = "" }: { lang: Lang; light?: boolean; className?: string }) {
  const t = getDict(lang);
  const link = light ? "text-white/85 hover:text-white" : "text-moss hover:text-ink";
  const cta = light ? "bg-white/15 text-white backdrop-blur hover:bg-white/25" : "bg-ink text-white hover:bg-pine";
  return (
    <header className={`flex items-center justify-between ${className}`}>
      <Logo lang={lang} light={light} />
      <nav className="flex items-center gap-4 text-sm sm:gap-6">
        <Link href={localePath(lang, "/explore")} className={`hidden sm:inline ${link}`}>
          {t.nav.explore}
        </Link>
        <LangSwitch className={light ? "text-white" : "text-ink"} />
        <Link href={localePath(lang, "/plan")} className={`rounded-full px-4 py-2 font-medium ${cta}`}>
          {t.nav.plan}
        </Link>
      </nav>
    </header>
  );
}
