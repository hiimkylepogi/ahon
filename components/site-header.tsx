import Link from "next/link";
import { getDict, localePath, type Lang } from "@/lib/i18n";
import { LangSwitch } from "./lang-switch";

export function Logo({ lang, light }: { lang: Lang; light?: boolean }) {
  return (
    <Link
      href={localePath(lang, "/")}
      className={`flex items-center gap-2 text-sm font-semibold tracking-wide ${light ? "text-white" : "text-ink"}`}
    >
      <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 fill-current">
        <path d="M1 17 L8 6 L11 10 L13.5 7 L19 17 Z" />
      </svg>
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
        <Link href={localePath(lang, "/about")} className={`hidden sm:inline ${link}`}>
          {t.nav.about}
        </Link>
        <LangSwitch className={light ? "text-white" : "text-ink"} />
        <Link href={localePath(lang, "/plan")} className={`rounded-full px-4 py-2 font-medium ${cta}`}>
          {t.nav.plan}
        </Link>
      </nav>
    </header>
  );
}
