'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

type Demo = ComponentType<Record<string, unknown>>

// Loaded on demand, so one component page does not download every effect.
const load = (loader: () => Promise<{ default: ComponentType<never> }>) => dynamic(loader as () => Promise<{ default: Demo }>)

// Each demo receives the playground's current control values as props.
export const demos: Record<string, Demo> = {
  'magnetic-button': load(() => import('./magnetic-button/demo')),
  'liquid-metal-button': load(() => import('./liquid-metal-button/demo')),
  'push-button': load(() => import('./push-button/demo')),
  'text-scramble': load(() => import('./text-scramble/demo')),
  'character-reveal': load(() => import('./character-reveal/demo')),
  'animated-counter': load(() => import('./animated-counter/demo')),
  'cursor-spotlight': load(() => import('./cursor-spotlight/demo')),
  'tilt-card': load(() => import('./tilt-card/demo')),
  'glass-dock': load(() => import('./glass-dock/demo')),
  'aurora-background': load(() => import('./aurora-background/demo')),
  'image-trail': load(() => import('./image-trail/demo')),
  'image-dissolve': load(() => import('./image-dissolve/demo')),
  'color-picker': load(() => import('./color-picker/demo')),
  'glass-card': load(() => import('./glass-card/demo')),
  'glass-slider': load(() => import('./glass-slider/demo')),
  'glow-button': load(() => import('./glow-button/demo')),
  'orbit-button': load(() => import('./orbit-button/demo')),
  'sheen-button': load(() => import('./sheen-button/demo')),
  'roll-button': load(() => import('./roll-button/demo')),
  'spotlight-button': load(() => import('./spotlight-button/demo')),
  'typewriter-text': load(() => import('./typewriter-text/demo')),
  'shimmer-text': load(() => import('./shimmer-text/demo')),
  'word-rotate': load(() => import('./word-rotate/demo')),
  'wave-text': load(() => import('./wave-text/demo')),
  'glitch-text': load(() => import('./glitch-text/demo')),
  'gooey-loader': load(() => import('./gooey-loader/demo')),
  'cube-loader': load(() => import('./cube-loader/demo')),
  'helix-loader': load(() => import('./helix-loader/demo')),
  'ring-loader': load(() => import('./ring-loader/demo')),
  'radar-loader': load(() => import('./radar-loader/demo')),
  'liquid-text-loader': load(() => import('./liquid-text-loader/demo')),
  'slot-text-loader': load(() => import('./slot-text-loader/demo')),
  'focus-pull-loader': load(() => import('./focus-pull-loader/demo')),
  'shimmer-loader': load(() => import('./shimmer-loader/demo')),
  'click-ripple': load(() => import('./click-ripple/demo')),
  'click-burst': load(() => import('./click-burst/demo')),
  'click-confetti': load(() => import('./click-confetti/demo')),
  'click-float': load(() => import('./click-float/demo')),
  'chevron-button': load(() => import('./chevron-button/demo')),
  'chrome-button': load(() => import('./chrome-button/demo')),
  'glass-button': load(() => import('./glass-button/demo')),
  'glass-search': load(() => import('./glass-search/demo')),
  'glass-icons': load(() => import('./glass-icons/demo')),
  'glass-switch': load(() => import('./glass-switch/demo')),
  'step-slider': load(() => import('./step-slider/demo')),
  'liquid-slider': load(() => import('./liquid-slider/demo')),
  'elastic-slider': load(() => import('./elastic-slider/demo')),
  'dial-slider': load(() => import('./dial-slider/demo')),
  'dual-range': load(() => import('./dual-range/demo')),
  'waveform-slider': load(() => import('./waveform-slider/demo')),
  'level-slider': load(() => import('./level-slider/demo')),
}
