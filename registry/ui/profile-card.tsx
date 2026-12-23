'use client'

import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-profile { position: relative; border-radius: 20px; overflow: hidden;
  background: #fff; color: #171717;
  box-shadow: 0 1px 3px rgb(0 0 0/.1), 0 2px 8px rgb(0 0 0/.06); }
.dark .wefik-profile { background: #1c1c1e; color: #f0f0f0; }
.wefik-profile-face { display: flex; align-items: center; gap: 14px; padding: 20px; cursor: pointer; }
.wefik-profile-face:focus-visible { outline: 2px solid #3b82f6; outline-offset: -2px; }
.wefik-profile-avatar { flex: none; width: var(--av, 48px); height: var(--av, 48px); border-radius: 50%; overflow: hidden; background: color-mix(in srgb, currentColor 10%, transparent); }
.wefik-profile-avatar img { width: 100%; height: 100%; object-fit: cover; }
.wefik-profile-name { font-weight: 700; font-size: 1rem; line-height: 1.2; }
.wefik-profile-role { font-size: 0.8125rem; opacity: 0.75; margin-top: 2px; }
.wefik-profile-chevron { margin-left: auto; flex: none; opacity: 0.4; transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-profile[data-open="true"] .wefik-profile-chevron { transform: rotate(180deg); }
.wefik-profile-body { overflow: hidden; transition: height 0.35s cubic-bezier(0.22, 1, 0.36, 1); border-top: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.wefik-profile-inner { padding: 16px 20px 20px; }
.wefik-profile-bio { font-size: 0.875rem; line-height: 1.6; opacity: 0.8; margin-bottom: 16px; }
.wefik-profile-links { display: flex; gap: 10px; flex-wrap: wrap; }
.wefik-profile-link { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 15%, transparent); font-size: 0.8125rem; font-weight: 500; color: inherit; text-decoration: none; transition: background 0.15s; }
.wefik-profile-link:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-profile-link:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-profile-stats { display: flex; gap: 0; border-top: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.wefik-profile-stat { flex: 1; padding: 12px 0; text-align: center; font-size: 0.8125rem; }
.wefik-profile-stat-n { font-size: 1.25rem; font-weight: 700; display: block; line-height: 1.1; }
.wefik-profile-stat-l { opacity: 0.75; font-size: 0.75rem; }
@media (prefers-reduced-motion: reduce) { .wefik-profile-chevron, .wefik-profile-body { transition: none; } }
`

export type ProfileLink = { label: string; href: string; icon?: ReactNode }
export type ProfileStat = { value: string; label: string }

export type ProfileCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  name: string
  role?: string
  avatar?: ReactNode
  bio?: string
  links?: ProfileLink[]
  stats?: ProfileStat[]
  defaultOpen?: boolean
}

/** An avatar and name that expand to show a bio, links, and stats on hover or focus. */
export function ProfileCard({
  name,
  role,
  avatar,
  bio,
  links = [],
  stats = [],
  defaultOpen = false,
  className,
  style,
  onClick,
  onKeyDown,
  onMouseEnter,
  onMouseLeave,
  ...props
}: ProfileCardProps) {
  const [open, setOpen] = useState(defaultOpen)

  const toggle = () => setOpen((v) => !v)

  return (
    <>
      <style href="wefik-profile-card" precedence="default">{css}</style>
      <div {...props} data-slot="profile-card" data-open={open} className={cn('wefik-profile', className)} style={style}>
        <div
          className="wefik-profile-face"
          role="button"
          tabIndex={0}
          aria-expanded={open}
          onClick={(e) => { onClick?.(e); toggle() }}
          onKeyDown={(e) => { onKeyDown?.(e); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() } }}
          onMouseEnter={(e) => { onMouseEnter?.(e); setOpen(true) }}
          onMouseLeave={(e) => { onMouseLeave?.(e) }}>
          <div className="wefik-profile-avatar">{avatar}</div>
          <div>
            <div className="wefik-profile-name">{name}</div>
            {role && <div className="wefik-profile-role">{role}</div>}
          </div>
          {(bio || links.length > 0 || stats.length > 0) && (
            <svg className="wefik-profile-chevron" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M4.22 6.22a.75.75 0 011.06 0L8 8.94l2.72-2.72a.75.75 0 111.06 1.06l-3.25 3.25a.75.75 0 01-1.06 0L4.22 7.28a.75.75 0 010-1.06z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        {(bio || links.length > 0) && (
          <div
            className="wefik-profile-body"
            style={open ? undefined : { height: 0 }}
            aria-hidden={!open}
          >
            <div className="wefik-profile-inner">
              {bio && <p className="wefik-profile-bio">{bio}</p>}
              {links.length > 0 && (
                <div className="wefik-profile-links">
                  {links.map((link, li) => (
                    <a key={li} href={link.href} className="wefik-profile-link" target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
                      {link.icon}
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {stats.length > 0 && open && (
          <div className="wefik-profile-stats">
            {stats.map((s) => (
              <div key={s.label} className="wefik-profile-stat">
                <span className="wefik-profile-stat-n">{s.value}</span>
                <span className="wefik-profile-stat-l">{s.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
