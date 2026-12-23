/** How a listing page opens: its name and a few lines on what is there. */
export function PageIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header className="space-y-3">
      <h1 className="font-display text-5xl font-extrabold text-balance uppercase">{title}</h1>
      <p className="max-w-2xl leading-7 text-pretty text-muted">{children}</p>
    </header>
  )
}

/** The frame of every listing page. It grows with the window, so wide screens get more cards and not more margin. */
export const listing = 'mx-auto max-w-[96rem] space-y-8 px-4 py-10 md:px-8 min-[137.5rem]:max-w-none'
