"use client";

import { useEffect, useRef } from "react";

export function ShaderBlob({ interactive }: { interactive: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !window.IntersectionObserver || !window.ResizeObserver)
      return;

    let disposed = false;
    let detach: (() => void) | undefined;
    void import("@/lib/twin-eclipse")
      .then(({ attachEclipse }) => {
        if (!disposed) detach = attachEclipse(element, interactive);
      })
      .catch(() => {
        // The poster and the enclosing control work without the shader chunk.
      });

    return () => {
      disposed = true;
      detach?.();
    };
  }, [interactive]);

  return (
    <canvas
      ref={canvas}
      width={1}
      height={1}
      className="absolute inset-0 size-full opacity-0 data-live:opacity-100"
    />
  );
}
