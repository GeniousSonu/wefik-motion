const vertex = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'

/** Links a full-screen fragment shader. Returns null if it does not compile. */
export function createProgram(gl: WebGLRenderingContext, fragment: string): WebGLProgram | null {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** '#a3e635' or '#fff' as 0-1 channels; black for anything else. */
export function hexToRgb(hex: string): [number, number, number] {
  let value = hex.replace('#', '')
  if (value.length === 3) value = [...value].map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(value)) return [0, 0, 0]
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as [number, number, number]
}
