import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { navigate } from '../navigation'

const NAV_LINKS = [
  { label: 'Projects', href: '/projects' },
  { label: 'Studio', href: '/studio/courtyard' },
  { label: 'Material Lab', href: '/materials' },
  { label: 'Intelligence', href: '/intelligence/courtyard' },
  { label: 'Scenarios', href: '/scenarios' },
  { label: 'Compare', href: '/compare' },
  { label: 'Analyze', href: '/analyze' },
  { label: 'Case Study', href: '/case-study' },
]

export function Navbar({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false)

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    setOpen(false)
    navigate(href)
  }

  return (
    <header className="pm-header">
      <div className="pm-header-inner">
        <a className="pm-brand" href="/" onClick={(e) => handleNav(e, '/')}>
          <BrandMark size={28} />
          <span className="pm-brand-word">PLANMIND<span className="pm-brand-dot">.</span></span>
        </a>

        <nav className="pm-nav" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href.split('/').slice(0, 2).join('/') + '/')
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNav(e, item.href)}
                className={active ? 'is-active' : ''}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="pm-header-actions">
          <a className="pm-btn pm-btn-primary pm-btn-sm" href="/studio/courtyard" onClick={(e) => handleNav(e, '/studio/courtyard')}>
            Launch Studio <ArrowUpRight size={15} />
          </a>
          <button
            type="button"
            className="pm-mobile-menu-btn"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="pm-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => handleNav(e, item.href)}>
              {item.label}
            </a>
          ))}
          <a href="/methodology" onClick={(e) => handleNav(e, '/methodology')}>
            Methodology
          </a>
          <a href="/saved" onClick={(e) => handleNav(e, '/saved')}>
            Saved Projects
          </a>
          <a href="/settings" onClick={(e) => handleNav(e, '/settings')}>
            Preferences
          </a>
          <a className="pm-btn pm-btn-primary" href="/studio/courtyard" onClick={(e) => handleNav(e, '/studio/courtyard')}>
            Launch Interactive Studio <ArrowUpRight size={16} />
          </a>
        </div>
      )}
    </header>
  )
}
