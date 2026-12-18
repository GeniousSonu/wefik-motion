'use client'

// Three wave lines and three glowing balls that move to music. The lines ride the bass, the mids and the highs, and a
// kick drum makes the picture bounce and sends a ripple out from the middle. Press Play to start the track.
// With no `src` the Play button drives a built-in beat instead, so the picture still moves.
// The fragment shader and the beat detection follow a CodePen based on https://www.shadertoy.com/view/MtVBzG.
// Wefik runs it on plain WebGL (no three.js), adds a Canvas 2D fallback and takes the colours and settings as props.
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export type AudioWavesProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Address of an audio file to play and listen to. Leave empty to use a built-in beat. */
  src?: string
  /** Show the Play button. */
  controls?: boolean
  /** Colour at the bottom of the picture. */
  backgroundBottom?: string
  /** Colour toward the top of the picture. */
  backgroundTop?: string
  /** Bass line, centre colour. */
  bassColor?: string
  /** Bass line, edge colour. */
  bassColorEdge?: string
  /** Mid line, centre colour. */
  midColor?: string
  /** Mid line, edge colour. */
  midColorEdge?: string
  /** High line, centre colour. */
  highColor?: string
  /** High line, edge colour. */
  highColorEdge?: string
  /** How fast the lines move while music plays. */
  speed?: number
  /** How fast the lines move while it is quiet. */
  idleSpeed?: number
  /** How strongly the bass moves the lines. */
  bassReactivity?: number
  /** How strongly the mids move the lines. */
  midReactivity?: number
  /** How strongly the highs move the lines. */
  highReactivity?: number
  /** How strongly a kick drum moves the lines. */
  kickReactivity?: number
  /** How far the picture bounces on a kick. */
  bounceIntensity?: number
  /** Strength of the ripple a kick sends out from the middle. */
  rippleIntensity?: number
  /** Overall height of the waves. */
  waveIntensity?: number
  /** How finely the waves ripple. */
  waveComplexity?: number
  /** Thickness of the lines. */
  lineThickness?: number
  /** How straight the lines stay while music plays. Higher is straighter. */
  lineStraightness?: number
  /** Height of the gentle waves while it is quiet. */
  idleWaveHeight?: number
  /** How quickly the picture changes between quiet and playing, per frame at 60 frames a second. */
  transitionSpeed?: number
}

const VERTEX = `attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`

const FRAGMENT = `precision highp float;

uniform vec2 iResolution;
uniform float iTime;
uniform vec2 iMouse;
uniform float lowFreq;
uniform float midFreq;
uniform float highFreq;
uniform bool isPlaying;
uniform float transitionFactor;
uniform float lineStraightness;
uniform float idleAnimation;
uniform float idleWaveHeight;

// Enhanced kick/beat detection
uniform float kickEnergy;
uniform float beatPhase;
uniform float bounceEffect;

// Settings uniforms
uniform float baseSpeed;
uniform float idleSpeed;
uniform float bassReactivity;
uniform float midReactivity;
uniform float highReactivity;
uniform float kickReactivity;
uniform float bounceIntensity;
uniform float waveIntensity;
uniform float waveComplexity;
uniform float rippleIntensity;
uniform float lineThickness;

// Color uniforms
uniform vec3 bgColorDown;
uniform vec3 bgColorUp;
uniform vec3 color1In;
uniform vec3 color1Out;
uniform vec3 color2In;
uniform vec3 color2Out;
uniform vec3 color3In;
uniform vec3 color3Out;

varying vec2 vUv;

// Helper function to square a value
float squared(float value) {
  return value * value;
}

// Helper function for smoother step
float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 channel_mix(vec3 a, vec3 b, vec3 w) {
   return vec3(mix(a.r, b.r, w.r), mix(a.g, b.g, w.g), mix(a.b, b.b, w.b));
 }

float gaussian(float z, float u, float o) {
  return (1.0 / (o * sqrt(2.0 * 3.1415))) * exp(-(((z - u) * (z - u)) / (2.0 * (o * o))));
}

vec3 screen(vec3 a, vec3 b, float w) {
  return mix(a, vec3(1.0) - (vec3(1.0) - a) * (vec3(1.0) - b), w);
}

vec3 overlay(vec3 a, vec3 b, float w) {
  return mix(a, channel_mix(
    2.0 * a * b,
    vec3(1.0) - 2.0 * (vec3(1.0) - a) * (vec3(1.0) - b),
    step(vec3(0.5), a)
  ), w);
}

vec3 soft_light(vec3 a, vec3 b, float w) {
  return mix(a, pow(a, pow(vec3(2.0), 2.0 * (vec3(0.5) - b))), w);
}

// Circular ripple effect for kicks - more subtle
float kickRipple(vec2 uv, float energy, float time) {
  float dist = distance(uv, vec2(0.5, 0.5));
  float width = 0.05; // Ripple width
  float speed = 1.2;  // Ripple expansion speed
  
  // Multiple ripples with different phases
  float ripple1 = smootherstep(energy * speed * time - width, energy * speed * time, dist);
  ripple1 *= smootherstep(dist, dist + width, energy * speed * time + width);
  
  float ripple2 = smootherstep(energy * speed * (time - 0.2) - width, energy * speed * (time - 0.2), dist);
  ripple2 *= smootherstep(dist, dist + width, energy * speed * (time - 0.2) + width);
  
  return (ripple1 + ripple2 * 0.5) * energy * 0.7; // More subtle
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  // Coords
  vec2 p = fragCoord.xy / iResolution.xy;
  
  // Background
  vec3 bgCol = mix(bgColorDown, bgColorUp, clamp(p.y * 2.0, 0.0, 1.0));
  
  // IMPROVED TRANSITION: Blend between idle and playing states
  // Base movement speed - smooth transition between playing and idle
  float speed = mix(idleSpeed, baseSpeed, transitionFactor);
  
  // Ball visibility - smooth transition
  float ballVisibility = mix(0.8, 0.2, transitionFactor);
  
  // Calculate straightness factor - higher value = straighter lines when music is playing
  float straightnessFactor = mix(1.0, lineStraightness, transitionFactor);
  
  // IDLE ANIMATION: Create gentle wave motion when music is not playing
  float idleWave = idleWaveHeight * sin(p.x * 5.0 + idleAnimation * 0.2);
  
  // Use squared function for more impact but with moderation
  float bassPulse = squared(lowFreq) * bassReactivity * transitionFactor;
  float midPulse = squared(midFreq) * midReactivity * transitionFactor;
  float highPulse = squared(highFreq) * highReactivity * transitionFactor;
  
  // More moderate kick response
  float kickPulse = squared(kickEnergy) * kickReactivity * 1.5 * transitionFactor; 
  
  // Global vertical bounce effect on kicks - more subtle
  float bounce = bounceEffect * bounceIntensity * transitionFactor;
  
  // Add audio reactivity to the curve - acts like an audio wave
  // IMPROVED TRANSITION: Blend between idle wave and audio reactive wave
  float curveIntensity = mix(idleWaveHeight, 0.05 + waveIntensity * (bassPulse + kickPulse * 0.7), transitionFactor);
  float curveSpeed = speed;
  
  // Main curve that acts like an audio wave
  float curve = curveIntensity * sin((6.25 * p.x) + (curveSpeed * iTime));
  
  // Add kick ripple effect - more subtle
  float ripple = rippleIntensity * kickRipple(p, kickEnergy, mod(iTime, 10.0)) * transitionFactor;
  
  // IMPROVED TRANSITION: Audio wave intensity tied to transition factor
  float audioWave = mix(
    0.0, // No distortion when idle
    (0.1 * sin(p.x * 20.0 * waveComplexity) * bassPulse + 
     0.08 * sin(p.x * 30.0 * waveComplexity) * midPulse + 
     0.05 * sin(p.x * 50.0 * waveComplexity) * highPulse) / straightnessFactor,
    transitionFactor
  );
  
  // Line A (Bass/Kick) - dedicated to kick visualization
  float lineAFreq = 40.0 * waveComplexity + 80.0 * bassPulse + 90.0 * kickPulse;
  float lineASpeed = 1.5 * speed + 6.0 * bassPulse + 6.0 * kickPulse;
  
  // IMPROVED TRANSITION: Blend between idle and reactive wave
  float lineAWave = mix(
    idleWave,
    (0.01 + 0.05 * bassPulse + 0.1 * kickPulse) / straightnessFactor,
    transitionFactor
  );
  
  // More subtle kick wave effect
  float kickWaveEffect = 0.0;
  if (kickEnergy > 0.1) {
    // Create a traveling wave distortion when kick hits - more subtle
    kickWaveEffect = kickEnergy * 0.3 * sin(15.0 * (p.x - iTime * 0.5)) * transitionFactor;
  }
  
  // Apply bass effect with moderation
  float lineAOffset = bassPulse * 0.3 * sin(p.x * 10.0 - iTime * 2.0) + kickWaveEffect * 0.7;
  
  // IMPROVED TRANSITION: Blend idle position with reactive position
  float lineAY = 0.5; // Center position
  float lineAActive = lineAY + curve + audioWave + lineAWave * sin((lineAFreq * p.x) + (-lineASpeed * iTime)) + lineAOffset - bounce;
  float lineAIdle = lineAY + idleWave;
  
  // Blend between idle and active positions
  float lineAAnim = mix(lineAIdle, lineAActive, transitionFactor);
  
  // Adjust line thickness with kick energy - more moderate
  float lineAThickness = lineThickness * (1.0 + bassPulse * 0.4 + kickPulse * 0.8);
  float lineADist = distance(p.y, lineAAnim) * (2.0 / lineAThickness);
  float lineAShape = smootherstep(1.0 - clamp(lineADist, 0.0, 1.0), 1.0, 0.99);
  
  // More subtle color enhancement
  vec3 kickColor = vec3(1.0, 0.7, 0.3); // Bright orange-yellow
  vec3 enhancedColor1In = mix(color1In, kickColor, kickEnergy * 0.6 * transitionFactor);
  vec3 enhancedColor1Out = mix(color1Out, vec3(1.0, 0.5, 0.0), kickEnergy * 0.4 * transitionFactor);
  vec3 lineACol = (1.0 - lineAShape) * vec3(mix(enhancedColor1In, enhancedColor1Out, lineAShape));
  
  // Ball A - follows line A exactly - more moderate growth on kicks
  float ballASize = 0.5 + 0.4 * bassPulse + kickEnergy * 1.2 * transitionFactor;
  float ballAX = 0.2 + 0.1 * sin(iTime * 0.2 * speed) * midPulse;
  float ballADist = distance(p, vec2(ballAX, lineAAnim));
  float ballAShape = smootherstep(1.0 - clamp(ballADist * ballASize, 0.0, 1.0), 1.0, 0.99);
  vec3 ballACol = (1.0 - ballAShape) * vec3(mix(enhancedColor1In, enhancedColor1Out, ballAShape)) * mix(1.0, ballVisibility, transitionFactor);
  
  // Line B (Mid) - reacts to mid frequencies and slightly to kicks
  float lineBFreq = 50.0 * waveComplexity + 100.0 * midPulse;
  float lineBSpeed = 2.0 * speed + 8.0 * midPulse;
  
  // IMPROVED TRANSITION: Blend between idle and reactive wave
  float lineBWave = mix(
    idleWave * 0.8, // Slightly different idle wave
    (0.01 + 0.05 * midPulse) / straightnessFactor,
    transitionFactor
  );
  
  // Apply mid-frequency effect with minimal kick influence
  float lineBOffset = midPulse * 0.2 * sin(p.x * 15.0 - iTime * 1.5) + kickEnergy * 0.1 * sin(p.x * 25.0 - iTime * 3.0) * transitionFactor;
  
  // IMPROVED TRANSITION: Blend idle position with reactive position
  float lineBY = 0.5; // Center position
  float lineBActive = lineBY + curve - audioWave + lineBWave * sin((lineBFreq * p.x) + (lineBSpeed * iTime)) * sin(lineBSpeed * iTime) + lineBOffset - bounce * 0.5;
  float lineBIdle = lineBY + idleWave * 0.8;
  
  // Blend between idle and active positions
  float lineBAnim = mix(lineBIdle, lineBActive, transitionFactor);
  
  // Adjust line thickness with mid response and minimal kick influence
  float lineBThickness = lineThickness * (1.0 + midPulse * 0.3 + kickEnergy * 0.3 * transitionFactor);
  float lineBDist = distance(p.y, lineBAnim) * (2.0 / lineBThickness);
  float lineBShape = smootherstep(1.0 - clamp(lineBDist, 0.0, 1.0), 1.0, 0.99);
  
  // Slightly enhance mid colors with kick
  vec3 enhancedColor2In = mix(color2In, vec3(1.0, 0.5, 0.5), kickEnergy * 0.3 * transitionFactor);
  vec3 lineBCol = (1.0 - lineBShape) * vec3(mix(enhancedColor2In, color2Out, lineBShape));
  
  // Ball B - follows line B exactly with minimal kick influence
  float ballBSize = 0.5 + 0.4 * highPulse + kickEnergy * 0.3 * transitionFactor;
  float ballBX = 0.8 - 0.1 * sin(iTime * 0.3 * speed) * midPulse;
  float ballBDist = distance(p, vec2(ballBX, lineBAnim));
  float ballBShape = smootherstep(1.0 - clamp(ballBDist * ballBSize, 0.0, 1.0), 1.0, 0.99);
  vec3 ballBCol = (1.0 - ballBShape) * vec3(mix(enhancedColor2In, color2Out, ballBShape)) * mix(1.0, ballVisibility, transitionFactor);
  
  // Line C (High) - minimal kick influence
  float lineCFreq = 60.0 * waveComplexity + 120.0 * highPulse;
  float lineCSpeed = 2.5 * speed + 10.0 * highPulse;
  
  // IMPROVED TRANSITION: Blend between idle and reactive wave
  float lineCWave = mix(
    idleWave * 1.2, // Different idle wave
    (0.01 + 0.05 * highPulse) / straightnessFactor,
    transitionFactor
  );
  
  // Apply high-frequency effect with minimal kick influence
  float lineCOffset = highPulse * 0.15 * sin(p.x * 20.0 - iTime * 1.0);
  
  // IMPROVED TRANSITION: Blend idle position with reactive position
  float lineCY = 0.5; // Center position
  float lineCActive = lineCY + curve * 0.7 - audioWave * 0.5 + lineCWave * sin((lineCFreq * p.x) + (lineCSpeed * iTime)) * sin(lineCSpeed * (iTime + 0.1)) + lineCOffset - bounce * 0.3;
  float lineCIdle = lineCY + idleWave * 1.2;
  
  // Blend between idle and active positions
  float lineCAnim = mix(lineCIdle, lineCActive, transitionFactor);
  
  // Adjust line thickness with high response and minimal kick influence
  float lineCThickness = lineThickness * (1.0 + highPulse * 0.2 + kickEnergy * 0.1 * transitionFactor);
  float lineCDist = distance(p.y, lineCAnim) * (2.0 / lineCThickness);
  float lineCShape = smootherstep(1.0 - clamp(lineCDist, 0.0, 1.0), 1.0, 0.99);
  vec3 lineCCol = (1.0 - lineCShape) * vec3(mix(color3In, color3Out, lineCShape));
  
  // Ball C - follows line C exactly with minimal kick influence
  float ballCSize = 0.5 + 0.4 * highPulse + kickEnergy * 0.1 * transitionFactor;
  float ballCX = 0.5 + 0.15 * sin(iTime * 0.4 * speed) * highPulse;
  float ballCDist = distance(p, vec2(ballCX, lineCAnim));
  float ballCShape = smootherstep(1.0 - clamp(ballCDist * ballCSize, 0.0, 1.0), 1.0, 0.99);
  vec3 ballCCol = (1.0 - ballCShape) * vec3(mix(color3In, color3Out, ballCShape)) * mix(1.0, ballVisibility, transitionFactor);
  
  // Add subtle kick flash to background
  bgCol = mix(bgCol, mix(bgCol, vec3(1.0), 0.2), kickEnergy * 0.4 * transitionFactor);
  
  // Add ripple effect - more subtle
  vec3 rippleCol = vec3(1.0, 0.8, 0.4) * ripple * transitionFactor;
  
  // Final color
  vec3 fcolor = bgCol + lineACol + lineBCol + lineCCol + ballACol + ballBCol + ballCCol + rippleCol;
  
  fragColor = vec4(fcolor, 1.0);
}

void main() {
  vec2 fragCoord = vUv * iResolution;
  vec4 fragColor;
  mainImage(fragColor, fragCoord);
  gl_FragColor = fragColor;
}`

type Rgb = [number, number, number]

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function toRgb(hex: string, fallback: Rgb): Rgb {
  let h = (hex || '').trim().replace('#', '')
  if (h.length === 3) h = h.replace(/./g, '$&$&')
  const n = parseInt(h.slice(0, 6), 16)
  if (h.length < 6 || Number.isNaN(n)) return fallback
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const css = (c: Rgb, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`

// Frequency bands, as bin ranges of a 1024-point analyser.
const BANDS: [number, number][] = [
  [1, 4],
  [4, 9],
  [9, 20],
  [20, 40],
  [40, 80],
  [80, 160],
  [160, 300],
  [300, 500],
]
const HISTORY = 4
const KICK_THRESHOLD = 0.05
const KICK_SENSITIVITY = 2
const KICK_DECAY = 0.8

type Live = {
  rgb: Record<'bgDown' | 'bgUp' | 'c1In' | 'c1Out' | 'c2In' | 'c2Out' | 'c3In' | 'c3Out', Rgb>
  n: Record<
    | 'speed'
    | 'idleSpeed'
    | 'bassReactivity'
    | 'midReactivity'
    | 'highReactivity'
    | 'kickReactivity'
    | 'bounceIntensity'
    | 'rippleIntensity'
    | 'waveIntensity'
    | 'waveComplexity'
    | 'lineThickness'
    | 'lineStraightness'
    | 'idleWaveHeight'
    | 'transitionSpeed',
    number
  >
}

type Bus = {
  playing: boolean
  simulated: boolean
  analyser: AnalyserNode | null
  data: Uint8Array | null
}

/** Beat detection and smoothing: the levels the picture reacts to. */
function createAnalysis() {
  const a = {
    low: 0,
    mid: 0,
    high: 0,
    kick: 0,
    kicked: false,
    impact: 0,
    lastKick: 0,
    interval: 0,
    beatTime: 0,
    phase: 0,
    bounce: 0,
  }
  const bands = new Array<number>(BANDS.length).fill(0)
  const history: number[][] = BANDS.map(() => [])

  const weighted = (data: Uint8Array, start: number, end: number) => {
    let sum = 0
    let peak = 0
    let count = 0
    for (let i = start; i < Math.min(end, data.length); i++) {
      const v = data[i] / 255
      peak = Math.max(peak, v)
      sum += Math.pow(v, 1.5)
      count++
    }
    return count ? (sum / count) * 0.7 + peak * 0.3 : 0
  }

  const step = (bus: Bus, dt: number, now: number, clock: number) => {
    const f = dt * 60
    if (bus.playing && bus.analyser && bus.data && !bus.simulated) {
      bus.analyser.getByteFrequencyData(bus.data as Uint8Array<ArrayBuffer>)
      BANDS.forEach(([start, end], i) => {
        bands[i] = weighted(bus.data as Uint8Array, start, end)
        history[i].unshift(bands[i])
        if (history[i].length > HISTORY) history[i].pop()
      })
    } else if (bus.playing) {
      // Built-in beat: a kick every half second, with moving mids and highs.
      const phase = (clock * 2) % 1
      const kick = Math.exp(-phase * 7)
      bands.fill(0)
      bands[1] = 0.12 + 0.7 * kick
      bands[2] = 0.15 + 0.35 * kick
      bands[3] = 0.25 + 0.15 * Math.sin(clock * 1.7)
      bands[4] = 0.25 + 0.18 * Math.sin(clock * 2.3 + 1)
      bands[5] = 0.2 + 0.12 * Math.sin(clock * 3.1)
      bands[6] = 0.18 + 0.1 * Math.sin(clock * 4.3 + 2)
      bands[7] = 0.12 + 0.08 * Math.sin(clock * 5.7)
      BANDS.forEach((_, i) => {
        history[i].unshift(bands[i])
        if (history[i].length > HISTORY) history[i].pop()
      })
    } else {
      bands.fill(0)
      history.forEach((h) => (h.length = 0))
    }

    if (!bus.playing) {
      a.low = a.mid = a.high = a.kick = a.bounce = 0
      a.kicked = false
      a.impact = 0
      return a
    }

    const kickAvg = bands[1]
    const past = history[1].slice(1)
    const recent = past.reduce((s, v) => s + v, 0) / (past.length || 1)
    const jump = kickAvg - recent
    const hit = jump > KICK_THRESHOLD * 1.2 && kickAvg > 0.15 && (!a.kicked || now - a.lastKick > 150)
    if (hit) {
      a.kicked = true
      a.kick = Math.min(1, kickAvg * KICK_SENSITIVITY)
      a.impact = 10
      if (a.lastKick > 0) {
        const gap = now - a.lastKick
        if (gap > 200 && gap < 2000) a.interval = a.interval * 0.7 + gap * 0.3
      }
      a.lastKick = now
      a.beatTime = 0
    } else {
      a.kick *= Math.pow(KICK_DECAY, f)
      if (a.kick < 0.05) a.kicked = false
      if (a.impact > 0) a.impact = Math.max(0, a.impact - f)
    }
    if (a.interval > 0) {
      a.beatTime += dt * 1000
      a.phase = (a.beatTime % a.interval) / a.interval
    }
    a.bounce = (a.impact > 0 ? Math.pow(a.impact / 10, 0.6) * 0.03 : 0) + a.kick * 0.025

    const bass = (bands[1] * 1.2 + bands[2]) / 2.2
    const mid = (bands[3] + bands[4]) / 2
    const high = (bands[5] + bands[6] + bands[7]) / 3
    const k = (x: number) => Math.pow(x, f)
    a.low = bass > a.low * 1.1 ? a.low * k(0.3) + bass * (1 - k(0.3)) : a.low * k(0.85) + bass * (1 - k(0.85))
    a.mid = mid > a.mid * 1.1 ? a.mid * k(0.4) + mid * (1 - k(0.4)) : a.mid * k(0.8) + mid * (1 - k(0.8))
    a.high = high > a.high * 1.05 ? a.high * k(0.5) + high * (1 - k(0.5)) : a.high * k(0.8) + high * (1 - k(0.8))
    a.low = Math.max(a.low, a.kick * 0.6)
    return a
  }
  return step
}

export function AudioWaves({
  src,
  controls = true,
  backgroundBottom = '#28140a',
  backgroundTop = '#140a05',
  bassColor = '#ffc800',
  bassColorEdge = '#ff6400',
  midColor = '#ff6464',
  midColorEdge = '#c83232',
  highColor = '#ff9632',
  highColorEdge = '#c86400',
  speed = 1,
  idleSpeed = 0.1,
  bassReactivity = 0.4,
  midReactivity = 0.5,
  highReactivity = 0.4,
  kickReactivity = 0.6,
  bounceIntensity = 0.15,
  rippleIntensity = 0.25,
  waveIntensity = 0.08,
  waveComplexity = 2.2,
  lineThickness = 1.8,
  lineStraightness = 2.53,
  idleWaveHeight = 0.01,
  transitionSpeed = 0.03,
  className,
  style,
  children,
  ...props
}: AudioWavesProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const glRef = useRef<HTMLCanvasElement>(null)
  const flatRef = useRef<HTMLCanvasElement>(null)
  const toggleRef = useRef<VoidFunction>(() => undefined)
  const wakeRef = useRef<VoidFunction>(() => undefined)
  const bus = useRef<Bus>({ playing: false, simulated: true, analyser: null, data: null })
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  const live: Live = {
    rgb: {
      bgDown: toRgb(backgroundBottom, [0.16, 0.08, 0.04]),
      bgUp: toRgb(backgroundTop, [0.08, 0.04, 0.02]),
      c1In: toRgb(bassColor, [1, 0.78, 0]),
      c1Out: toRgb(bassColorEdge, [1, 0.39, 0]),
      c2In: toRgb(midColor, [1, 0.39, 0.39]),
      c2Out: toRgb(midColorEdge, [0.78, 0.2, 0.2]),
      c3In: toRgb(highColor, [1, 0.59, 0.2]),
      c3Out: toRgb(highColorEdge, [0.78, 0.39, 0]),
    },
    n: { speed, idleSpeed, bassReactivity, midReactivity, highReactivity, kickReactivity, bounceIntensity, rippleIntensity, waveIntensity, waveComplexity, lineThickness, lineStraightness, idleWaveHeight, transitionSpeed },
  }
  const liveRef = useRef(live)
  useEffect(() => {
    liveRef.current = live
    wakeRef.current()
  })

  // The track: one audio element, listened to through an analyser once it is played.
  useEffect(() => {
    const b = bus.current
    b.playing = false
    b.analyser = null
    b.data = null
    if (!src) {
      b.simulated = true
      toggleRef.current = () => {
        b.playing = !b.playing
        setPlaying(b.playing)
        wakeRef.current()
      }
      return () => {
        b.playing = false
        setPlaying(false)
        toggleRef.current = () => undefined
      }
    }
    b.simulated = false
    const audio = new Audio()
    audio.crossOrigin = 'anonymous'
    audio.preload = 'auto'
    audio.loop = true
    audio.src = src
    let context: AudioContext | null = null
    let listening = true
    // A file that cannot be listened to across origins still plays; the picture then follows the built-in beat.
    audio.addEventListener('error', () => {
      if (audio.crossOrigin) {
        listening = false
        audio.removeAttribute('crossorigin')
        audio.src = src
        audio.load()
      } else setFailed(true)
    })
    const stop = () => {
      audio.pause()
      b.playing = false
      setPlaying(false)
    }
    toggleRef.current = async () => {
      if (b.playing) {
        stop()
        return
      }
      if (listening && !context) {
        try {
          context = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
          const analyser = context.createAnalyser()
          analyser.fftSize = 1024
          context.createMediaElementSource(audio).connect(analyser)
          analyser.connect(context.destination)
          b.analyser = analyser
          b.data = new Uint8Array(analyser.frequencyBinCount)
        } catch {
          context = null
        }
      }
      b.simulated = !b.analyser
      try {
        await context?.resume()
        await audio.play()
        b.playing = true
        setPlaying(true)
        wakeRef.current()
      } catch {
        setFailed(true)
      }
    }
    return () => {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      void context?.close()
      b.playing = false
      b.analyser = null
      b.data = null
      setPlaying(false)
      setFailed(false)
      toggleRef.current = () => undefined
    }
  }, [src])

  useEffect(() => {
    const root = rootRef.current
    const canvas = glRef.current
    const flat = flatRef.current
    if (!root || !canvas || !flat) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const analyse = createAnalysis()
    let W = 1
    let H = 1
    let raf = 0
    let last = 0
    let visible = true
    let clock = 0
    let idle = 0
    let transition = 0
    let ctx2d: CanvasRenderingContext2D | null = null

    // WebGL first; without it, Canvas 2D.
    let gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }) as WebGLRenderingContext | null
    let program: WebGLProgram | null = null
    const locations: Record<string, WebGLUniformLocation | null> = {}
    if (gl) {
      const build = (type: number, source: string) => {
        const shader = gl!.createShader(type)
        if (!shader) return null
        gl!.shaderSource(shader, source)
        gl!.compileShader(shader)
        return gl!.getShaderParameter(shader, gl!.COMPILE_STATUS) ? shader : null
      }
      const vs = build(gl.VERTEX_SHADER, VERTEX)
      const fs = build(gl.FRAGMENT_SHADER, FRAGMENT)
      const p = gl.createProgram()
      if (vs && fs && p) {
        gl.attachShader(p, vs)
        gl.attachShader(p, fs)
        gl.bindAttribLocation(p, 0, 'position')
        gl.linkProgram(p)
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) program = p
      }
      if (program) {
        gl.useProgram(program)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      } else gl = null
    }
    if (!gl) {
      canvas.style.display = 'none'
      flat.style.display = 'block'
      ctx2d = flat.getContext('2d')
    }

    const uniform = (name: string) => {
      if (!(name in locations)) locations[name] = gl!.getUniformLocation(program!, name)
      return locations[name]
    }
    const f1 = (name: string, v: number) => gl!.uniform1f(uniform(name), v)
    const f3 = (name: string, c: Rgb) => gl!.uniform3f(uniform(name), c[0], c[1], c[2])

    const drawGl = (a: ReturnType<ReturnType<typeof createAnalysis>>) => {
      const g = gl!
      const s = liveRef.current
      g.viewport(0, 0, canvas.width, canvas.height)
      g.uniform2f(uniform('iResolution'), canvas.width, canvas.height)
      g.uniform2f(uniform('iMouse'), 0.5, 0.5)
      g.uniform1i(uniform('isPlaying'), bus.current.playing ? 1 : 0)
      f1('iTime', clock)
      f1('idleAnimation', idle)
      f1('transitionFactor', transition)
      f1('lowFreq', a.low)
      f1('midFreq', a.mid)
      f1('highFreq', a.high)
      f1('kickEnergy', a.kick)
      f1('beatPhase', a.phase)
      f1('bounceEffect', a.bounce)
      f1('baseSpeed', s.n.speed)
      f1('idleSpeed', s.n.idleSpeed)
      f1('bassReactivity', s.n.bassReactivity)
      f1('midReactivity', s.n.midReactivity)
      f1('highReactivity', s.n.highReactivity)
      f1('kickReactivity', s.n.kickReactivity)
      f1('bounceIntensity', s.n.bounceIntensity)
      f1('rippleIntensity', s.n.rippleIntensity)
      f1('waveIntensity', s.n.waveIntensity)
      f1('waveComplexity', s.n.waveComplexity)
      f1('lineThickness', s.n.lineThickness)
      f1('lineStraightness', s.n.lineStraightness)
      f1('idleWaveHeight', s.n.idleWaveHeight)
      f3('bgColorDown', s.rgb.bgDown)
      f3('bgColorUp', s.rgb.bgUp)
      f3('color1In', s.rgb.c1In)
      f3('color1Out', s.rgb.c1Out)
      f3('color2In', s.rgb.c2In)
      f3('color2Out', s.rgb.c2Out)
      f3('color3In', s.rgb.c3In)
      f3('color3Out', s.rgb.c3Out)
      g.drawArrays(g.TRIANGLES, 0, 3)
    }

    // The same three lines in Canvas 2D, from the same formulas as the shader.
    const drawFlat = (a: ReturnType<ReturnType<typeof createAnalysis>>) => {
      const c = ctx2d
      if (!c) return
      const s = liveRef.current
      const n = s.n
      const t = clock
      const tf = transition
      const sp = lerp(n.idleSpeed, n.speed, tf)
      const straight = lerp(1, n.lineStraightness, tf)
      const bass = a.low * a.low * n.bassReactivity * tf
      const mid = a.mid * a.mid * n.midReactivity * tf
      const high = a.high * a.high * n.highReactivity * tf
      const kickP = a.kick * a.kick * n.kickReactivity * 1.5 * tf
      const bounce = a.bounce * n.bounceIntensity * tf
      const curveHeight = lerp(n.idleWaveHeight, 0.05 + n.waveIntensity * (bass + kickP * 0.7), tf)
      const wc = n.waveComplexity
      const idleAt = (x: number) => n.idleWaveHeight * Math.sin(x * 5 + idle * 0.2)
      const curve = (x: number) => curveHeight * Math.sin(6.25 * x + sp * t)
      const audioWave = (x: number) => lerp(0, (0.1 * Math.sin(x * 20 * wc) * bass + 0.08 * Math.sin(x * 30 * wc) * mid + 0.05 * Math.sin(x * 50 * wc) * high) / straight, tf)
      const lineA = (x: number) => {
        const freq = 40 * wc + 80 * bass + 90 * kickP
        const spd = 1.5 * sp + 6 * bass + 6 * kickP
        const wave = lerp(idleAt(x), (0.01 + 0.05 * bass + 0.1 * kickP) / straight, tf)
        const kickWave = a.kick > 0.1 ? a.kick * 0.3 * Math.sin(15 * (x - t * 0.5)) * tf : 0
        const offset = bass * 0.3 * Math.sin(x * 10 - t * 2) + kickWave * 0.7
        const active = 0.5 + curve(x) + audioWave(x) + wave * Math.sin(freq * x - spd * t) + offset - bounce
        return lerp(0.5 + idleAt(x), active, tf)
      }
      const lineB = (x: number) => {
        const freq = 50 * wc + 100 * mid
        const spd = 2 * sp + 8 * mid
        const wave = lerp(idleAt(x) * 0.8, (0.01 + 0.05 * mid) / straight, tf)
        const offset = mid * 0.2 * Math.sin(x * 15 - t * 1.5) + a.kick * 0.1 * Math.sin(x * 25 - t * 3) * tf
        const active = 0.5 + curve(x) - audioWave(x) + wave * Math.sin(freq * x + spd * t) * Math.sin(spd * t) + offset - bounce * 0.5
        return lerp(0.5 + idleAt(x) * 0.8, active, tf)
      }
      const lineC = (x: number) => {
        const freq = 60 * wc + 120 * high
        const spd = 2.5 * sp + 10 * high
        const wave = lerp(idleAt(x) * 1.2, (0.01 + 0.05 * high) / straight, tf)
        const offset = high * 0.15 * Math.sin(x * 20 - t)
        const active = 0.5 + curve(x) * 0.7 - audioWave(x) * 0.5 + wave * Math.sin(freq * x + spd * t) * Math.sin(spd * (t + 0.1)) + offset - bounce * 0.3
        return lerp(0.5 + idleAt(x) * 1.2, active, tf)
      }

      c.setTransform(1, 0, 0, 1, 0, 0)
      c.globalCompositeOperation = 'source-over'
      const bg = c.createLinearGradient(0, H, 0, H / 2)
      bg.addColorStop(0, css(s.rgb.bgDown))
      bg.addColorStop(1, css(s.rgb.bgUp))
      c.fillStyle = bg
      c.fillRect(0, 0, W, H)
      const flash = a.kick * 0.4 * tf * 0.2
      if (flash > 0.002) {
        c.fillStyle = `rgba(255,255,255,${flash})`
        c.fillRect(0, 0, W, H)
      }
      c.globalCompositeOperation = 'lighter'
      const ripple = n.rippleIntensity * a.kick * tf
      if (ripple > 0.01) {
        const radius = (a.kick * 1.2 * (clock % 10) * 0.2 + 0.05) * Math.min(W, H)
        c.strokeStyle = `rgba(255,204,102,${Math.min(0.5, ripple * 0.7)})`
        c.lineWidth = Math.max(2, H * 0.012)
        c.beginPath()
        c.arc(W / 2, H / 2, radius, 0, Math.PI * 2)
        c.stroke()
      }
      const lines: [(x: number) => number, Rgb, Rgb, number, number, number][] = [
        [lineA, s.rgb.c1In, s.rgb.c1Out, 1 + bass * 0.4 + kickP * 0.8, 0.2, 0.5 + 0.4 * bass + a.kick * 1.2 * tf],
        [lineB, s.rgb.c2In, s.rgb.c2Out, 1 + mid * 0.3 + a.kick * 0.3 * tf, 0.8, 0.5 + 0.4 * high + a.kick * 0.3 * tf],
        [lineC, s.rgb.c3In, s.rgb.c3Out, 1 + high * 0.2 + a.kick * 0.1 * tf, 0.5, 0.5 + 0.4 * high + a.kick * 0.1 * tf],
      ]
      for (const [fn, inner, outer, thick, ballX, ballSize] of lines) {
        const core = Math.max(1.5, H * 0.0045 * n.lineThickness * thick)
        for (const [pass, colour, width, alpha] of [
          [0, outer, core * 4, 0.28],
          [1, inner, core, 1],
        ] as [number, Rgb, number, number][]) {
          c.strokeStyle = css(colour, alpha)
          c.lineWidth = width
          c.lineJoin = 'round'
          c.beginPath()
          for (let px = 0; px <= W + 3; px += 3) {
            const y = (1 - fn(px / W)) * H
            if (px === 0) c.moveTo(px, y)
            else c.lineTo(px, y)
          }
          c.stroke()
          void pass
        }
        const bx = ballX * W
        const by = (1 - fn(ballX)) * H
        const r = Math.max(4, (W * 0.012) / ballSize)
        const glow = c.createRadialGradient(bx, by, 0, bx, by, r * 3)
        glow.addColorStop(0, css(inner, 0.95))
        glow.addColorStop(0.35, css(outer, 0.45))
        glow.addColorStop(1, css(outer, 0))
        c.fillStyle = glow
        c.beginPath()
        c.arc(bx, by, r * 3, 0, Math.PI * 2)
        c.fill()
      }
      c.globalCompositeOperation = 'source-over'
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 1 / 60
      last = now
      const s = liveRef.current
      if (!reduce) {
        clock += dt * 0.6
        idle += dt * 0.6
      }
      const rate = s.n.transitionSpeed * dt * 60
      transition = clamp(transition + (bus.current.playing ? rate : -rate), 0, 1)
      const a = analyse(bus.current, dt, now, clock)
      if (gl) drawGl(a)
      else drawFlat(a)
      if (!reduce || bus.current.playing || transition > 0) raf = requestAnimationFrame(frame)
      else last = 0
    }
    const wake = () => {
      if (raf || !visible || document.hidden) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    wakeRef.current = wake

    const resize = () => {
      W = Math.max(1, root.clientWidth)
      H = Math.max(1, root.clientHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, gl ? 1.5 : 1.25)
      const target = gl ? canvas : flat
      target.width = Math.round(W * dpr)
      target.height = Math.round(H * dpr)
      if (!gl && ctx2d) ctx2d.scale(dpr, dpr)
      wake()
    }
    const resizer = new ResizeObserver(resize)
    resizer.observe(root)
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      wake()
    })
    view.observe(root)
    document.addEventListener('visibilitychange', wake)
    resize()

    return () => {
      wakeRef.current = () => undefined
      cancelAnimationFrame(raf)
      resizer.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', wake)
      if (gl && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return (
    <div {...props} ref={rootRef} style={{ background: backgroundBottom, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={glRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      <canvas ref={flatRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full" />
      {children}
      {controls && (
        <button
          type="button"
          onClick={() => toggleRef.current()}
          disabled={failed}
          aria-pressed={playing}
          className="absolute bottom-4 left-4 z-10 rounded-full border border-white/40 bg-white/15 px-4 py-2 text-xs font-medium tracking-widest text-white uppercase backdrop-blur transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
        >
          {failed ? 'No audio' : playing ? 'Stop' : 'Play'}
        </button>
      )}
    </div>
  )
}
