'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

// One tool a page, so each page loads only its own.
const tools: Record<string, ComponentType> = {
  'easing-editor': dynamic(() => import('./EasingEditor').then((file) => file.EasingEditor)),
  'gradient-maker': dynamic(() => import('./GradientMaker').then((file) => file.GradientMaker)),
  'shadow-maker': dynamic(() => import('./ShadowMaker').then((file) => file.ShadowMaker)),
  'fluid-type': dynamic(() => import('./FluidType').then((file) => file.FluidType)),
  'contrast-checker': dynamic(() => import('./ContrastChecker').then((file) => file.ContrastChecker)),
  'palette-maker': dynamic(() => import('./PaletteMaker').then((file) => file.PaletteMaker)),
  'blob-maker': dynamic(() => import('./BlobMaker').then((file) => file.BlobMaker)),
}

export function Tool({ name }: { name: string }) {
  const Chosen = tools[name]
  return <Chosen />
}
