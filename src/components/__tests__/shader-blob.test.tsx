import { AnimatedBlobContainer } from "@/components/animated-blob-container";
import { attachEclipse } from "@/lib/twin-eclipse";
import { fragmentShader } from "@/lib/twin-eclipse-shader";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("data-brightness");
});

describe("Twin Eclipse markup", () => {
  it("reserves the Core and its poster on the server without probing WebGL", () => {
    const html = renderToString(
      <AnimatedBlobContainer placement="core" onClick={vi.fn()} />
    );
    expect(html).toContain("size-[72px]");
    expect(html).toContain("eclipse-still");
    expect(html).toContain("Open Ozzy AI Assistant");
    expect(html).not.toContain("data-live=");
    expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
  });

  it.each(["home", "launcher", "title", "thinking", "reply"] as const)(
    "keeps %s decorative and outside the tab order",
    (placement) => {
      const { container } = render(
        <AnimatedBlobContainer placement={placement} />
      );
      expect(container.firstElementChild).toHaveAttribute(
        "aria-hidden",
        "true"
      );
      expect(container.querySelector("button, [tabindex]")).toBeNull();
      expect(container.querySelector("canvas")).toBeInTheDocument();
      expect(container.querySelector(".eclipse-still")).toBeInTheDocument();
    }
  );

  it.each(["{Enter}", " ", "click"])(
    "opens Ozzy once via %s without WebGL",
    async (input) => {
      const user = userEvent.setup();
      const open = vi.fn();
      render(<AnimatedBlobContainer placement="core" onClick={open} />);
      const button = screen.getByRole("button", {
        name: "Open Ozzy AI Assistant",
      });
      expect(button.tagName).toBe("BUTTON");
      await user.tab();
      expect(button).toHaveFocus();
      if (input === "click") await user.click(button);
      else await user.keyboard(input);
      expect(open).toHaveBeenCalledTimes(1);
    }
  );
});

function studio(reduced = false) {
  const readToken = vi.fn(() => "0.1 0.2 0.3");
  vi.spyOn(window, "getComputedStyle").mockReturnValue(
    Object.assign(document.createElement("div").style, {
      getPropertyValue: readToken,
    })
  );
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    ARRAY_BUFFER: 3,
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    deleteProgram: vi.fn(),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    useProgram: vi.fn(),
    getUniformLocation: vi.fn((_, name: string) => name),
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    uniform3fv: vi.fn(),
    uniform1i: vi.fn(),
    viewport: vi.fn(),
    drawArrays: vi.fn(),
    getExtension: vi.fn(),
  };
  const drawImage = vi.fn();
  const getContext = vi.fn((type: string) =>
    type === "webgl" ? gl : { drawImage }
  );
  HTMLCanvasElement.prototype.getContext =
    getContext as unknown as typeof HTMLCanvasElement.prototype.getContext;

  const motion = Object.assign(new EventTarget(), { matches: reduced });
  vi.stubGlobal("matchMedia", () => motion);
  let intersect: IntersectionObserverCallback;
  let resize: ResizeObserverCallback;
  class Observer {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
  vi.stubGlobal(
    "IntersectionObserver",
    class extends Observer {
      constructor(callback: IntersectionObserverCallback) {
        super();
        intersect = callback;
      }
    }
  );
  vi.stubGlobal(
    "ResizeObserver",
    class extends Observer {
      constructor(callback: ResizeObserverCallback) {
        super();
        resize = callback;
      }
    }
  );
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    frames.set(++id, frame);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (key: number) => frames.delete(key));

  function tick(now: number) {
    const callbacks = Array.from(frames.values());
    frames.clear();
    callbacks.forEach((frame) => frame(now));
  }

  function mount(width: number, core = false) {
    const target = document.createElement("canvas");
    const detach = attachEclipse(target, core);
    const show = (isIntersecting: boolean) =>
      intersect(
        [{ target, isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver
      );
    const setWidth = (width: number) =>
      resize(
        [{ target, contentRect: { width } } as ResizeObserverEntry],
        {} as ResizeObserver
      );
    setWidth(width);
    show(true);
    return { target, show, setWidth, detach };
  }
  return { gl, drawImage, getContext, readToken, motion, frames, tick, mount };
}

describe("shared Twin Eclipse renderer", () => {
  it("binds the CSS palette once per program, outside the animation loop", () => {
    const { gl, mount, tick, readToken } = studio();
    const mark = mount(64);
    const reads = readToken.mock.calls.length;
    tick(0);
    tick(500);
    mark.detach();
    expect(readToken).toHaveBeenCalledWith("--eclipse-ice");
    expect(gl.uniform3fv).toHaveBeenCalledWith("ice", [0.1, 0.2, 0.3]);
    expect(readToken).toHaveBeenCalledTimes(reads);
    expect(gl.uniform3fv).toHaveBeenCalledTimes(reads);
  });

  it("keeps the poster when a palette token is missing", () => {
    const { gl, mount, frames, readToken } = studio();
    readToken.mockReturnValueOnce("");
    const mark = mount(72, true);
    const scheduled = frames.size;
    mark.detach();
    expect(scheduled).toBe(0);
    expect(gl.drawArrays).not.toHaveBeenCalled();
    expect(mark.target).not.toHaveAttribute("data-live");
  });

  it("uses the hybrid shader on centered Y-up vertices", () => {
    const { gl, mount, tick } = studio();
    const core = mount(72, true);
    tick(100);
    expect(gl.shaderSource).toHaveBeenCalledWith(
      expect.anything(),
      fragmentShader
    );
    expect(gl.uniform1i).toHaveBeenCalledWith("style", 2);
    expect(gl.bufferData.mock.calls[0][1]).toEqual(
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    );
    expect(gl.uniform2f).toHaveBeenCalledWith("mouse", 0, 0);
    expect(gl.uniform1f).toHaveBeenCalledWith("diam", 72);
    expect(gl.uniform1f).toHaveBeenCalledWith("texels", 144);
    expect(core.target.width).toBe(144);
    core.detach();
  });

  it("draws a long thread once per visible diameter, with a single clock", () => {
    const { gl, mount, tick, frames, drawImage, getContext } = studio();
    const title = mount(20);
    const replies = Array.from({ length: 80 }, () => mount(16));
    replies.slice(4).forEach((reply) => reply.show(false));
    expect(frames.size).toBe(1);
    tick(0);
    expect(gl.drawArrays).toHaveBeenCalledTimes(2);
    expect(drawImage).toHaveBeenCalledTimes(5);
    expect(
      getContext.mock.calls.filter(([type]) => type === "webgl")
    ).toHaveLength(1);
    expect(replies[4].target).not.toHaveAttribute("data-live");
    expect(replies[0].target).toHaveAttribute("data-live");
    title.detach();
    replies.forEach((reply) => reply.detach());
    expect(frames.size).toBe(0);
    expect(gl.deleteProgram).toHaveBeenCalledTimes(1);
    expect(gl.deleteBuffer).toHaveBeenCalledTimes(1);
  });

  it("uses elapsed seconds across mounts, resize and the loop boundary", () => {
    const { gl, mount, tick } = studio();
    const home = mount(64);
    tick(100);
    const core = mount(72, true);
    home.setWidth(48);
    for (const time of [2, 6, 10, 12, 12.5]) {
      tick(100 + time * 1000);
      expect(gl.uniform1f).toHaveBeenCalledWith("time", time % 12);
    }
    expect(home.target.width).toBe(96);
    home.detach();
    core.detach();
  });

  it("suspends all frames offscreen and resumes without a wall-clock jump", () => {
    const { gl, mount, tick, frames } = studio();
    const mark = mount(16);
    tick(0);
    tick(1000);
    mark.show(false);
    expect(frames.size).toBe(0);
    mark.show(true);
    gl.uniform1f.mockClear();
    tick(8900);
    expect(gl.uniform1f).toHaveBeenCalledWith("time", 1);
    mark.detach();
  });

  it("preserves the last painted phase while all marks have zero width", () => {
    const { gl, mount, tick, frames } = studio();
    const home = mount(64);
    tick(0);
    tick(500);
    home.setWidth(0);
    tick(600);
    expect(frames.size).toBe(0);
    home.setWidth(64);
    gl.uniform1f.mockClear();
    tick(9000);
    home.detach();
    expect(gl.uniform1f).toHaveBeenCalledWith("time", 0.5);
  });

  it("ignores stale cleanup after a new session has started", () => {
    const { gl, mount } = studio();
    const old = mount(64);
    old.detach();
    const home = mount(64);
    old.detach();
    const core = mount(72, true);
    home.detach();
    core.detach();
    expect(gl.createProgram).toHaveBeenCalledTimes(2);
    expect(gl.deleteProgram).toHaveBeenCalledTimes(2);
  });

  it("paints a static frame again only when needed under reduced motion", async () => {
    const { gl, motion, frames, mount, tick } = studio(true);
    const core = mount(72, true);
    tick(0);
    expect(gl.uniform1f).toHaveBeenCalledWith("time", 0.22);
    expect(frames.size).toBe(0);
    document.documentElement.dataset.brightness = "+3";
    await Promise.resolve();
    tick(200);
    expect(gl.uniform1f).toHaveBeenCalledWith("day", 1);
    expect(gl.drawArrays).toHaveBeenCalledTimes(2);
    expect(frames.size).toBe(0);
    motion.matches = false;
    motion.dispatchEvent(new Event("change"));
    tick(500);
    expect(frames.size).toBe(1);
    core.detach();
  });

  it.each(["-3", "-2", "-1", "0", "+1", "+2", "+3"])(
    "maps resolved brightness %s to the study's daylight range",
    (mode) => {
      document.documentElement.dataset.brightness = mode;
      const { gl, mount, tick } = studio();
      const logo = mount(64);
      tick(0);
      expect(gl.uniform1f).toHaveBeenCalledWith("day", (Number(mode) + 3) / 6);
      logo.detach();
    }
  );

  it("eases brightness without resetting the phase", async () => {
    document.documentElement.dataset.brightness = "-3";
    const { gl, mount, tick } = studio();
    const logo = mount(64);
    tick(0);
    document.documentElement.dataset.brightness = "+3";
    await Promise.resolve();
    tick(100);
    expect(gl.uniform1f).toHaveBeenCalledWith("day", 1 - Math.exp(-0.325));
    expect(gl.uniform1f).toHaveBeenCalledWith("time", 0.1);
    logo.detach();
  });

  it("eases the mouse toward the upper right only on the Core and returns to rest", () => {
    const { gl, mount, tick } = studio();
    const core = mount(72, true);
    const logo = mount(64);
    core.target.getBoundingClientRect = () => new DOMRect(20, 20, 72, 72);
    tick(0);
    core.target.dispatchEvent(
      new PointerEvent("pointermove", {
        clientX: 74,
        clientY: 38,
        pointerType: "mouse",
      })
    );
    tick(100);
    const offset = 0.5 * (1 - Math.exp(-0.65));
    expect(gl.uniform2f).toHaveBeenCalledWith("mouse", offset, offset);
    expect(gl.uniform1f).toHaveBeenCalledWith(
      "energy",
      0.18 * Math.hypot(offset, offset)
    );
    expect(gl.uniform2f).toHaveBeenLastCalledWith("mouse", 0, 0);
    gl.uniform2f.mockClear();
    core.target.dispatchEvent(new PointerEvent("pointerleave"));
    tick(1000);
    expect(gl.uniform2f.mock.calls[0][1]).toBeCloseTo(0, 2);
    core.detach();
    logo.detach();
  });

  it("cancels pending work in a hidden tab and resumes at the previous phase", () => {
    const { gl, mount, tick, frames } = studio();
    const mark = mount(16);
    tick(0);
    tick(500);
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(frames.size).toBe(0);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    gl.uniform1f.mockClear();
    tick(30000);
    expect(gl.uniform1f).toHaveBeenCalledWith("time", 0.5);
    mark.detach();
  });

  it("rebuilds the painter after context loss and restores each visible canvas", () => {
    const { mount, tick, frames, drawImage, gl } = studio();
    const home = mount(64);
    const reply = mount(16);
    tick(0);
    const atlas = drawImage.mock.calls[0][0] as HTMLCanvasElement;
    const loss = new Event("webglcontextlost", { cancelable: true });
    atlas.dispatchEvent(loss);
    expect(loss.defaultPrevented).toBe(true);
    expect(home.target).not.toHaveAttribute("data-live");
    expect(reply.target).not.toHaveAttribute("data-live");
    expect(frames.size).toBe(0);
    atlas.dispatchEvent(new Event("webglcontextrestored"));
    tick(1000);
    expect(gl.createProgram).toHaveBeenCalledTimes(2);
    expect(home.target).toHaveAttribute("data-live");
    expect(reply.target).toHaveAttribute("data-live");
    home.detach();
    reply.detach();
  });

  it("leaves a poster and schedules no animation if program creation fails", () => {
    const { gl, mount, frames } = studio();
    gl.createProgram.mockReturnValueOnce(null);
    const core = mount(72, true);
    expect(frames.size).toBe(0);
    expect(core.target).not.toHaveAttribute("data-live");
    expect(gl.deleteShader).toHaveBeenCalledTimes(2);
    core.detach();
  });

  it("never schedules another frame for a detached mark", () => {
    const { mount, tick, frames } = studio();
    const mark = mount(16);
    tick(0);
    mark.detach();
    mark.show(true);
    mark.setWidth(20);
    expect(frames.size).toBe(0);
  });
});
