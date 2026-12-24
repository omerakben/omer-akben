"use client";

import { AnimatedBlobContainer } from "@/components/animated-blob-container";
import { useBrightness, type BrightnessMode } from "@/lib/brightness-context";
import { useChatSidebar } from "@/lib/chat-sidebar-context";
import { useEffect, useState } from "react";

const BRIGHTNESS_STOPS: readonly { mode: BrightnessMode; label: string }[] = [
  { mode: "-3", label: "-3" },
  { mode: "-2", label: "-2" },
  { mode: "-1", label: "-1" },
  { mode: "0", label: "0" },
  { mode: "+1", label: "+1" },
  { mode: "+2", label: "+2" },
  { mode: "+3", label: "+3" },
  { mode: "auto", label: "AUTO" },
] as const;

export function StudioControls() {
  const { openSidebar } = useChatSidebar();
  const { brightness, setBrightness } = useBrightness();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const activeBrightness: BrightnessMode = isMounted ? brightness : "0";

  return (
    <div className="mb-5 grid gap-6 border border-border-line bg-surf-1 p-4 @min-[40rem]/shell:p-6 @5xl/shell:grid-cols-2">
      <div className="space-y-3">
        <div className="flex items-center justify-between font-mono text-xs font-bold">
          <span className="text-text-1">8-STOP LUMINOSITY FADER</span>
          <span className="bg-synth-volt px-2 py-0.5 uppercase text-synth-volt-fg">
            {activeBrightness}
          </span>
        </div>

        <div
          className="grid auto-rows-[2.75rem] grid-cols-4 gap-1.5"
          role="group"
          aria-label="8-stop luminosity presets"
        >
          {BRIGHTNESS_STOPS.map((stop) => {
            const isActive = activeBrightness === stop.mode;
            return (
              <button
                key={stop.mode}
                type="button"
                aria-pressed={isActive}
                onClick={() => setBrightness(stop.mode)}
                className={
                  isActive
                    ? "cursor-pointer border-2 border-border-line bg-synth-volt py-2 font-mono text-xs font-bold text-synth-volt-fg transition-colors"
                    : "cursor-pointer border-2 border-border-line bg-surf-0 py-2 font-mono text-xs font-bold text-text-1 transition-colors hover:border-brand-primary"
                }
              >
                {stop.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ozzy AI Neural Core Bay (Desktop) */}
      <div className="hidden @5xl/shell:block relative hero-fade-in-right">
        <div className="flex items-center justify-between gap-3 border-2 border-border-line bg-surf-0 p-3">
          <div className="space-y-1 font-mono text-xs">
            <div className="font-bold text-synth-red">
              ● OZZY_AI {"//"} NEURAL CORE
            </div>
            <div className="text-text-2">
              Click orb or press ⌘K to chat
            </div>
          </div>
          <div className="shrink-0" title="Talk to my AI twin, Ozzy">
            <AnimatedBlobContainer
              placement="core"
              onClick={openSidebar}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
