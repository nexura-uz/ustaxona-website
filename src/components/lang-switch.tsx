'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Lang } from '@/content'

// the same page in the other language: Russian pages are the Uzbek ones under /ru, except these
const TWINS: [string, string][] = [['/ustaxona-egalari', '/ru/vladeltsam'], ['/maxfiylik', '/ru/konfidencialnost'], ['/', '/ru']]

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
    <div className="flex h-9 rounded-lg border-2 border-ink bg-surface text-sm font-bold">
      {(['uz', 'ru'] as const).map((l) => (
        <Link key={l} href={hrefs[l]} hrefLang={l} aria-current={l === lang ? 'true' : undefined}
          aria-label={l === 'uz' ? 'Oʻzbekcha' : 'Русский'}
          className="tap flex min-w-9 items-center first:rounded-l-md last:rounded-r-md justify-center px-2 text-ink -outline-offset-4 hover:bg-tint aria-[current=true]:bg-ink aria-[current=true]:text-white">
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  )
}
