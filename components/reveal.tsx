"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// Fades its children in (up out of a soft blur, or a slight zoom) when scrolled into view.
// Hidden state only applies once <html> has the `reveal-ready` class (set in app/layout.tsx),
// so content stays visible without JS or with reduced motion.
export function Reveal({
  as = "div",
  variant = "up",
  delay = 0,
  className,
  children,
}: {
  as?: "div" | "li" | "figure";
  variant?: "up" | "zoom";
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as "div";
  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      data-reveal={variant}
      data-shown={shown || undefined}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
      className={className}
    >
      {children}
    </Tag>
  );
}
