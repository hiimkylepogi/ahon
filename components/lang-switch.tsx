"use client";

import { LANG_COOKIE, type Lang } from "@/lib/i18n";
import { useI18n } from "./i18n-provider";

/** FIL / EN toggle. Keeps you on the same page (and filters), and remembers the choice in a cookie. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const target: Lang = lang === "en" ? "fil" : "en";

  const go = () => {
    document.cookie = `${LANG_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
    const { pathname, search, hash } = window.location;
    const bare = pathname === "/en" ? "/" : pathname.replace(/^\/en(?=\/)/, "");
    const next = target === "en" ? (bare === "/" ? "/en" : `/en${bare}`) : bare;
    window.location.assign(next + search + hash);
  };

  return (
    <button
      type="button"
      onClick={go}
      aria-label={t.nav.switchLabel}
      lang={target === "en" ? "en" : "fil"}
      className={`rounded-full px-3 py-2 text-xs font-semibold tracking-wide ring-1 ring-current/25 transition hover:ring-current/60 ${className}`}
    >
      {t.nav.switchTo}
    </button>
  );
}
