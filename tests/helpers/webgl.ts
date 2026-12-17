/** A stand-in WebGL context that records the calls tests care about. */
export function mockWebGL({ compiles = true } = {}) {
  const loseContext = vi.fn()
  const calls = { deleteProgram: vi.fn(), drawArrays: vi.fn(), uniform1f: vi.fn(), viewport: vi.fn(), texImage2D: vi.fn(), uniform2f: vi.fn(), getUniformLocation: vi.fn((_: unknown, name: string) => name) }
  const gl = new Proxy(
    {
      ...calls,
      getShaderParameter: () => compiles,
      getProgramParameter: () => true,
      getExtension: () => ({ loseContext }),
      getAttribLocation: () => 0,
      createShader: () => ({}),
      createProgram: () => ({}),
      createBuffer: () => ({}),
      createTexture: () => ({}),
    } as Record<string, unknown>,
    { get: (target, key: string) => target[key] ?? (/^[A-Z_0-9]+$/.test(key) ? 1 : () => {}) },
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl as never)
  return { ...calls, loseContext, gl: gl as unknown as WebGLRenderingContext }
}
