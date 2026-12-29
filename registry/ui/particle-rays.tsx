'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const MAX_WAVES = 6

// Everything both layers need: one light field, described in "beam space" (x across the beam, y down it, in units of the canvas height).
// The light and dust shaders follow React Bits' ParticleRays, which is inspired by the Raycast Agents hero.
// https://github.com/DavidHDev/react-bits
const field = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 source;
uniform vec2 scale;
uniform mat2 rotation;
uniform float time;
uniform float reveal;
uniform float rays;
uniform float intensity;
uniform vec3 tint;
uniform bool light;
uniform vec4 waves[${MAX_WAVES}];
uniform int waveCount;

float bell(float x) { return exp(-x*x); }
float hash(float n) {
  vec3 v = fract(vec3(n) * vec3(.1031, .11369, .13787));
  v += dot(v, v.yzx + 19.19);
  return fract((v.x + v.y) * v.z);
}

// Project through a moving aperture. Each slit has a fine core and a diffuse shoulder.
float aperture(vec2 p) {
  float x = p.x * rays / (.52 * max(.45, 1. + 2.15 * p.y));
  x += .19 * sin(1.72 * x + 3.8) + .08 * sin(3.1 * x + .24 * time) - .16;
  float slit = floor(x + .5);
  float seed = hash(slit + 24.);
  float shift = .09 * sin(slit * 4.1 + time * .24) + .065 * sin(time * .51 + seed * 31.);
  float d = x - slit - shift;
  float shaft = bell(d / (.14 + .2 * seed)) + .29 * bell((d - .14) * 7.);
  float flutter = .7 + .30 * sin(time * .46 + seed * 47.);
  float edge = 1. - smoothstep(.3, .50, abs(x) / rays);
  float fringes = 1. - smoothstep(.31, .49, abs(x - slit));
  return shaft * flutter * (.58 + seed) * edge * fringes;
}

float illumination(vec2 p, float shafts) {
  float y = max(p.y, 0.);
  float a = bell(p.x / (.127 + .035 * y));
  float b = bell(p.x / (.249 + .105 * y));
  float c = bell(p.x / (.65 + .06 * y));
  float column = .71 * a * bell(y * 3.88) + .30 * b * bell(y * 1.83) + .088 * c * bell(y * 1.79);
  float plume = .24 * bell(p.x / (.056 + .108 * y)) * bell((y - .36) * 3.47);
  plume += .066 * bell(p.x / .19) * bell((y - .69) * 6.2);
  plume += .043 * bell(p.x / .08) * bell((y - .46) * 12.);
  float fan = bell(p.x / (.208 + .34 * y));
  float contrast = .33 - .17 * bell(p.x / (.060 + .14 * y));
  float streaks = (shafts - .19) * contrast * bell(y * 4.65) * fan;
  return max(0., column + plume + streaks) * smoothstep(-.2, .0, p.y) * (1. - smoothstep(.83, 1.1, y));
}

float opening(float y) {
  float delay = max(y, 0.) * .395;
  float elapsed = reveal * 1.6;
  float front = smoothstep(-.065, .57, elapsed - delay);
  float ignition = .21 * bell((elapsed - .12) / .12) * bell(y / .067);
  return mix(front + ignition, 1., smoothstep(.4, .625, elapsed)) * smoothstep(0., .075, reveal);
}
`

const screenVertex = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(p, 0., 1.);
}`

const beamFragment =
  field +
  `
out vec4 fragColor;
void main() {
  vec2 point = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) / resolution.y;
  vec2 bend = vec2(0.);
  float pulse = 0.;
  for (int i = 0; i < waveCount; i++) {
    vec2 delta = point - waves[i].xy;
    float r = length(delta);
    float t = waves[i].z - r / 1.38;
    if (t < -.25 || t > .45) continue;
    float attenuation = exp(-1.75 * r);
    float strength = waves[i].w * attenuation;
    // Refract the shafts away from the click, with a slight recoil behind the front.
    float phase = (t - .032) * 11.8;
    float bow = (1. - 1.18 * phase) * bell(phase) * smoothstep(0., .045, waves[i].z);
    bend += delta * (.0188 * strength * bow / max(r, .03));
    pulse += strength * attenuation * bell((t - .08) * 8.) * smoothstep(-.06,.04,t);
  }
  vec2 p = ((point - source - bend) * rotation) / scale;
  float beam = illumination(p, aperture(p));
  float energy = beam * opening(p.y) * intensity * (1. + .39 * pulse);
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) - .5;
  float y = max(0., p.y);
  float hot = bell(p.x / (.079 + .08 * y)) * (.147 + .30 * smoothstep(.79, 1.58, energy));
  float scatter = .056 * smoothstep(.025, .48, y) * bell(p.x / (.18 + .09 * y));
  vec3 chroma = tint * mix(tint, vec3(1.), .40 + .5 * smoothstep(.0, .75, energy));
  vec3 rgb = energy * mix(chroma, vec3(1.), .78 * hot + scatter);
  rgb.b += energy * .025 * (1. - tint.b) * (1. - smoothstep(.2, 1., energy));
  rgb = max(vec3(0.), rgb + grain * min(energy, .004));
  float alpha = max(max(rgb.r,rgb.g),rgb.b);
  if (light) {
    alpha = min(.94, energy * .83);
    rgb = mix(tint, vec3(1.), hot * .68) * alpha;
  }
  fragColor = vec4(rgb, alpha);
}`

const dustVertex =
  field +
  `
uniform vec3 dustColor;
uniform float size;
uniform vec4 pointer;
uniform float clock;
out vec2 uv;
out vec4 ink;
out float focus;

void main() {
  float id = float(gl_InstanceID) + 1.;
  float phase = hash(id + 50231.) * 6.2831853;
  float depth = hash(id + 981.) * 2. - 1.;
  float z = depth * depth;
  float y = fract(hash(id * 1.21) + time * (.0019 + .0013 * depth)) * 1.24 - .12;
  float radius = sqrt(-2. * log(max(.00001, hash(id + 7777.))));
  float x = radius * cos(phase) * (.155 + .01 * y + .11 * z);
  x *= 1. - .37 * bell((y - .40) * 5.) * (1. - z);
  vec2 p = vec2(x,y);
  p.x += .018 * sin(16. * y + 6. * depth + .4 * time) * cos(39. * x + depth);
  p.y += .011 * cos(24. * x + .31 * time) * sin(43. * y + 7. * depth);
  vec2 drift = vec2(sin(time * .39 + y * 18. + phase), cos(time * .26 + x * 25. + phase));
  p += (.01 + .018 * z) * drift;
  vec2 point = source + rotation * (p * scale);
  float seed = hash(id + 2488.);
  float twinkle = .5 + .5 * sin(time * (1.2 + 2.1 * seed) + phase * 7.);
  vec2 offset = point - pointer.xy;
  float hover = .68 * pointer.w * (1. - smoothstep(.0, pointer.z, length(offset)));
  float flicker = .5 + .5 * sin(clock * (14. + seed * 22.) + phase);
  point += hover * (.038 * offset + .003 * vec2(sin(clock * 10. + phase), cos(clock * 7. + phase)));

  vec2 trail = vec2(.00048, .00041) * vec2(drift.x, sin(phase * 11.));
  vec2 velocity = vec2(0.);
  float flash = 0.;
  vec2 displacement = vec2(0.);
  for (int i = 0; i < waveCount; i++) {
    vec2 delta = point - waves[i].xy;
    float r = max(length(delta), .00001);
    float t = (waves[i].z - r / (1.38 + .26 * depth)) / .24;
    if (t <= 0. || t > 4.5) continue;
    vec2 dir = delta / r;
    float strength = waves[i].w * exp(-3.1 * r) * (.94 + .38 * depth + .2 * drift.y);
    // The derivative of the radial displacement sets the motion blur.
    float envelope = strength * exp(1. - t) * (1. - smoothstep(2.2, 4.5, t));
    displacement += dir * (.101 * t * envelope);
    velocity += dir * (.0046 * (1. - t) * envelope * smoothstep(.0, .08, t));
    flash += max(0., envelope * (1. - t)) * smoothstep(.0, .08, t);
  }
  point += displacement;
  trail += velocity;

  float shafts = aperture(p);
  float beam = illumination(p, shafts);
  float lit = (.34 + .66 * bell(p.x / (.17 + .25 * max(0.,p.y)))) * (1. - smoothstep(.53, 1.03, p.y));
  float power = (.16 + 1.05 * beam + .64 * lit + shafts * .58) * smoothstep(-.095, .03, p.y)
              * (1. - smoothstep(.78, 1.03, p.y)) * bell((p.y - .36) * 1.6);
  power *= smoothstep(.0, .13, reveal * 1.6 - .43 * max(p.y, 0.) - .15 * seed);
  power *= (.09 + .41 * seed * seed + .52 * pow(seed, 16.)) * (.54 + .46 * twinkle);
  power *= .22 + .44 * smoothstep(.02, .24, p.y) + .49 * smoothstep(.5,.8,p.y);
  power *= .855 + .82 * shafts - .40 * bell(p.x / (.035 + .07 * p.y)) * bell(p.y * 3.);
  power *= 1. + .43 * bell((p.y - .21) * 6.) * bell((abs(p.x) - .13) * 12.);
  power *= intensity * (1. + 3.2 * hover * pow(flicker, 3.) + .12 * flash);
  // Let the moving motes pass through shafts and fall into shadow.
  float motion = smoothstep(.0008, .005, length(velocity));
  if (motion > 0.) {
    vec2 shifted = p + (displacement * rotation) / scale;
    float glint = illumination(shifted, aperture(shifted));
    power *= mix(1., .16 + .80 * smoothstep(.025, .73, glint), motion);
  }

  float blur = pow(z, 5.);
  float sharp = .00043 + .00079 * hash(id + 521.) + .0001 * seed;
  float width = size * (sharp + .0064 * blur);
  float sigma = max(.60 / resolution.y, width);
  float streak = length(trail);
  float major = sigma + streak;
  focus = 1. - blur;
  power *= (.88 / (1. + 6. * blur)) * min(1., width / sigma) * pow(sigma / major, .91);
  vec3 color = mix(tint, dustColor, .60 + .40 * seed);
  color = mix(color, vec3(1.), .49 * bell(p.x / .067) * smoothstep(.09, .32, p.y));
  color = mix(color, vec3(1.), min(.86, .32 * power + .35 * hover * flicker));
  if (light) {
    color = mix(dustColor, vec3(1.), min(1., smoothstep(.26, .63, beam) + .35 * flicker * hover));
    power *= 1.38;
  }
  ink = vec4(color, power);

  vec2 along = streak > .0000001 ? trail / streak : vec2(1., 0.);
  vec2 across = vec2(-along.y, along.x);
  // Trim the transparent margins on dim, out-of-focus particles before rasterization.
  float extent = min(5., 3.4 + 6. * power);
  uv = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * extent;
  point += along * (uv.x * major) + across * (uv.y * sigma);
  gl_Position = vec4(point * vec2(2. * resolution.y / resolution.x, -2.) + vec2(-1.,1.), 0., 1.);
}`

const dustFragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec4 ink;
in float focus;
uniform bool light;
out vec4 fragColor;
void main() {
  float d = dot(uv, uv);
  float soft = .54 * (1. - smoothstep(.36, 1.7, d));
  float spot = mix(soft, exp(-.72 * d), focus);
  float energy = ink.a * (spot + .155 * exp(-.14 * d));
  vec3 color = light ? ink.rgb : mix(ink.rgb * ink.rgb, ink.rgb, spot);
  fragColor = vec4(color * min(1.,energy), min(1., energy));
}`

type Program = { program: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program | null {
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
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.error('ParticleRays shader:', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  const u: Record<string, WebGLUniformLocation | null> = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
  for (let index = 0; index < count; index++) {
    const info = gl.getActiveUniform(program, index)
    if (info) u[info.name.replace('[0]', '')] = gl.getUniformLocation(program, info.name)
  }
  return { program, u }
}

function rgb(hex: string) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return [1, 0.3, 0.24]
  const raw = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1]
  const value = parseInt(raw, 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

type RaySettings = {
  color: string
  particleColor: string
  intensity: number
  spread: number
  length: number
  originX: number
  angle: number
  rayCount: number
  particleCount: number
  particleSize: number
  speed: number
  sparkle: number
  hoverRadius: number
  rippleStrength: number
  intro: boolean
  introDuration: number
}

const bell = (x: number) => Math.exp(-x * x)
const ease = (low: number, high: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - low) / (high - low)))
  return t * t * (3 - 2 * t)
}
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
const MOTES = 5200

/**
 * The same effect drawn with Canvas 2D, for browsers and machines without WebGL 2. It has fewer specks and no ray refraction,
 * but the beam, the dust, the pointer sparkle and the click ripple are all there.
 */
function runFlat(canvas: HTMLCanvasElement, settings: { current: RaySettings }) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return undefined
  canvas.style.display = 'block'
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const motes = Array.from({ length: MOTES }, (_, index) => ({
    u: noise(index * 1.13),
    g: (noise(index * 2.71 + 9) + noise(index * 8.3 + 5) + noise(index * 3.7 + 11) - 1.5) * 2,
    depth: noise(index * 5.19 + 3),
    seed: noise(index * 8.3 + 5),
  }))
  const pointer = { x: 0, y: 0, active: false, strength: 0 }
  const rings: { x: number; y: number; t: number; strength: number }[] = []
  let w = 0
  let h = 0
  let dpr = 1
  let visible = true
  let stale = true
  let raf = 0
  let last = 0
  let time = motion.matches ? 6 : 0
  let clock = 0
  let reveal = settings.current.intro && !motion.matches ? 0 : 1

  const frame = (now: number) => {
    raf = 0
    if (!visible || document.hidden) return
    if (stale) {
      const cw = canvas.clientWidth
      const ch = canvas.clientHeight
      if (!cw || !ch) return
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.width = Math.round(cw * dpr)
      h = canvas.height = Math.round(ch * dpr)
      stale = false
    }
    const s = settings.current
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    if (!motion.matches) {
      clock += dt
      time += dt * Math.max(0, s.speed)
      pointer.strength += ((pointer.active ? s.sparkle : 0) - pointer.strength) * (1 - Math.exp(-dt * 12))
      for (const ring of rings) ring.t += dt
      while (rings.length && rings[0].t > 2.2) rings.shift()
      reveal = s.intro ? Math.min(1, reveal + dt / Math.max(0.1, s.introDuration)) : 1
    }
    const [cr, cg, cb] = rgb(s.color).map((value) => Math.round(value * 255))
    const [pr, pg, pb] = rgb(s.particleColor).map((value) => Math.round(value * 255))
    const turn = (s.angle * Math.PI) / 180
    const cs = Math.cos(turn)
    const sn = Math.sin(turn)
    const sx = s.originX * w
    const len = Math.max(0.2, s.length) * h
    const open = ease(0, 0.2, reveal)
    const power = Math.max(0, s.intensity) * open

    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'

    // Soft shafts: wide wedges drawn blurred, so they read as haze rather than hard stripes.
    ctx.save()
    ctx.filter = `blur(${Math.round(7 * dpr)}px)`
    ctx.translate(sx, 0)
    ctx.rotate(turn)
    const start = -0.25 * h
    const reach = len * 1.3
    const cone = 0.22 * s.spread * 1.6
    const count = Math.max(1, Math.round(s.rayCount))
    for (let k = 0; k < count; k++) {
      const seed = noise(k * 1.7 + 3)
      const sway = 0.03 * Math.sin(time * 0.17 + k * 1.9)
      const a = ((k + 0.5) / count - 0.5) * 2 * cone + sway
      const width = (0.02 + 0.035 * seed) * (0.7 + 0.3 * Math.sin(time * (0.25 + seed * 0.6) + seed * 40))
      const alpha = (0.16 + 0.3 * seed) * Math.exp(-((a / cone) ** 2) * 1.3) * power
      const gradient = ctx.createLinearGradient(0, start, Math.sin(a) * reach, start + Math.cos(a) * reach)
      gradient.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`)
      gradient.addColorStop(0.55, `rgba(${cr},${cg},${cb},${alpha * 0.35})`)
      gradient.addColorStop(1, `rgba(${cr},${cg},${cb},0)`)
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.moveTo(0, start)
      ctx.lineTo(Math.sin(a - width) * reach, start + Math.cos(a - width) * reach)
      ctx.lineTo(Math.sin(a + width) * reach, start + Math.cos(a + width) * reach)
      ctx.closePath()
      ctx.fill()
    }
    ctx.filter = 'none'
    // A haze column down the middle and a bright bloom where the light comes in.
    ctx.save()
    ctx.scale(1, 1)
    const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, len * 0.9)
    haze.addColorStop(0, `rgba(${cr},${cg},${cb},${0.9 * power})`)
    haze.addColorStop(0.5, `rgba(${cr},${cg},${cb},${0.3 * power})`)
    haze.addColorStop(1, `rgba(${cr},${cg},${cb},0)`)
    ctx.fillStyle = haze
    ctx.save()
    ctx.scale(0.38 * s.spread, 1)
    ctx.beginPath()
    ctx.arc(0, 0, len * 0.9, 0, Math.PI)
    ctx.fill()
    ctx.restore()
    const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, h * 0.2)
    bloom.addColorStop(0, `rgba(255,${Math.min(255, cg + 90)},${Math.min(255, cb + 80)},${0.75 * power})`)
    bloom.addColorStop(0.35, `rgba(${cr},${cg},${cb},${0.4 * power})`)
    bloom.addColorStop(1, `rgba(${cr},${cg},${cb},0)`)
    ctx.fillStyle = bloom
    ctx.beginPath()
    ctx.arc(0, 0, h * 0.2, 0, Math.PI)
    ctx.fill()
    ctx.restore()
    ctx.restore()

    // Dust drifting down the beam. Each speck sits at a fixed place along it and brightens where the beam is strong.
    const total = Math.min(MOTES, Math.round(Math.max(0, s.particleCount) / 3.2))
    for (let index = 0; index < total; index++) {
      const m = motes[index]
      const y = ((m.u + time * (0.006 + 0.014 * m.depth)) % 1) * (1.1 * len + 0.1 * h) - 0.1 * h
      const spreadAt = (0.04 + 0.2 * s.spread * (Math.max(y, 0) / h + 0.1)) * (0.5 + 0.7 * m.depth) * h
      const bx = m.g * spreadAt + 0.012 * h * Math.sin(time * 0.6 + index * 3) * (0.3 + m.depth)
      const by = y + 0.01 * h * Math.cos(time * 0.45 + index * 1.7)
      let x = sx + cs * bx - sn * by
      let yy = sn * bx + cs * by
      let lift = 0
      for (const ring of rings) {
        const dx = x - ring.x
        const dy = yy - ring.y
        const distance = Math.max(1, Math.hypot(dx, dy))
        const t = ring.t - distance / (1.15 * h)
        if (t < -0.2 || t > 0.8) continue
        const push = ring.strength * Math.exp(-1.9 * (distance / h)) * (bell((t - 0.07) * 7) - 0.35 * bell((t - 0.2) * 6)) * 0.14 * h
        x += (dx / distance) * push
        yy += (dy / distance) * push
        lift += Math.abs(push) / h
      }
      const near = pointer.strength * (1 - ease(0, Math.max(0.01, s.hoverRadius) * h, Math.hypot(x - pointer.x, yy - pointer.y)))
      if (near > 0) {
        x += (x - pointer.x) * 0.12 * near
        yy += (yy - pointer.y) * 0.12 * near
      }
      const lit = Math.exp(-m.g * m.g * 0.3) * Math.exp(-Math.max(y, 0) / (0.45 * len))
      const twinkle = 0.55 + 0.45 * Math.sin(time * (1.1 + 2 * m.seed) + index)
      const flicker = Math.sin(clock * 18 + index * 3) ** 2
      let brightness = 3.4 * (0.12 + 1.1 * lit) * twinkle * (0.12 + 0.88 * m.seed * m.seed) * power * (1 + 4 * near * flicker + 6 * lift)
      brightness *= ease(-0.1 * h, 0.08 * h, y) * (1 - ease(0.45 * len, 0.95 * len, y)) * ease(0, 0.3, reveal * 1.7 - (Math.max(y, 0) / len) * 1.2)
      brightness /= 1 + 2 * m.depth ** 3
      if (brightness < 0.01) continue
      const white = Math.min(0.8, 0.3 * brightness + 0.4 * near)
      const red = Math.round(pr + (255 - pr) * white)
      const green = Math.round(pg + (255 - pg) * white)
      const blue = Math.round(pb + (255 - pb) * white)
      ctx.fillStyle = `rgba(${red},${green},${blue},${Math.min(1, brightness)})`
      const size = (1.1 + 2.4 * m.depth ** 3) * dpr * Math.max(0.2, s.particleSize)
      ctx.fillRect(x - size / 2, yy - size / 2, size, size)
    }
    // Each click leaves a faint ring that fades as it spreads.
    ctx.globalCompositeOperation = 'source-over'
    for (const ring of rings) {
      const alpha = Math.max(0, 0.25 * ring.strength * (1 - ring.t / 1.2))
      if (!alpha) continue
      ctx.strokeStyle = `rgba(${pr},${pg},${pb},${alpha})`
      ctx.lineWidth = 1.5 * dpr
      ctx.beginPath()
      ctx.arc(ring.x, ring.y, ring.t * 1.15 * h, 0, Math.PI * 2)
      ctx.stroke()
    }
    if (!motion.matches) raf = requestAnimationFrame(frame)
  }

  const start = () => {
    if (raf || !visible || document.hidden) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const leave = () => {
    pointer.active = false
  }
  const point = (event: PointerEvent) => {
    if (!visible || motion.matches) return
    const box = canvas.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * w
    const y = ((event.clientY - box.top) / box.height) * h
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) return leave()
    pointer.x = x
    pointer.y = y
    pointer.active = true
    if (event.type === 'pointerdown' && event.button === 0 && settings.current.rippleStrength > 0) {
      if (rings.length === MAX_WAVES) rings.shift()
      rings.push({ x, y, t: 0, strength: settings.current.rippleStrength })
    }
    start()
  }
  const lift = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') leave()
  }
  const resize = new ResizeObserver(() => {
    stale = true
    start()
  })
  resize.observe(canvas)
  const view = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    if (!visible) leave()
    start()
  })
  view.observe(canvas)
  const events = new AbortController()
  const passive = { passive: true, signal: events.signal }
  window.addEventListener('pointermove', point, passive)
  window.addEventListener('pointerdown', point, passive)
  window.addEventListener('pointerup', lift, passive)
  window.addEventListener('pointercancel', leave, passive)
  window.addEventListener('blur', leave, passive)
  document.addEventListener('visibilitychange', start, passive)
  start()
  return () => {
    events.abort()
    resize.disconnect()
    view.disconnect()
    cancelAnimationFrame(raf)
    canvas.style.display = 'none'
  }
}

export type ParticleRaysProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colour of the rays, as a hex value. */
  color?: string
  /** Colour of the dust, as a hex value. */
  particleColor?: string
  /** Brightness of everything, from 0.2 to 2. */
  intensity?: number
  /** How wide the beam fans out. */
  spread?: number
  /** How far down the beam reaches, as a share of the height. */
  length?: number
  /** Where the beam starts along the top, from 0 (left) to 1 (right). */
  originX?: number
  /** Tilt of the beam in degrees. */
  angle?: number
  /** How many separate rays there are. */
  rayCount?: number
  /** How many specks of dust drift through the beam. */
  particleCount?: number
  /** Size of the dust specks. */
  particleSize?: number
  /** How fast everything moves. 0 freezes it. */
  speed?: number
  /** How much the dust lights up around the pointer. 0 turns it off. */
  sparkle?: number
  /** How far from the pointer the dust reacts, as a share of the height. */
  hoverRadius?: number
  /** How strongly a click ripples through the light. 0 turns it off. */
  rippleStrength?: number
  /** How fast a click's ripple travels. */
  rippleSpeed?: number
  /** The light switches on from the top when it first appears. */
  intro?: boolean
  /** How long the switch-on takes, in seconds. */
  introDuration?: number
  /** Draws the light for pale backgrounds, with a white core and a dark-tinted haze. Pair it with a light `backdrop`. */
  lightMode?: boolean
  /** Colour behind the light. */
  backdrop?: string
}

export function ParticleRays({
  color = '#ff4d3d',
  particleColor = '#ff9270',
  intensity = 1,
  spread = 1,
  length = 1,
  originX = 0.5,
  angle = 0,
  rayCount = 12,
  particleCount = 16500,
  particleSize = 1,
  speed = 1,
  sparkle = 1,
  hoverRadius = 0.16,
  rippleStrength = 1,
  rippleSpeed = 1,
  intro = true,
  introDuration = 1.6,
  lightMode = false,
  backdrop = '#07060a',
  className,
  style,
  children,
  ...props
}: ParticleRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flatRef = useRef<HTMLCanvasElement>(null)
  const wake = useRef<VoidFunction>(() => undefined)
  const [generation, setGeneration] = useState(0)
  // The loop reads the latest settings from here, so changing one never restarts it.
  const settings = useRef({ color, particleColor, intensity, spread, length, originX, angle, rayCount, particleCount, particleSize, speed, sparkle, hoverRadius, rippleStrength, rippleSpeed, intro, introDuration, lightMode })

  useEffect(() => {
    settings.current = { color, particleColor, intensity, spread, length, originX, angle, rayCount, particleCount, particleSize, speed, sparkle, hoverRadius, rippleStrength, rippleSpeed, intro, introDuration, lightMode }
    wake.current()
  }, [color, particleColor, intensity, spread, length, originX, angle, rayCount, particleCount, particleSize, speed, sparkle, hoverRadius, rippleStrength, rippleSpeed, intro, introDuration, lightMode])

  useEffect(() => {
    const canvas = canvasRef.current
    const flat = flatRef.current
    const gl = canvas?.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false })
    if (!canvas || !gl) {
      // Without WebGL 2 the same effect is drawn the slower, simpler way.
      return flat ? runFlat(flat, settings) : undefined
    }
    const beam = link(gl, screenVertex, beamFragment)
    const dust = link(gl, dustVertex, dustFragment)
    if (!beam || !dust) return flat ? runFlat(flat, settings) : undefined

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 }
    const rotation = new Float32Array(4)
    const waves = new Float32Array(MAX_WAVES * 4)
    let waveCount = 0
    let visible = true
    let lost = false
    let stale = true
    let raf = 0
    let last = 0
    let time = motion.matches ? 6 : 0
    let clock = 0
    let reveal = settings.current.intro && !motion.matches ? 0 : 1

    const ring = (x: number, y: number, strength: number) => {
      if (strength <= 0 || motion.matches) return
      if (waveCount === MAX_WAVES) {
        waves.copyWithin(0, 4)
        waveCount--
      }
      waves.set([x, y, 0, strength], waveCount++ * 4)
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden || lost) return
      if (stale) {
        const w = canvas.clientWidth
        const h = canvas.clientHeight
        if (!w || !h) return
        // Large screens draw fewer pixels per point, so the cost stays about the same.
        const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2600000 / (w * h)))
        canvas.width = Math.max(1, Math.round(w * ratio))
        canvas.height = Math.max(1, Math.round(h * ratio))
        gl.viewport(0, 0, canvas.width, canvas.height)
        stale = false
      }
      const s = settings.current
      const aspect = canvas.width / canvas.height
      const width = Math.max(0.01, s.spread) * Math.min(1, Math.max(0.46, aspect))
      const height = Math.max(0.01, s.length)
      const turn = (s.angle * Math.PI) / 180
      const cs = Math.cos(turn)
      const sn = Math.sin(turn)
      rotation[0] = cs
      rotation[1] = -sn
      rotation[2] = sn
      rotation[3] = cs
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      const hovering = pointer.active && s.sparkle > 0 && s.hoverRadius > 0
      if (motion.matches) {
        reveal = 1
        waveCount = 0
        pointer.strength = 0
      } else {
        clock += dt
        time += dt * Math.max(s.speed, 0)
        const follow = 1 - Math.exp(-dt * 22)
        pointer.x += (pointer.tx - pointer.x) * follow
        pointer.y += (pointer.ty - pointer.y) * follow
        const target = hovering ? s.sparkle : 0
        pointer.strength += (target - pointer.strength) * (1 - Math.exp(-dt * (target ? 18 : 10)))
        for (let index = 0; index < waveCount; index++) waves[index * 4 + 2] += dt * Math.max(0.01, s.rippleSpeed)
        while (waveCount && waves[2] > 2.2) {
          waves.copyWithin(0, 4)
          waveCount--
        }
        const previous = reveal
        reveal = s.intro ? Math.min(1, reveal + dt / Math.max(0.1, s.introDuration)) : 1
        // The switch-on ends with a ripple from the source.
        if (s.intro && previous < 0.46 && reveal >= 0.46) ring(s.originX * aspect + sn * height * 0.075, cs * height * 0.075, s.rippleStrength)
      }

      const bind = ({ program, u }: Program) => {
        gl.useProgram(program)
        gl.uniform2f(u.resolution, canvas.width, canvas.height)
        gl.uniform2f(u.source, s.originX * aspect, 0)
        gl.uniformMatrix2fv(u.rotation, false, rotation)
        gl.uniform2f(u.scale, width, height)
        gl.uniform1f(u.time, time)
        gl.uniform1f(u.reveal, reveal)
        gl.uniform1f(u.rays, Math.max(1, s.rayCount))
        gl.uniform1f(u.intensity, Math.max(0, s.intensity))
        gl.uniform3fv(u.tint, rgb(s.color))
        gl.uniform1i(u.light, Number(s.lightMode))
        gl.uniform1i(u.waveCount, waveCount)
        if (waveCount) gl.uniform4fv(u.waves, waves)
      }
      gl.disable(gl.BLEND)
      bind(beam)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      const motes = Math.min(60000, Math.floor(s.particleCount))
      if (motes > 0 && s.particleSize > 0) {
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, s.lightMode ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE)
        bind(dust)
        gl.uniform3fv(dust.u.dustColor, rgb(s.particleColor))
        gl.uniform1f(dust.u.size, s.particleSize)
        gl.uniform1f(dust.u.clock, clock)
        gl.uniform4f(dust.u.pointer, pointer.x * aspect, pointer.y, Math.max(0.0001, s.hoverRadius * Math.min(1, aspect)), pointer.strength)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, motes)
      }
      // With reduced motion one still frame is enough, and it is redrawn only when something changes.
      if (!motion.matches) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (raf || !visible || document.hidden || lost) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    wake.current = start

    const leave = () => {
      pointer.active = false
    }
    const point = (event: PointerEvent) => {
      if (!visible || motion.matches) return
      const box = canvas.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width
      const y = (event.clientY - box.top) / box.height
      if (x < 0 || x > 1 || y < 0 || y > 1) return leave()
      if (!pointer.active) {
        pointer.x = x
        pointer.y = y
      }
      pointer.tx = x
      pointer.ty = y
      pointer.active = true
      if (event.type === 'pointerdown' && event.button === 0) ring((x * box.width) / box.height, y, settings.current.rippleStrength)
      start()
    }
    const lift = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') leave()
    }
    const onLost = (event: Event) => {
      event.preventDefault()
      lost = true
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onRestored = () => setGeneration((value) => value + 1)
    const resize = new ResizeObserver(() => {
      stale = true
      start()
    })
    resize.observe(canvas)
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      if (!visible) leave()
      start()
    })
    view.observe(canvas)

    const events = new AbortController()
    const passive = { passive: true, signal: events.signal }
    window.addEventListener('pointermove', point, passive)
    window.addEventListener('pointerdown', point, passive)
    window.addEventListener('pointerup', lift, passive)
    window.addEventListener('pointercancel', leave, passive)
    window.addEventListener('blur', leave, passive)
    window.addEventListener('scroll', leave, passive)
    document.addEventListener('visibilitychange', start, passive)
    motion.addEventListener('change', start, passive)
    canvas.addEventListener('webglcontextlost', onLost, { signal: events.signal })
    canvas.addEventListener('webglcontextrestored', onRestored, passive)
    start()

    return () => {
      wake.current = () => undefined
      events.abort()
      resize.disconnect()
      view.disconnect()
      cancelAnimationFrame(raf)
      if (!lost) {
        gl.deleteProgram(beam.program)
        gl.deleteProgram(dust.program)
      }
      // Only a canvas that really left the page: React re-runs effects on the same one in development.
      queueMicrotask(() => {
        if (!canvas.isConnected && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [generation])

  return (
    <div {...props} style={{ background: backdrop, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={flatRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full" />
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </div>
  )
}
