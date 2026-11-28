'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Lang } from '@/content'

// the same page in the other language: Russian pages are the Uzbek ones under /ru, except the owners' page
const TWINS: [string, string][] = [['/ustaxona-egalari', '/ru/vladeltsam'], ['/', '/ru']]

export function twin(path: string, to: Lang) {
  if ((path === '/ru' || path.startsWith('/ru/')) === (to === 'ru')) return path // already in that language
  for (const [uz, ru] of TWINS) {
    if (to === 'ru' && path === uz) return ru
    if (to === 'uz' && path === ru) return uz
  }
  return to === 'ru' ? `/ru${path}` : path.slice(3)
}

// UZ | RU with the current one marked, so it reads as a switch, not as a link to somewhere; it keeps the page
// and the search
export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname()
  const query = useSearchParams().toString()
  const at = (l: Lang) => `${twin(path, l)}${query ? `?${query}` : ''}`
  return <LangLinks lang={lang} hrefs={{ uz: at('uz'), ru: at('ru') }} />
}

// the same switch before the address is known (the server's first HTML): plain links to the twin pages
export function LangLinks({ lang, hrefs }: { lang: Lang; hrefs: Record<Lang, string> }) {
  return (
    <div className="flex rounded-lg bg-tint p-0.5 text-sm font-bold">
      {(['uz', 'ru'] as const).map((l) => (
        <Link key={l} href={hrefs[l]} hrefLang={l} aria-current={l === lang ? 'true' : undefined}
          aria-label={l === 'uz' ? 'Oʻzbekcha' : 'Русский'}
          className="flex h-9 min-w-11 items-center justify-center rounded-md px-2 text-muted aria-[current=true]:bg-surface aria-[current=true]:text-ink aria-[current=true]:shadow-sm">
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  )
}
