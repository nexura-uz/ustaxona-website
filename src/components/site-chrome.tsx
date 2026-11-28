import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { LangLinks, LangSwitch } from '@/components/lang-switch'
import { APP_URL, BOT_URL, CONTENT, type Lang, NEXURA_URL } from '@/content'

export const WRAP = 'mx-auto w-full max-w-5xl px-4 md:px-8'
export const ownersPath = (lang: Lang) => (lang === 'ru' ? '/ru/vladeltsam' : '/ustaxona-egalari')
export const searchPath = (lang: Lang) => (lang === 'ru' ? '/ru' : '/')

// The bar of every page: the logo (back to the search), UZ | RU, and the way into the app. `twins` are this page in
// both languages, for the first HTML before the switch knows the address.
export function SiteHeader({ lang, twins }: { lang: Lang; twins: Record<Lang, string> }) {
  return (
    <header className="bg-surface">
      <div className={`${WRAP} flex h-16 items-center justify-between gap-4`}>
        <Link href={searchPath(lang)}><Image src="/ustaxona-horizontal.svg" alt="Ustaxona" width={105} height={28} priority /></Link>
        <nav className="flex items-center gap-2">
          <Suspense fallback={<LangLinks lang={lang} hrefs={twins} />}>
            <LangSwitch lang={lang} />
          </Suspense>
          <a href={APP_URL} className="inline-flex h-10 items-center rounded-lg border-2 border-accent px-3.5 text-sm font-bold text-accent hover:bg-tint">
            {CONTENT[lang].search.login}
          </a>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = CONTENT[lang]
  return (
    <footer className={`${WRAP} flex flex-wrap justify-between gap-x-6 gap-y-3 border-t border-line py-6 text-sm text-muted`}>
      <span>© 2026 Ustaxona · <a href={NEXURA_URL} className="hover:text-ink">{t.footer.by}</a></span>
      <nav className="flex flex-wrap gap-x-5 gap-y-2">
        <Link href={searchPath(lang)} className="hover:text-ink">{t.search.h1}</Link>
        <Link href={ownersPath(lang)} className="hover:text-ink">{t.search.owners}</Link>
        <a href={BOT_URL} className="hover:text-ink">{t.footer.bot}</a>
      </nav>
    </footer>
  )
}
