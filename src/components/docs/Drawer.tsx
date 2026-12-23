'use client'

import { useRef } from 'react'
import { Icon } from './icons'

export const drawerButton = 'grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-raised hover:text-fg'

/** An icon button that slides a panel in from one side. A native modal dialog gives focus trapping and Escape. */
export function Drawer({
  trigger,
  icon,
  label,
  closeLabel,
  side,
  children,
}: {
  trigger: string
  icon: 'menu' | 'panel'
  label: string
  closeLabel: string
  side: 'left' | 'right'
  children: React.ReactNode
}) {
  const drawer = useRef<HTMLDialogElement>(null)
  const close = () => drawer.current?.close()

  return (
    <>
      <button type="button" aria-label={trigger} onClick={() => drawer.current?.showModal()} className={icon === 'panel' ? `${drawerButton} flex! w-auto! items-center gap-2 px-3 text-sm` : drawerButton}>
        <Icon name={icon} />
        {icon === 'panel' && <span aria-hidden="true">{trigger}</span>}
      </button>
      <dialog
        ref={drawer}
        aria-label={label}
        // A tap on the backdrop, or on any link inside, puts the panel away.
        onClick={(event) => (event.target === drawer.current || (event.target as Element).closest('a')) && close()}
        className={`drawer no-scrollbar m-0 h-dvh max-h-none w-72 max-w-[85vw] border-border bg-bg p-0 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-sm ${side === 'left' ? 'drawer-left border-r' : 'drawer-right ml-auto border-l'}`}
      >
        {/* Fills the panel, so only a tap on the backdrop reaches the dialog itself. */}
        <div className="min-h-full space-y-4 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-widest text-muted uppercase">{label}</span>
            <button type="button" aria-label={closeLabel} onClick={close} className={drawerButton}>
              <Icon name="close" />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  )
}
