"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LANG, getDict, localePath, type Lang } from "@/lib/i18n";

// Gives client components the current language. Only the language string crosses from the
// server; each side reads the dictionary itself (it holds functions, which can't be serialized).
const LangContext = createContext<Lang>(DEFAULT_LANG);

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useI18n() {
  const lang = useContext(LangContext);
  return { lang, t: getDict(lang), href: (path: string) => localePath(lang, path) };
}
