import Link from 'next/link'
import { NOTEBOOK, SHEET, SiteFooter, SiteHeader, WRAP, searchPath } from '@/components/site-chrome'
import { CONTENT, type Lang } from '@/content'

// A list or shop address that doesn't exist (mistyped, or a shop that left the search): say so, offer the search
export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = CONTENT[lang].search
  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: '/', ru: '/ru' }} sky />
      <main className="wood flex-1 pb-10">
        <div className={`${WRAP} pt-10 max-md:px-2.5`}><div className={NOTEBOOK}><div className={`flex flex-col items-start gap-2 px-4 py-5 ${SHEET}`}>
        <h1 className="text-2xl font-bold">{t.missing}</h1>
        <p className="text-muted">{t.missingText}</p>
        <Link href={searchPath(lang)} className="mt-2 tap inline-flex h-10 items-center rounded-lg bg-accent px-4 text-[15px] font-semibold text-white hover:bg-deep">
          {t.toSearch}
        </Link>
        </div></div></div>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
