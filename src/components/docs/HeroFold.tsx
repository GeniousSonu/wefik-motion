'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'

/** The two folded faces of the Wefik mark, hinging as the pointer crosses the page. */
export function HeroFold({ className = 'w-full max-w-md' }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const motionSafe = useMotionSafe()
  const finePointer = useFinePointer()

  useEffect(() => {
    if (!motionSafe || !finePointer) return
    const element = svg.current!
    const follow = (event: PointerEvent) => {
      const across = event.clientX / window.innerWidth - 0.5
      element.style.setProperty('--fold', `${Math.round(across * 70)}deg`)
    }
    window.addEventListener('pointermove', follow, { passive: true })
    return () => {
      window.removeEventListener('pointermove', follow)
      element.style.removeProperty('--fold')
    }
  }, [motionSafe, finePointer])

  const face = 'origin-center transition-transform duration-300 ease-out [transform-box:fill-box]'

  return (
    <svg ref={svg} aria-hidden="true" viewBox="0 0 650 380" className={`${className} [perspective:900px]`}>
      <path d="M8 12 Q14 0 26 8 L488 373 L314 274 L152 360 Q138 364 133 350 Z" fill="#a3e635" className={face} style={{ transform: 'rotateY(var(--fold, 0deg))' }} />
      <path d="M632 3 Q646 6 645 20 L511 350 Q504 364 488 358 L282 186 Z" fill="#4f7318" className={face} style={{ transform: 'rotateY(calc(var(--fold, 0deg) * -1))' }} />
    </svg>
  )
}
