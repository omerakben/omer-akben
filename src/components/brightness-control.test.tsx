import { BrightnessControl } from "@/components/brightness-control";
import { EclipseSlider } from "@/components/eclipse-slider";
import { BrightnessProvider } from "@/lib/brightness-context";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const name = "Brightness control slider";

function renderMenu() {
  render(<BrightnessControl />, { wrapper: BrightnessProvider });
  return screen.getByRole<HTMLInputElement>("slider", { name });
}

describe("Brightness controls", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.removeItem("brightness-mode");
    document.documentElement.removeAttribute("data-brightness");
  });

  it("labels the native range and explains its Auto shortcut", () => {
    const slider = renderMenu();
    expect(slider).toHaveAttribute("type", "range");
    expect(slider).toHaveAttribute("min", "-3");
    expect(slider).toHaveAttribute("max", "3");
    expect(slider).toHaveAttribute("step", "1");
    expect(slider).toHaveAttribute("aria-valuetext", "Brightness neutral");
    expect(slider).toHaveAccessibleDescription(
      /press A for automatic brightness/i
    );
  });

  it("applies and saves each manual phase as the range moves", () => {
    const slider = renderMenu();
    for (const [mode, phase] of [
      ["-3", "crescent"],
      ["-2", "half"],
      ["-1", "full"],
      ["0", "eclipse"],
      ["+1", "sunrise"],
      ["+2", "morning"],
      ["+3", "sun"],
    ]) {
      fireEvent.change(slider, { target: { value: Number(mode) } });
      expect(slider.valueAsNumber).toBe(Number(mode));
      expect(screen.getByTestId("brightness-knob")).toHaveAttribute(
        "data-phase",
        phase
      );
      expect(document.documentElement).toHaveAttribute("data-brightness", mode);
      expect(localStorage.getItem("brightness-mode")).toBe(mode);
    }
  });

  it("toggles the mobile Auto button between automatic and neutral", () => {
    const slider = renderMenu();
    const auto = screen.getByRole("button", { name: "Auto", pressed: false });
    fireEvent.click(auto);
    expect(auto).toHaveAttribute("aria-pressed", "true");
    expect(slider).toHaveAttribute("aria-valuetext", "Automatic brightness");
    expect(screen.getByTestId("brightness-knob")).toHaveAttribute(
      "data-phase",
      "auto"
    );
    expect(localStorage.getItem("brightness-mode")).toBe("auto");
    fireEvent.click(auto);
    expect(auto).toHaveAttribute("aria-pressed", "false");
    expect(slider).toHaveAttribute("aria-valuetext", "Brightness neutral");
    expect(localStorage.getItem("brightness-mode")).toBe("0");
  });

  it("respects modified keys and uses the first arrow to exit Auto", () => {
    const slider = renderMenu();
    fireEvent.keyDown(slider, { key: "a", ctrlKey: true });
    expect(slider).toHaveAttribute("aria-valuetext", "Brightness neutral");
    fireEvent.keyDown(slider, { key: "a" });
    expect(slider).toHaveAttribute("aria-valuetext", "Automatic brightness");
    expect(fireEvent.keyDown(slider, { key: "ArrowRight" })).toBe(false);
    expect(slider).toHaveAttribute("aria-valuetext", "Brightness neutral");
    expect(fireEvent.keyDown(slider, { key: "ArrowRight" })).toBe(true);
  });

  it("synchronizes desktop and mobile without sharing label or hint IDs", () => {
    render(
      <BrightnessProvider>
        <EclipseSlider />
        <BrightnessControl />
      </BrightnessProvider>
    );
    const [desktop, mobile] = screen.getAllByRole("slider", { name });
    expect(desktop.id).not.toBe(mobile.id);
    expect(desktop.getAttribute("aria-describedby")).not.toBe(
      mobile.getAttribute("aria-describedby")
    );
    fireEvent.change(desktop, { target: { value: "2" } });
    expect(mobile).toHaveAttribute("aria-valuetext", "Brightness increase 2");
    fireEvent.click(screen.getByRole("button", { name: "Auto" }));
    expect(desktop).toHaveAttribute("aria-valuetext", "Automatic brightness");
  });
});
