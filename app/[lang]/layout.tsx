import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { notFound } from "next/navigation";
import { I18nProvider } from "@/components/i18n-provider";
import { getDict, isLang, LOCALES } from "@/lib/i18n";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

// Prebuild every page in both languages (see proxy.ts for how URLs map to these).
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.meta.homeTitle, description: t.meta.homeDescription };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  return (
    // suppressHydrationWarning: the script below adds a class to <html> before React hydrates.
    <html lang={lang} className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Turn on scroll-reveal before first paint (no flash), unless the user prefers reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("reveal-ready")`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
