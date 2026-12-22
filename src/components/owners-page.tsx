import { ChartColumn, ClipboardList, Printer, Send, Star, Tag, Users, Wallet } from 'lucide-react'
import Image from 'next/image'
import { ShopCard } from '@/components/shop-card'
import { SiteFooter, SiteHeader, WRAP } from '@/components/site-chrome'
import { StatusDemo } from '@/components/status-demo'
import { APP_URL, BOT_URL, CONTENT, type Lang } from '@/content'
import type { Shop } from '@/lib/api'

// For shop owners deciding whether to try Ustaxona: what customers will see, how to start, what the app does, the
// bot demo and the usual questions. Normal sizes, like the search: a page to read, not an advert.
const ICONS = { orders: ClipboardList, customers: Wallet, reports: ChartColumn, team: Users, label: Printer, reviews: Star }
const SHOTS = '2026-12-03' // the screenshots' version (as in the old landing): a new value skips old image caches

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
  const H2 = 'text-xl font-bold md:text-2xl'
  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: '/ustaxona-egalari', ru: '/ru/vladeltsam' }} />
      <main className={`${WRAP} flex flex-col gap-12 pt-8 pb-16 md:gap-16 md:pt-12`}>
        {/* what it is and how to begin, beside what customers will see */}
        <section className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
          <div className="flex flex-col gap-4">
            <h1 className="text-[28px] leading-tight font-bold tracking-[-0.01em] md:text-4xl">{t.h1}</h1>
            <p className="text-lg text-muted">{t.lead}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href={BOT_URL} className="inline-flex h-12 items-center gap-2 rounded-lg bg-accent px-5 font-semibold text-white hover:bg-[#08636e]">
                <Send className="size-5" aria-hidden />{t.start}
              </a>
              <a href={APP_URL} className="inline-flex h-12 items-center rounded-lg px-3 font-semibold text-accent hover:bg-tint">{t.login}</a>
            </div>
          </div>
          <figure className="flex flex-col gap-2.5 rounded-2xl bg-tint p-3 md:p-4">
            <figcaption className="px-1 text-sm font-semibold text-muted">{t.see}</figcaption>
            <ShopCard shop={sample(lang)} lang={lang} preview />
            <p className="px-1 text-sm text-muted">{t.seeNote}</p>
          </figure>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className={H2}>{t.stepsTitle}</h2>
          <ol className="grid gap-3 md:grid-cols-3">
            {t.steps.map((step, i) => (
              <li key={step} className="flex gap-3 rounded-xl bg-surface p-4">
                <span className="num flex size-8 flex-none items-center justify-center rounded-full bg-accent font-bold text-white">{i + 1}</span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid items-start gap-6 md:grid-cols-[1fr_16rem] md:gap-10">
          <div className="flex flex-col gap-4">
            <h2 className={H2}>{t.appTitle}</h2>
            <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {t.app.map((f) => {
                const Icon = ICONS[f.icon as keyof typeof ICONS] ?? Tag
                return (
                  <li key={f.title} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 flex-none text-accent" aria-hidden />
                    <span><b className="block">{f.title}</b><span className="text-muted">{f.text}</span></span>
                  </li>
                )
              })}
            </ul>
          </div>
          <Image src={`/screens/${lang}/phone-orders.jpg?v=${SHOTS}`} alt={t.appAlt} width={1170} height={2532}
            sizes="16rem" className="mx-auto hidden w-64 rounded-[1.5rem] border-[6px] border-[#2a434c] md:block" />
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className={H2}>{CONTENT[lang].demo.title}</h2>
            <p className="max-w-2xl text-muted">{CONTENT[lang].demo.text}</p>
          </div>
          <StatusDemo t={CONTENT[lang].demo} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className={H2}>{t.faqTitle}</h2>
          <div className="flex flex-col overflow-hidden rounded-xl bg-surface">
            {t.faq.map((f) => (
              <details key={f.q} className="group border-t border-line first:border-t-0">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}<span className="text-xl text-muted transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="px-4 pb-4 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-start gap-3 rounded-2xl bg-ink p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
          <p className="text-xl font-bold">{t.h1}</p>
          <a href={BOT_URL} className="inline-flex h-12 items-center gap-2 rounded-lg bg-hue px-5 font-semibold text-white hover:brightness-110">
            <Send className="size-5" aria-hidden />{t.start}
          </a>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
