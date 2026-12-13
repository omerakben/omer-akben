import { eclipsePalette, fragmentShader } from "@/lib/twin-eclipse-shader";
import { createBuffer, createShaderProgram } from "@/lib/webgl-utils";

const vertexShader = `
  attribute vec2 pos;
  varying vec2 uv;
  void main() {
    uv = pos;
    gl_Position = vec4(pos, 0., 1.);
  }
`;

function createPainter(gl: WebGLRenderingContext) {
  // The palette is fixed across themes. Only the daylight uniform changes.
  const styles = getComputedStyle(document.documentElement);
  const colors = Object.entries(eclipsePalette).map(([name, token]) => ({
    name,
    rgb: styles.getPropertyValue(token).trim().split(/\s+/).map(Number),
  }));
  if (
    colors.some(
      ({ rgb }) => rgb.length !== 3 || !rgb.every((v) => v >= 0 && v <= 1)
    )
  ) {
    return null;
  }

  const program = createShaderProgram(gl, vertexShader, fragmentShader);
  if (!program) return null;
  const quad = createBuffer(
    gl,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.ARRAY_BUFFER
  );
  if (!quad) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const pos = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  for (const { name, rgb } of colors) gl.uniform3fv(uniform(name), rgb);
  const time = uniform("time");
  const day = uniform("day");
  const diam = uniform("diam");
  const texels = uniform("texels");
  const mouse = uniform("mouse");
  const energy = uniform("energy");
  gl.uniform1i(uniform("style"), 2);

  return {
    begin(seconds: number, light: number) {
      gl.uniform1f(time, seconds);
      gl.uniform1f(day, light);
    },
    draw(left: number, diameter: number, pixels: number, x: number, y: number) {
      gl.viewport(left, 0, pixels, pixels);
      gl.uniform1f(diam, diameter);
      gl.uniform1f(texels, pixels);
      gl.uniform2f(mouse, x, y);
      gl.uniform1f(energy, 0.18 * Math.hypot(x, y));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    },
  };
}

function resolvedLight() {
  // BrightnessProvider resolves Auto (including OS and hour changes) here.
  const level = Number(document.documentElement.dataset.brightness);
  return Number.isFinite(level)
    ? Math.min(1, Math.max(0, (level + 3) / 6))
    : 0.5;
}

interface Mark {
  canvas: HTMLCanvasElement;
  interactive: boolean;
  diameter: number;
  context?: CanvasRenderingContext2D;
}

function createSession() {
  const atlas = document.createElement("canvas");
  const gl = atlas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: false,
  });
  let painter = gl && createPainter(gl);
  const marks = new Map<Element, Mark>();
  const visible = new Set<Mark>();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pending = 0;
  let last: number | undefined;
  let seconds = 0;
  let day = resolvedLight();
  let targetDay = day;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function move(event: PointerEvent) {
    if (motion.matches || event.pointerType !== "mouse") return;
    const rect = (
      event.currentTarget as HTMLCanvasElement
    ).getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    targetY = 1 - ((event.clientY - rect.top) / rect.height) * 2;
  }

  function rest() {
    targetX = targetY = 0;
  }

  function stop() {
    cancelAnimationFrame(pending);
    pending = 0;
    last = undefined;
  }

  function wake() {
    if (!painter || document.hidden || !visible.size) {
      stop();
    } else if (!pending) {
      pending = requestAnimationFrame(frame);
    }
  }

  function frame(now: number) {
    pending = 0;
    if (!painter || document.hidden || !visible.size) return;
    // Match the study's cadence. Integrate elapsed time, never frame count.
    const elapsed = last === undefined ? 0 : (now - last) / 1000;
    if (!motion.matches && last !== undefined && elapsed < 1 / 31) {
      wake();
      return;
    }
    // One strip of 2× tiles. The Core is the only interactive mark, so its
    // pointer must never affect another tile, even at an identical diameter.
    const tiles = new Map<number, number>();
    let width = 0;
    let height = 0;
    for (const { diameter, interactive } of visible) {
      const key = interactive ? -diameter : diameter;
      if (!diameter || tiles.has(key)) continue;
      tiles.set(key, width);
      width += diameter * 2;
      height = Math.max(height, diameter * 2);
    }
    // Resume from the last painted phase when layout is ready.
    if (!width) return stop();

    last = now;
    if (motion.matches) {
      rest();
      x = y = 0;
      day = targetDay;
    } else {
      seconds = (seconds + elapsed) % 12;
      const step = 1 - Math.exp(-elapsed * 6.5);
      x += (targetX - x) * step;
      y += (targetY - y) * step;
      day += (targetDay - day) * (1 - Math.exp(-elapsed * 3.25));
      if (Math.abs(day - targetDay) < 0.001) day = targetDay;
    }

    if (atlas.width !== width) atlas.width = width;
    if (atlas.height !== height) atlas.height = height;
    painter.begin(motion.matches ? 0.22 : seconds, day);
    for (const [key, left] of tiles) {
      const d = Math.abs(key);
      painter.draw(left, d, d * 2, key < 0 ? x : 0, key < 0 ? y : 0);
    }
    for (const { canvas, context, diameter, interactive } of visible) {
      const left = tiles.get(interactive ? -diameter : diameter);
      if (left === undefined || !context) continue;
      const n = diameter * 2;
      if (canvas.width !== n) canvas.width = canvas.height = n;
      context.globalCompositeOperation = "copy";
      context.drawImage(atlas, left, height - n, n, n, 0, 0, n, n);
      if (!canvas.hasAttribute("data-live"))
        canvas.setAttribute("data-live", "");
    }
    if (!motion.matches) wake();
  }

  const intersections = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const mark = marks.get(entry.target);
      if (!mark) continue;
      if (entry.isIntersecting) {
        mark.context ??= mark.canvas.getContext("2d") ?? undefined;
        if (mark.context) visible.add(mark);
      } else {
        visible.delete(mark);
        if (mark.interactive) rest();
      }
    }
    wake();
  });
  const sizes = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const mark = marks.get(entry.target);
      if (mark) mark.diameter = Math.round(entry.contentRect.width);
    }
    wake();
  });
  const brightness = new MutationObserver(() => {
    targetDay = resolvedLight();
    wake();
  });
  brightness.observe(document.documentElement, {
    attributeFilter: ["data-brightness"],
  });

  function motionChanged() {
    stop();
    wake();
  }

  function lost(event: Event) {
    event.preventDefault();
    stop();
    painter = null;
    for (const { canvas } of marks.values())
      canvas.removeAttribute("data-live");
  }

  function restored() {
    painter = gl && createPainter(gl);
    wake();
  }

  atlas.addEventListener("webglcontextlost", lost);
  atlas.addEventListener("webglcontextrestored", restored);
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", motionChanged);

  return (canvas: HTMLCanvasElement, interactive: boolean) => {
    const mark = { canvas, interactive, diameter: 0 };
    marks.set(canvas, mark);
    intersections.observe(canvas);
    sizes.observe(canvas);
    if (interactive) {
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", rest);
    }

    return () => {
      if (marks.get(canvas) !== mark) return;
      intersections.unobserve(canvas);
      sizes.unobserve(canvas);
      marks.delete(canvas);
      visible.delete(mark);
      if (interactive) {
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerleave", rest);
        rest();
      }
      if (!visible.size) stop();
      if (marks.size) return;

      intersections.disconnect();
      sizes.disconnect();
      brightness.disconnect();
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", motionChanged);
      atlas.removeEventListener("webglcontextlost", lost);
      atlas.removeEventListener("webglcontextrestored", restored);
      painter?.dispose();
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      session = undefined;
    };
  };
}

let session: ReturnType<typeof createSession> | undefined;

export function attachEclipse(canvas: HTMLCanvasElement, interactive: boolean) {
  session ??= createSession();
  return session(canvas, interactive);
}
