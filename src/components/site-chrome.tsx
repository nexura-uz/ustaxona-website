import Image from 'next/image'
import Link from 'next/link'
import { type ReactNode, Suspense } from 'react'
import { KindPicture, shortName } from '@/components/category-icon'
import { LangLinks, LangSwitch } from '@/components/lang-switch'
import { APP_URL, BOT_URL, CONTENT, INSTAGRAM_URL, type Lang, NEXURA_URL } from '@/content'

export const WRAP = 'mx-auto w-full max-w-6xl px-4 md:px-8'
// the notebook page on the wooden table (.wood, .notebook in globals.css): white sheets on it, headings between them
export const NOTEBOOK = 'notebook relative flex flex-col gap-3 rounded-lg px-2.5 pt-7 pb-5 md:px-5'
export const SHEET = 'rounded-[8px] bg-surface shadow-[0_1px_4px_rgb(27_58_107/0.28)]'
export const SHEET_H2 = 'mt-2 self-start rounded-md bg-paper px-1 text-lg font-bold'
export const ownersPath = (lang: Lang) => (lang === 'ru' ? '/ru/vladeltsam' : '/ustaxona-egalari')
export const privacyPath = (lang: Lang) => (lang === 'ru' ? '/ru/konfidencialnost' : '/maxfiylik')
export const searchPath = (lang: Lang) => (lang === 'ru' ? '/ru' : '/')

// The bar of every page: the logo (back to the search), UZ | RU, and the way into the app. `twins` are this page in
// both languages, for the first HTML before the switch knows the address. `sky`: light blue, one piece with the search's top.
export function SiteHeader({ lang, twins, sky }: { lang: Lang; twins: Record<Lang, string>; sky?: boolean }) {
  return (
    <header className={sky ? 'bg-sky' : 'bg-surface'}>
      <div className={`${WRAP} flex h-14 items-center justify-between gap-4`}>
        <Link href={searchPath(lang)} className="min-w-0"><Image src="/ustaxona-horizontal.svg" alt="Ustaxona" width={177} height={36} className="h-auto w-37 md:w-44" priority /></Link>
        <nav className="flex items-center gap-2">
          <Suspense fallback={<LangLinks lang={lang} hrefs={twins} />}>
            <LangSwitch lang={lang} />
          </Suspense>
          <a href={APP_URL} className="tap inline-flex h-9 items-center rounded-lg bg-ink px-3.5 text-sm font-bold text-white hover:bg-deep">
            {CONTENT[lang].search.login}
          </a>
        </nav>
      </div>
    </header>
  )
}

// Always on the screen while people scroll, and comes to rest on the edge of the footer, clear of its links. On a phone it is on
// the left: the cards' call buttons are on the right. Instagram's own colours, so people know it at a glance.
function InstagramButton() {
  return (
    <div className="pointer-events-none sticky bottom-8 z-30 mt-auto h-0">
      <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"
        className="pointer-events-auto absolute -bottom-4 left-4 inline-flex size-11 animate-appear items-center justify-center gap-2 rounded-full bg-surface text-[15px] font-bold shadow-[0_2px_10px_rgb(11_29_59/0.4)] hover:bg-tint md:right-6 md:left-auto md:w-auto md:pr-4 md:pl-2">
        <svg viewBox="0 0 24 24" className="size-7.5" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden>
          <linearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
            <stop stopColor="#fdc04f" /><stop offset=".45" stopColor="#e1306c" /><stop offset="1" stopColor="#5b51d8" />
          </linearGradient>
          <rect width="24" height="24" rx="6.5" fill="url(#ig)" stroke="none" />
          <rect x="5" y="5" width="14" height="14" rx="4.2" /><circle cx="12" cy="12" r="3.3" /><circle cx="16" cy="8" r=".6" fill="#fff" />
        </svg>
        <span className="hidden md:inline">Instagram</span>
      </a>
    </div>
  )
}

// the most needed repairs and their list pages; the slugs come from the seeded names, which are never renamed
const FOOTER_KINDS = [
  ['phone', 'telefon-va-planshet'], ['laptop', 'kompyuter-va-noutbuk'], ['washing_machine', 'kir-yuvish-mashinasi'],
  ['fridge', 'muzlatgich'], ['tv', 'televizor'], ['car', 'avtomobil'],
]

function Column({ title, tall, children }: { title: string; tall?: boolean; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-1 ${tall ? 'max-md:row-span-2' : ''}`}>
      <h2 className="pb-1 text-[15px] font-bold text-white">{title}</h2>
      {children}
    </div>
  )
}

// The end of every page: the things stand on the last shelf, the links are below it
export function SiteFooter({ lang }: { lang: Lang }) {
  const t = CONTENT[lang]
  const link = 'tap self-start py-1 hover:text-white hover:underline'
  return (
    <>
    <InstagramButton />
    <footer className="mt-auto bg-night text-sm text-white/80">
      <div className="overflow-hidden bg-[#d3b78f]" aria-hidden>
        <div className={`${WRAP} flex items-end justify-end gap-2 md:justify-start md:gap-5`}>
          {/* the drawings have a little air under them: pulled down onto the wood */}
          {FOOTER_KINDS.map(([code]) => <span key={code} className="-mb-[3px]"><KindPicture code={code} size={44} /></span>)}
        </div>
      </div>
      <div className="ledge h-2.5" />
      <div className={`${WRAP} grid grid-cols-2 gap-x-6 gap-y-7 pt-7 pb-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]`}>
        <div className="col-span-2 flex flex-col items-start gap-3 md:col-span-1">
          <Link href={searchPath(lang)}><Image src="/ustaxona-horizontal-white.svg" alt="Ustaxona" width={177} height={36} className="h-auto w-40" /></Link>
          <p>{t.footer.lead}</p>
        </div>
        <Column title={t.footer.kinds} tall>
          {FOOTER_KINDS.map(([code, slug]) => (
            <Link key={code} href={`${lang === 'ru' ? '/ru' : ''}/${slug}/toshkent-shahri`} className={link}>
              {shortName({ code, name_uz: '', name_ru: '' }, lang)}
            </Link>
          ))}
        </Column>
        <Column title={t.footer.owners}>
          <Link href={ownersPath(lang)} className={link}>{t.footer.add}</Link>
          <a href={APP_URL} className={link}>{t.footer.login}</a>
          <a href={BOT_URL} className={link}>{t.footer.bot}</a>
        </Column>
        <Column title={t.footer.about}>
          <Link href={searchPath(lang)} className={link}>{t.search.h1}</Link>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={link}>Instagram</a>
          <Link href={privacyPath(lang)} className={link}>{t.footer.privacy}</Link>
        </Column>
      </div>
      <div className="border-t border-white/15">
        <div className={`${WRAP} flex flex-wrap justify-between gap-x-6 gap-y-1 py-4`}>
          <span>© 2026 Ustaxona</span>
          <a href={NEXURA_URL} className="tap hover:text-white">{t.footer.by}</a>
        </div>
      </div>
    </footer>
    </>
  )
}
