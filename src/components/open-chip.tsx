'use client'

import { useSyncExternalStore } from 'react'
import type { Lang } from '@/content'
import type { Hours } from '@/lib/api'
import { openState } from '@/lib/hours'

// "open now", worked out in the visitor's browser in Tashkent time, so it is right even on a page made minutes ago.
// The server's HTML has no chip (it can't know when the page is read); it appears as the page starts.
export function OpenChip({ hours, lang, className = '' }: { hours: Hours; lang: Lang; className?: string }) {
  const state = useSyncExternalStore(subscribe, () => JSON.stringify(openState(hours, lang)), () => '')
  if (!state) return null
  const { open, text } = JSON.parse(state) as ReturnType<typeof openState>
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap ${open ? 'bg-[#e4f3ea] text-[#1e7a4c]' : 'bg-tint text-muted'} ${className}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />{text}
    </span>
  )
}

// a new answer every minute
function subscribe(changed: () => void) {
  const timer = setInterval(changed, 60_000)
  return () => clearInterval(timer)
}
