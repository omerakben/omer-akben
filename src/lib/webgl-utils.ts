/**
 * Creates and compiles a WebGL shader
 *
 * @param gl - WebGL rendering context
 * @param type - Shader type (gl.VERTEX_SHADER or gl.FRAGMENT_SHADER)
 * @param source - GLSL shader source code
 * @returns Compiled shader or null on error
 */
function createShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Shader compilation error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

/**
 * Creates and links a WebGL shader program from vertex and fragment shaders
 *
 * @param gl - WebGL rendering context
 * @param vertexSource - GLSL vertex shader source
 * @param fragmentSource - GLSL fragment shader source
 * @returns Linked shader program or null on error
 *
 * @example
 * const program = createShaderProgram(gl, vertexShaderCode, fragmentShaderCode);
 * if (program) {
 *   gl.useProgram(program);
 * }
 */
export function createShaderProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string
): WebGLProgram | null {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  if (!vertexShader || !fragmentShader) {
    // Clean up any successfully created shader before returning
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    // Clean up shaders if program creation fails
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  // Shaders can be deleted after linking - they remain attached to the program
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Program linking error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

/**
 * Creates WebGL buffer from data array
 *
 * @param gl - WebGL rendering context
 * @param data - Float32Array or number array
 * @param target - Buffer target (gl.ARRAY_BUFFER or gl.ELEMENT_ARRAY_BUFFER)
 * @returns WebGL buffer or null on error
 */
export function createBuffer(
  gl: WebGLRenderingContext,
  data: Float32Array | Uint16Array,
  target: number = WebGLRenderingContext.ARRAY_BUFFER
): WebGLBuffer | null {
  const buffer = gl.createBuffer();
  if (!buffer) return null;

  gl.bindBuffer(target, buffer);
  gl.bufferData(target, data, gl.STATIC_DRAW);

  return buffer;
}
