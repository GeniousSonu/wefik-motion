/** A ball and the trail it leaves: three circles that grow, firm up and close in towards the right. */
export function Logo({ className = 'size-7' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" className={`shrink-0 ${className}`}>
      <circle cx="6.5" cy="16" r="3" opacity="0.3" />
      <circle cx="13.5" cy="16" r="5" opacity="0.6" />
      <circle cx="23" cy="16" r="8" />
    </svg>
  )
}
