import { ChartColumn, ClipboardList, Printer, Send, Star, Tag, Users, Wallet } from 'lucide-react'
import { ShopCard } from '@/components/shop-card'
import { NOTEBOOK, SHEET, SHEET_H2, SiteFooter, SiteHeader, WRAP } from '@/components/site-chrome'
import { StatusDemo } from '@/components/status-demo'
import { APP_URL, BOT_URL, CONTENT, type Lang } from '@/content'
import type { Shop } from '@/lib/api'

// For shop owners deciding whether to try Ustaxona: what customers will see, how to start, what the app does, the
// bot demo and the usual questions. Normal sizes, like the search: a page to read, not an advert.
const ICONS = { orders: ClipboardList, customers: Wallet, reports: ChartColumn, team: Users, label: Printer, reviews: Star }

// the card customers see in the search, with sample data
const sample = (lang: Lang): Shop => ({
  id: 0, name: 'Texno Usta', slug: 'texno-usta', checked: true,
  district: { name_uz: 'Chilonzor tumani', name_ru: 'Чиланзарский район', region: { name_uz: 'Toshkent shahri', name_ru: 'г. Ташкент' } },
  landmark: '9-kvartal, Makro yonida',
  hours: { work_days: '1111110', opens_at: '09:00', closes_at: '19:00', lunch_from: null, lunch_to: null },
  open_now: true, phone: '+998901010001', map_url: '#', distance_km: null,
  rating: { count: 46, average: 4.8 }, speed: { busy: 'free', ready_days: 1, repairs: 312 },
  categories: [
    { id: 1, code: 'phone', name_uz: 'Telefon va planshet', name_ru: 'Телефоны и планшеты' },
    { id: 2, code: 'laptop', name_uz: 'Kompyuter va noutbuk', name_ru: 'Компьютеры и ноутбуки' },
  ],
  price: { name: lang === 'ru' ? 'Замена экрана' : 'Ekran almashtirish', price_from: 150000 },
})

export function OwnersPage({ lang }: { lang: Lang }) {
  const t = CONTENT[lang].owners
  const start = (
    <a href={BOT_URL} className="tap inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[15px] font-bold text-ink shadow-[0_1px_3px_rgb(27_58_107/0.3)] hover:brightness-95">
      <Send className="size-4.5" aria-hidden />{t.start}
    </a>
  )
  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: '/ustaxona-egalari', ru: '/ru/vladeltsam' }} sky />
      <main className="wood flex-1 pb-8">
        {/* what it is and how to begin, beside what customers will see */}
        <header className="bg-linear-to-b from-sky to-ground">
          <div className={`${WRAP} grid grid-cols-1 items-center gap-6 pt-6 pb-7 md:grid-cols-[1.1fr_1fr] md:gap-12 md:pt-10 md:pb-10`}>
            <div className="flex flex-col gap-3">
              <h1 className="text-[28px] leading-tight font-extrabold text-balance md:text-4xl">{t.h1}</h1>
              <p className="text-muted">{t.lead}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {start}
                <a href={APP_URL} className="tap inline-flex h-10 items-center rounded-lg bg-surface px-4 text-[15px] font-bold shadow-[0_1px_3px_rgb(27_58_107/0.3)] hover:bg-tint">{t.login}</a>
              </div>
            </div>
            <figure className="flex flex-col gap-2">
              <figcaption className="font-bold">{t.see}</figcaption>
              <ShopCard shop={sample(lang)} lang={lang} preview />
              <p className="text-sm text-muted">{t.seeNote}</p>
            </figure>
          </div>
        </header>

        <div className={`${WRAP} flex flex-col gap-4 pt-7 max-md:px-2.5`}>
          <div className={NOTEBOOK}>
            <h2 className={SHEET_H2}>{t.stepsTitle}</h2>
            <ol className="grid gap-2 md:grid-cols-3">
              {t.steps.map((step, i) => (
                <li key={step} className={`flex items-center gap-3 px-3 py-3 ${SHEET}`}>
                  <span className="num flex size-8 flex-none items-center justify-center rounded-full bg-accent font-bold text-white">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>

            <h2 className={SHEET_H2}>{t.appTitle}</h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {t.app.map((f) => {
                const Icon = ICONS[f.icon as keyof typeof ICONS] ?? Tag
                return (
                  <li key={f.title} className={`flex gap-3 px-3 py-3 ${SHEET}`}>
                    <Icon className="mt-0.5 size-5 flex-none text-accent" aria-hidden />
                    <span><b className="block">{f.title}</b><span className="text-[15px] text-muted">{f.text}</span></span>
                  </li>
                )
              })}
            </ul>

            <h2 className={SHEET_H2}>{CONTENT[lang].demo.title}</h2>
            <p className="-mt-2 max-w-2xl self-start rounded-md bg-paper px-1 text-[15px] text-muted">{CONTENT[lang].demo.text}</p>
            <StatusDemo t={CONTENT[lang].demo} />

            <h2 className={SHEET_H2}>{t.faqTitle}</h2>
            <div className={`overflow-hidden ${SHEET}`}>
              {t.faq.map((f) => (
                <details key={f.q} className="group border-t border-line first:border-t-0">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}<span className="text-xl text-muted transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="px-4 pb-3 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>

          <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-ink px-4 py-3.5 text-white md:px-6">
            <p className="font-bold">{t.h1}</p>
            {start}
          </section>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
