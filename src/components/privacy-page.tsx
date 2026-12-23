import { NOTEBOOK, SHEET, SHEET_H2, SiteFooter, SiteHeader } from '@/components/site-chrome'
import { CONTENT, INSTAGRAM_URL, type Lang } from '@/content'

// What the site, the app and the bot keep about people, in plain words
export function PrivacyPage({ lang }: { lang: Lang }) {
  const t = CONTENT[lang].privacy
  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: '/maxfiylik', ru: '/ru/konfidencialnost' }} sky />
      <main className="wood flex-1 pb-8">
        <header className="bg-linear-to-b from-sky to-ground">
          <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-5">
            <h1 className="text-[28px] leading-tight font-extrabold text-balance md:text-4xl">{t.title}</h1>
            <p className="pt-1 text-sm text-muted">{t.updated}</p>
          </div>
        </header>
        <div className="mx-auto w-full max-w-3xl px-2.5 pt-7 md:px-4">
          <div className={NOTEBOOK}>
            {t.sections.map((s) => (
              <section key={s.title} className="flex flex-col gap-2">
                <h2 className={SHEET_H2}>{s.title}</h2>
                <ul className={`list-disc space-y-2 py-3 pr-4 pl-8 marker:text-hue ${SHEET}`}>
                  {s.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            ))}
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="tap mt-1 inline-flex h-10 items-center self-start rounded-lg bg-accent px-4 text-[15px] font-bold text-white hover:bg-deep">{t.write}</a>
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
