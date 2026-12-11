'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'

type Preference = 'light' | 'dark' | 'system'

function apply(preference: Preference) {
  const resolved =
    preference === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : preference
  document.documentElement.setAttribute('data-theme', resolved)
  document.documentElement.setAttribute('data-theme-preference', preference)
  document.documentElement.style.colorScheme = resolved
  localStorage.setItem('launchroom-theme', preference)
  window.dispatchEvent(new Event('launchroom-theme'))
}

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onMedia = () => {
    if (localStorage.getItem('launchroom-theme') === 'system') {
      const resolved = media.matches ? 'dark' : 'light'
      document.documentElement.setAttribute('data-theme', resolved)
      document.documentElement.style.colorScheme = resolved
    }
    onStoreChange()
  }
  window.addEventListener('launchroom-theme', onStoreChange)
  media.addEventListener('change', onMedia)
  return () => {
    window.removeEventListener('launchroom-theme', onStoreChange)
    media.removeEventListener('change', onMedia)
  }
}

function snapshot(): Preference {
  const stored = localStorage.getItem('launchroom-theme')
  if (stored === 'dark' || stored === 'system' || stored === 'light') return stored
  return 'light'
}

export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribe, snapshot, () => 'light' as Preference)
  const options: { id: Preference; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ]

  return (
    <div className="flex rounded-xl border border-line bg-surface p-1" role="group" aria-label="Colour theme">
      {options.map((option) => {
        const Icon = option.icon
        const selected = preference === option.id
        return (
          <button
            key={option.id}
            type="button"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${selected ? 'bg-surface-secondary text-ink' : 'text-muted'}`}
            aria-pressed={selected}
            aria-label={option.label}
            onClick={() => apply(option.id)}
          >
            <Icon size={16} aria-hidden />
          </button>
        )
      })}
    </div>
  )
}
