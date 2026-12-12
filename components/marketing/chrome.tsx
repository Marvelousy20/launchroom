'use client'

import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'

const links = [
  { href: '/features', label: 'Features' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const node = panel.current
    const focusable = node ? [...node.querySelectorAll<HTMLElement>('a, button')] : []
    focusable[0]?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
        return
      }
      if (event.key !== 'Tab' || focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        className="btn btn-secondary h-11 w-11 px-0"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={18} /> : <Menu size={18} />}
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
      </button>
      {open ? (
        <div
          id="mobile-menu"
          ref={panel}
          className="absolute inset-x-0 top-16 border-b border-line bg-background px-4 py-4"
        >
          <nav className="grid" aria-label="Mobile">
            {links.map((link) => (
              <Link key={link.href} className="nav-link" href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <Link className="btn btn-secondary" href="/login" onClick={() => setOpen(false)}>
              Sign in
            </Link>
            <Link className="btn btn-primary" href="/signup" onClick={() => setOpen(false)}>
              Create your website
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight no-underline">
          <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden>
            <rect width="32" height="32" rx="8" fill="#B93D22" />
            <path d="M9 23V9h9.2a4.2 4.2 0 0 1 0 8.4H9" fill="none" stroke="#fff" strokeWidth="2.2" />
          </svg>
          <span className="font-[family-name:var(--font-display)]">
            Launchroom <span className="serif text-[19px] text-persimmon">Studio</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} className="nav-link" href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          <Link className="btn btn-ghost" href="/login">
            Sign in
          </Link>
          <Link className="btn btn-primary" href="/signup">
            Create your website
          </Link>
        </div>
        <MobileNav />
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg">Launchroom Studio</p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Describe a business, approve a brand, and download a website you can deploy yourself. The founder decides. The studio produces.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Product</p>
          <div className="mt-2 grid">
            <Link className="nav-link" href="/features">Features</Link>
            <Link className="nav-link" href="/how-it-works">How it works</Link>
            <Link className="nav-link" href="/pricing">Pricing</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">Company</p>
          <div className="mt-2 grid">
            <Link className="nav-link" href="/about">About</Link>
            <Link className="nav-link" href="/contact">Contact</Link>
            <Link className="nav-link" href="/privacy">Privacy</Link>
            <Link className="nav-link" href="/terms">Terms</Link>
          </div>
        </div>
      </div>
      <div className="wrap border-t border-line py-4 text-sm text-muted">© 2026 Launchroom Studio</div>
    </footer>
  )
}
