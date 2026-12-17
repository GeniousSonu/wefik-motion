'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { createProgram } from '@/lib/wefik/shader'

export interface ShaderOptions {
  fragment: string
  /** Called for every frame. `u_resolution` is set automatically. */
  uniforms: (time: number) => Record<string, number | number[]>
  /** False draws a single still frame instead of animating. */
  active: boolean
  /** Uploaded once; the key is the sampler's uniform name. */
  textures?: Record<string, TexImageSource>
  /** The most device pixels per CSS pixel to draw. Fewer pixels cost the GPU less. Defaults to 2; a decorative canvas can use 1. */
  maxPixelRatio?: number
}

/** Draws a fragment shader over a canvas, with a `supported` flag for the fallback. */
export function useShaderCanvas(ref: RefObject<HTMLCanvasElement | null>, options: ShaderOptions) {
  const { fragment, active, textures } = options
  const [supported, setSupported] = useState(true)
  const [ready, setReady] = useState(false)
  const latest = useRef(options)
  const draw = useRef<((time: number) => void) | null>(null)

  useEffect(() => {
    latest.current = options
    // Without a loop, a changed option still needs one new frame.
    if (!options.active) draw.current?.(0)
  })

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const report = (value: boolean) => queueMicrotask(() => setSupported(value))
    // No antialiasing, depth or stencil: a full-screen shader needs none, and each one costs memory and fill rate.
    const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false })
    const program = gl && createProgram(gl, fragment)
    if (!gl || !program) {
      report(false)
      return
    }

    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    Object.entries(textures ?? {}).forEach(([name, source], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      ]) {
        gl.texParameteri(gl.TEXTURE_2D, key, value)
      }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      } catch {
        report(false) // a cross-origin image without CORS
      }
      gl.uniform1i(gl.getUniformLocation(program, name), unit)
    })

    // Looking a uniform up by name is a string search inside the driver, so each name is asked for once.
    const locations = new Map<string, WebGLUniformLocation | null>()
    const locate = (name: string) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
      return locations.get(name) ?? null
    }
    const resolution = locate('u_resolution')
    let drawnWidth = -1
    let drawnHeight = -1

    draw.current = (time) => {
      const ratio = Math.min(window.devicePixelRatio || 1, latest.current.maxPixelRatio ?? 2)
      const width = Math.round(canvas.clientWidth * ratio)
      const height = Math.round(canvas.clientHeight * ratio)
      // Resizing clears the canvas and resets the viewport, so both happen only when the size really changes.
      if (drawnWidth !== width || drawnHeight !== height) {
        drawnWidth = width
        drawnHeight = height
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
        gl.uniform2f(resolution, width, height)
      }
      for (const [name, value] of Object.entries(latest.current.uniforms(time))) {
        const location = locate(name)
        if (typeof value === 'number') gl.uniform1f(location, value)
        else if (value.length === 2) gl.uniform2fv(location, value)
        else if (value.length === 3) gl.uniform3fv(location, value)
        else gl.uniform4fv(location, value)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (!latest.current.active) draw.current(0)
    queueMicrotask(() => setReady(true))

    const lost = (event: Event) => {
      event.preventDefault()
      draw.current = null
      setReady(false)
      setSupported(false)
    }
    canvas.addEventListener('webglcontextlost', lost)

    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      draw.current = null
      gl.deleteProgram(program)
      // Only release a canvas that really left the page: React re-runs effects on the same one in development.
      queueMicrotask(() => {
        if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [ref, fragment, textures])

  const frame = useCallback((time: number) => draw.current?.(time / 1000), [])
  useRafLoop(frame, active && supported)

  return { supported, ready }
}
