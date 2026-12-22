import { ArrowLeft, BadgeCheck, Clock, MapPin, Navigation, Phone, Star } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { CategoryIcon } from '@/components/category-icon'
import { OpenChip } from '@/components/open-chip'
import { SiteFooter, SiteHeader, WRAP, searchPath } from '@/components/site-chrome'
import { CONTENT, type Lang } from '@/content'
import { type ShopPage as Shop, getAllShops, getPlaces, getShop } from '@/lib/api'
import { showHours } from '@/lib/hours'

// A shop's own page (/s/12-texno-usta, /ru/s/12-texno-usta). The id finds the shop; the name part is only
// decoration, so a renamed shop's old address answers with a permanent redirect to the current one. Pages are made
// ahead for every listed shop and refreshed every few minutes; "open now" is worked out in the visitor's browser.
type Props = { params: Promise<{ shop: string }> }
const named = (lang: Lang) => (x: { name_uz: string; name_ru: string }) => (lang === 'ru' ? x.name_ru : x.name_uz)

export async function shopParams() {
  const shops = await getAllShops().catch(() => [])
  // at least one entry is required; a made-up one simply answers "not found"
  return shops.length ? shops.map((s) => ({ shop: `${s.id}-${s.slug}` })) : [{ shop: '0' }]
}

async function load(lang: Lang, params: Props['params']) {
  const { shop: part } = await params
  const id = Number(/^\d+/.exec(part)?.[0])
  const shop = id ? await getShop(id) : null
  if (!shop) notFound()
  if (part !== `${shop.id}-${shop.slug}`) permanentRedirect(`${lang === 'ru' ? '/ru' : ''}/s/${shop.id}-${shop.slug}`)
  return shop
}

export async function shopMetadata(lang: Lang, { params }: Props): Promise<Metadata> {
  const shop = await load(lang, params)
  const name = named(lang)
  const place = shop.district ? name(shop.district) : ''
  const path = `/s/${shop.id}-${shop.slug}`
  return {
    title: `${CONTENT[lang].shop.title(shop.name, shop.categories.map((c) => name(c).toLowerCase()).join(', '), place)} | Ustaxona`,
    description: CONTENT[lang].shop.description(shop.name, place),
    alternates: { canonical: lang === 'ru' ? `/ru${path}` : path, languages: { uz: path, ru: `/ru${path}` } },
  }
}

const money = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, ' ')
const phone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

export async function ShopView({ lang, params }: Props & { lang: Lang }) {
  const shop = await load(lang, params)
  const t = CONTENT[lang].shop
  const s = CONTENT[lang].search
  const name = named(lang)
  const path = `/s/${shop.id}-${shop.slug}`
  // "what it repairs" links to the list page of each kind in this district (slugs from the place lists)
  const { categories, regions } = await getPlaces()
  const district = regions.flatMap((r) => r.districts).find((d) => shop.district && d.name_uz === shop.district.name_uz)
  const root = lang === 'ru' ? '/ru' : ''
  const chip = 'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap'
  const busy = { free: 'bg-[#e4f3ea] text-[#1e7a4c]', normal: 'bg-white text-ink', busy: 'bg-white text-ink' } // busy is a fact, not a warning
  const card = 'flex items-start gap-3 rounded-xl bg-surface px-4 py-3.5'

  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: path, ru: `/ru${path}` }} />
      <main className={`${WRAP} flex max-w-3xl flex-col gap-3 pt-4 pb-16 md:pt-6`}>
        <Link href={searchPath(lang)} className="inline-flex min-h-11 items-center gap-1.5 self-start font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />{t.back}
        </Link>

        {/* the head, like the app's: name, how it is rated, can I go now, and the two things people do here */}
        <header className="flex flex-col gap-3 rounded-2xl bg-accent p-5 text-white">
          <h1 className="text-[28px] leading-tight font-bold text-balance">
            {shop.name}{' '}
            {shop.checked && (
              <span role="img" aria-label={s.checked} title={s.checked} className="inline-block align-middle">
                <BadgeCheck className="size-6 fill-white text-accent" aria-hidden />
              </span>
            )}
          </h1>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
            {shop.rating.average !== null ? (
              <span className="num inline-flex items-center gap-1 font-bold">
                <Star className="size-4 fill-[#ffc56b] text-[#ffc56b]" aria-hidden />{shop.rating.average.toFixed(1)}
                <span className="font-medium opacity-85">({t.reviewsN(shop.rating.count)})</span>
              </span>
            ) : <span className="rounded-md bg-white/20 px-2 py-0.5 text-sm font-semibold">{t.newShop}</span>}
            {shop.speed && <span className="opacity-85">· {t.repairs(shop.speed.repairs)}</span>}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <OpenChip hours={shop.hours} lang={lang} className="ring-1 ring-white/60" />
            {shop.speed?.ready_days && (
              <span className={`${chip} bg-[#fff1d1] text-[#7a4a00]`}><Clock className="size-3.5" aria-hidden />{s.ready(shop.speed.ready_days)}</span>
            )}
            {shop.speed && <span className={`${chip} ${busy[shop.speed.busy]}`}>{s.busy[shop.speed.busy]}</span>}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {shop.phone && (
              <a href={`tel:${shop.phone}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white font-bold text-accent hover:bg-white/90">
                <Phone className="size-5" aria-hidden />{s.call}
              </a>
            )}
            {shop.map_url && (
              <a href={shop.map_url} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white/15 font-bold hover:bg-white/25">
                <Navigation className="size-5" aria-hidden />{s.map}
              </a>
            )}
          </div>
        </header>

        {shop.district && (
          <section className={card}>
            <MapPin className="mt-0.5 size-5 flex-none text-accent" aria-hidden />
            <span className="flex flex-col gap-0.5">
              <b>{name(shop.district)}, {name(shop.district.region)}</b>
              {[shop.landmark, shop.address].filter(Boolean).map((line) => <span key={line} className="text-[15px] text-muted">{line}</span>)}
              {shop.phone && <a href={`tel:${shop.phone}`} className="num text-[15px] font-semibold text-accent">{phone(shop.phone)}</a>}
            </span>
          </section>
        )}
        <section className={card}>
          <Clock className="mt-0.5 size-5 flex-none text-accent" aria-hidden />
          <b>{showHours(shop.hours, lang)}</b>
        </section>

        <h2 className="mt-4 text-lg font-bold">{t.what}</h2>
        <div className="flex flex-wrap gap-2">
          {shop.categories.map((c) => {
            const slug = categories.find((k) => k.id === c.id)?.slug
            const label = <><CategoryIcon code={c.code} className="size-4 text-accent" />{name(c)}</>
            const pill = 'inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-2 text-sm font-medium'
            return slug && district
              ? <Link key={c.id} href={`${root}/${slug}/${district.slug}`} className={`${pill} hover:text-accent`}>{label}</Link>
              : <span key={c.id} className={pill}>{label}</span>
          })}
        </div>

        {shop.services.length > 0 && (
          <>
            <h2 className="mt-4 text-lg font-bold">{t.services}</h2>
            <div className="overflow-hidden rounded-xl bg-surface">
              {shop.services.map((x, i) => (
                <div key={i} className="flex items-baseline justify-between gap-3 border-t border-line px-4 py-3 first:border-t-0">
                  <span className="flex min-w-0 flex-col">
                    <b className="break-words">{x.name}</b>
                    <span className="text-sm text-muted">{name(x.category)}{x.note && ` · ${x.note}`}</span>
                  </span>
                  <b className="num whitespace-nowrap">{s.from(money(x.price_from))}</b>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted">{t.pricesNote}</p>
          </>
        )}

        {shop.reviews.length > 0 && (
          <>
            <h2 className="mt-4 text-lg font-bold">{t.reviews}</h2>
            <div className="overflow-hidden rounded-xl bg-surface">
              {shop.reviews.map((r, i) => (
                <div key={i} className="flex flex-col gap-1 border-t border-line px-4 py-3 first:border-t-0">
                  <span className="flex gap-0.5" role="img" aria-label={`${r.rating} / 5`}>
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= r.rating ? 'fill-signal text-signal' : 'text-line'}`} aria-hidden />)}
                  </span>
                  <p className="whitespace-pre-wrap">{r.comment}</p>
                  <span className="num text-sm text-muted">
                    {[r.name, r.created_at.slice(0, 10).split('-').reverse().join('.')].filter(Boolean).join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
      <SiteFooter lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(shop, lang) }} />
    </>
  )
}

// what Google reads about the shop: a local business with its address, phone, hours and rating
function jsonLd(shop: Shop, lang: Lang) {
  const name = named(lang)
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].filter((_, i) => shop.hours.work_days[i] === '1')
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: shop.name,
    url: `https://ustaxona.uz${lang === 'ru' ? '/ru' : ''}/s/${shop.id}-${shop.slug}`,
    ...(shop.phone ? { telephone: shop.phone } : {}),
    ...(shop.district ? {
      address: {
        '@type': 'PostalAddress', addressCountry: 'UZ', addressRegion: name(shop.district.region),
        addressLocality: name(shop.district), ...(shop.address ? { streetAddress: shop.address } : {}),
      },
    } : {}),
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens: shop.hours.opens_at, closes: shop.hours.closes_at }],
    ...(shop.rating.average !== null ? {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: shop.rating.average, reviewCount: shop.rating.count },
    } : {}),
  }
  return JSON.stringify(data).replace(/</g, '\\u003c') // never let shop text close the script tag
}
