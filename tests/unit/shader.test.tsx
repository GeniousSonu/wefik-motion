import { act, render, screen } from '@testing-library/react'
import { StrictMode, useRef } from 'react'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { createProgram, hexToRgb } from '@/lib/wefik/shader'
import { mockRaf } from '../helpers/raf'
import { mockWebGL } from '../helpers/webgl'

const tick = () => act(async () => {})

function Probe({ active = true, maxPixelRatio }: { active?: boolean; maxPixelRatio?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { supported } = useShaderCanvas(ref, { fragment: 'void main(){}', uniforms: (time) => ({ u_time: time }), active, maxPixelRatio })
  return (
    <>
      <canvas ref={ref} data-testid="canvas" />
      <output>{String(supported)}</output>
    </>
  )
}

test('hexToRgb gives 0-1 channels', () => {
  expect(hexToRgb('#a3e635')).toEqual([163 / 255, 230 / 255, 53 / 255])
  expect(hexToRgb('#fff')).toEqual([1, 1, 1])
  expect(hexToRgb('nonsense')).toEqual([0, 0, 0])
})

test('a shader that does not compile gives no program', () => {
  expect(createProgram(mockWebGL({ compiles: false }).gl, 'x')).toBeNull()
})

test('without WebGL it reports unsupported and starts no loop', async () => {
  const raf = mockRaf()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  render(<Probe />)
  await tick()
  expect(screen.getByRole('status')).toHaveTextContent('false')
  expect(raf.pending()).toBe(0)
})

test('draws one still frame when inactive', async () => {
  const raf = mockRaf()
  const gl = mockWebGL()
  render(<Probe active={false} />)
  await tick()
  expect(gl.drawArrays).toHaveBeenCalled()
  expect(raf.pending()).toBe(0)
})

test('animates when active and releases the context on unmount', async () => {
  const raf = mockRaf()
  const gl = mockWebGL()
  const { unmount } = render(<Probe />)
  raf.frame(10)
  raf.frame(26)
  expect(gl.drawArrays.mock.calls.length).toBeGreaterThanOrEqual(2)
  unmount()
  await tick()
  expect(gl.deleteProgram).toHaveBeenCalled()
  expect(gl.loseContext).toHaveBeenCalled()
  expect(raf.pending()).toBe(0)
})

test('keeps the context through the development double mount', async () => {
  mockRaf()
  const gl = mockWebGL()
  render(
    <StrictMode>
      <Probe />
    </StrictMode>,
  )
  await tick()
  expect(gl.loseContext).not.toHaveBeenCalled()
  expect(screen.getByRole('status')).toHaveTextContent('true')
})

test('a lost context stops the loop', async () => {
  const raf = mockRaf()
  mockWebGL()
  render(<Probe />)
  act(() => void screen.getByTestId('canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true })))
  await tick()
  expect(screen.getByRole('status')).toHaveTextContent('false')
  expect(raf.pending()).toBe(0)
})

test('looks each uniform up once, however many frames are drawn', async () => {
  const raf = mockRaf()
  const gl = mockWebGL()
  render(<Probe />)
  await tick()
  raf.frame(10)
  raf.frame(26)
  raf.frame(42)
  const names = gl.getUniformLocation.mock.calls.map((call) => call[1])
  expect(names.filter((name) => name === 'u_time')).toHaveLength(1)
  expect(names.filter((name) => name === 'u_resolution')).toHaveLength(1)
})

test('asks for a context without antialiasing, depth or stencil', async () => {
  mockRaf()
  mockWebGL()
  render(<Probe />)
  await tick()
  expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('webgl', { antialias: false, depth: false, stencil: false })
})

test('sets the viewport only when the size changes, and caps the pixel ratio', async () => {
  const raf = mockRaf()
  const gl = mockWebGL()
  vi.stubGlobal('devicePixelRatio', 3)
  vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
  vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(100)
  render(<Probe maxPixelRatio={1} />)
  await tick()
  raf.frame(10)
  raf.frame(26)
  expect(gl.viewport).toHaveBeenCalledTimes(1)
  expect(gl.viewport).toHaveBeenCalledWith(0, 0, 200, 100)
  expect(gl.uniform2f).toHaveBeenCalledWith('u_resolution', 200, 100)
})
