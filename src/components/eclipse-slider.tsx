"use client";

import styles from "@/components/eclipse-slider.module.css";
import { useBrightness } from "@/lib/brightness-context";
import { Moon, Sun } from "lucide-react";
import { useId, useRef, useState, type CSSProperties } from "react";

const levels = ["-3", "-2", "-1", "0", "+1", "+2", "+3"] as const;
const phases = {
  "-3": "crescent",
  "-2": "half",
  "-1": "full",
  "0": "eclipse",
  "+1": "sunrise",
  "+2": "morning",
  "+3": "sun",
  auto: "auto",
} as const;

export function EclipseSlider({ inMenu = false }: { inMenu?: boolean }) {
  const { brightness, setBrightness } = useBrightness();
  const pressedPointer = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const endDrag = () => {
    pressedPointer.current = null;
    setDragging(false);
  };
  const id = useId();
  const automatic = brightness === "auto";
  const level = automatic ? 0 : Number(brightness);
  // Scale time by distance, including jumps from the homepage presets.
  const [travel, setTravel] = useState({ target: level, distance: 0 });
  if (level !== travel.target) {
    setTravel({ target: level, distance: Math.abs(level - travel.target) });
  }
  const autoHint = inMenu ? "Tap Auto" : "Double-click the center";
  const valueText = automatic
    ? "Automatic brightness"
    : level === 0
      ? "Brightness neutral"
      : `Brightness ${level > 0 ? "increase" : "decrease"} ${Math.abs(level)}`;

  return (
    <div
      className={styles.slider}
      style={
        {
          "--level": level,
          "--travel-time": `${170 + travel.distance * 210}ms`,
        } as CSSProperties
      }
      data-sweep={travel.distance === 6}
      data-menu={inMenu}
      data-auto={automatic}
      data-dragging={dragging}
    >
      <label className="sr-only" htmlFor={id}>
        Brightness control slider
      </label>
      <span id={`${id}-hint`} className="sr-only">
        {inMenu ? (
          autoHint
        ) : (
          <>
            <span className="@5xl/shell:hidden">Choose Auto in the menu</span>
            <span className="hidden @5xl/shell:inline">{autoHint}</span>
          </>
        )}{" "}
        or press A for automatic brightness. Use arrows to return to manual
        brightness.
      </span>
      <input
        className={styles.range}
        id={id}
        type="range"
        min={-3}
        max={3}
        step={1}
        value={level}
        data-testid="brightness-track"
        aria-valuetext={valueText}
        aria-describedby={`${id}-hint`}
        aria-keyshortcuts="A"
        title={`${valueText} · ${autoHint} or press A for Auto`}
        onChange={(event) =>
          setBrightness(levels[event.currentTarget.valueAsNumber + 3])
        }
        onClick={(event) => {
          // Auto and neutral share a position, so this click emits no change.
          if (automatic && event.currentTarget.valueAsNumber === 0)
            setBrightness("0");
        }}
        onDoubleClick={(event) => {
          if (event.currentTarget.valueAsNumber === 0) setBrightness("auto");
        }}
        onKeyDown={(event) => {
          if (event.metaKey || event.ctrlKey || event.altKey) return;
          if (event.key.toLowerCase() === "a") {
            event.preventDefault();
            setBrightness("auto");
          } else if (automatic && event.key.startsWith("Arrow")) {
            event.preventDefault();
            setBrightness("0");
          }
        }}
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0)
            pressedPointer.current = event.pointerId;
        }}
        onPointerMove={(event) => {
          if (pressedPointer.current === event.pointerId && event.buttons === 1)
            setDragging(true);
        }}
        onPointerUp={(event) => {
          if (pressedPointer.current !== event.pointerId) return;
          // Some touch browsers finish a thumb tap without a click or change.
          if (
            event.pointerType === "touch" &&
            automatic &&
            !dragging &&
            event.currentTarget.valueAsNumber === 0
          ) {
            setBrightness("0");
          }
          endDrag();
        }}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      />

      {/* Keep the entire scene decorative. The range owns all input and focus. */}
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.dawn} />
        <div className={styles.day} />
        <div className={styles.silk} />
        <div className={styles.stops}>
          <Moon
            data-testid="brightness-track-icon-moon"
            className={styles.moon}
          />
          {levels.slice(1, -1).map((mode) => (
            <span key={mode} />
          ))}
          <Sun data-testid="brightness-track-icon-sun" className={styles.sun} />
        </div>
        <div className={styles.travel}>
          <div
            className={styles.lens}
            data-testid="brightness-knob"
            data-phase={phases[brightness]}
          >
            <div className={styles.orb}>
              <div className={styles.lunar} />
              <div className={styles.corona} data-testid="eclipse-ring" />
              <div className={styles.solar}>
                <Sun className={styles.rays} />
                <div className={styles.horizon} />
              </div>
            </div>
            {automatic && <span className={styles.auto}>A</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
