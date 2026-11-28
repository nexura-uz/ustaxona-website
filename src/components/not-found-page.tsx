import Link from 'next/link'
import { SiteFooter, SiteHeader, WRAP, searchPath } from '@/components/site-chrome'
import { CONTENT, type Lang } from '@/content'

// A list or shop address that doesn't exist (mistyped, or a shop that left the search): say so, offer the search
export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = CONTENT[lang].search
  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: '/', ru: '/ru' }} />
      <main className={`${WRAP} flex flex-col items-start gap-3 pt-10 pb-24`}>
        <h1 className="text-2xl font-bold">{t.missing}</h1>
        <p className="text-muted">{t.missingText}</p>
        <Link href={searchPath(lang)} className="mt-2 inline-flex h-12 items-center rounded-lg bg-accent px-5 font-semibold text-white hover:bg-[#08636e]">
          {t.toSearch}
        </Link>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
