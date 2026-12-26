"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function TechMarqueeGlide({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!rail.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(rail.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rail} className="space-y-4" data-logo-glide={entered}>
      {children}
    </div>
  );
}
