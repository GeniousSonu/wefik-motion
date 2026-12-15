/** Shared spring presets, so every Wefik Motion component moves the same way. */
export const springs = {
  snap: { type: 'spring', stiffness: 500, damping: 32 },
  fold: { type: 'spring', stiffness: 220, damping: 24 },
  drift: { type: 'spring', stiffness: 80, damping: 20 },
} as const
