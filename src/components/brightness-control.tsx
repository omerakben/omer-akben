"use client";

import { EclipseSlider } from "@/components/eclipse-slider";
import { useBrightness } from "@/lib/brightness-context";
import { Check } from "lucide-react";

export function BrightnessControl() {
  const { brightness, setBrightness } = useBrightness();
  const automatic = brightness === "auto";

  return (
    <div className="shrink-0 space-y-1">
      <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
        <span className="text-text-2">Luminosity</span>
        <button
          type="button"
          aria-pressed={automatic}
          onClick={() => setBrightness(automatic ? "0" : "auto")}
          className="group flex min-h-11 min-w-11 cursor-pointer items-center justify-center"
        >
          <span className="flex items-center gap-1.5 border border-border-line bg-surf-1 px-2 py-1 uppercase text-text-1 group-aria-pressed:border-synth-volt group-aria-pressed:bg-synth-volt group-aria-pressed:text-synth-volt-fg">
            {automatic && <Check aria-hidden="true" className="size-3" />}
            Auto
          </span>
        </button>
      </div>
      <EclipseSlider inMenu />
    </div>
  );
}
