import { ArrowLeft, BadgeCheck, Clock, MapPin, Navigation, Phone, Star } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { OnShelf, SHELF_ITEM, shortName, sortKinds } from '@/components/category-icon'
import { OpenChip } from '@/components/open-chip'
import { ShopCard } from '@/components/shop-card'
import { NOTEBOOK, SHEET, SHEET_H2, SiteFooter, SiteHeader, WRAP, searchPath } from '@/components/site-chrome'
import { WeekHours } from '@/components/week-hours'
import { CONTENT, type Lang } from '@/content'
import { type ShopPage as Shop, getAllShops, getPlaces, getShop, searchShops } from '@/lib/api'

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
  const kinds = sortKinds(shop.categories)
  // other shops for the same repair in the region, this district first; without them the page still stands
  const region = regions.find((r) => district && r.districts.includes(district))
  const near = region && kinds[0] ? await searchShops(`region_id=${region.id}&category_id=${kinds[0].id}`).then((f) => f.items, () => []) : []
  const here = (x: { district: { name_uz: string } }) => Number(x.district.name_uz === shop.district?.name_uz)
  const others = near.filter((x) => x.id !== shop.id).sort((a, b) => here(b) - here(a)).slice(0, 6)
  const n = kinds.length
  const shelf = ['lg:grid-cols-1', 'lg:grid-cols-2', 'lg:grid-cols-3', 'lg:grid-cols-4', 'lg:grid-cols-3', 'lg:grid-cols-3'][n - 1] ?? 'lg:grid-cols-4' // full rows
  const chip = 'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap'
  const busy = { free: 'bg-open-soft text-open', normal: 'bg-surface text-ink', busy: 'bg-surface text-ink' } // busy is a fact, not a warning
  const card = `flex items-start gap-3 px-4 py-3.5 ${SHEET}`

  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: path, ru: `/ru${path}` }} sky />
      <main className="wood flex-1 pb-10">
        {/* name, how it is rated, can I go now, the two things people do here; beside them the shop's window with the
            things it repairs */}
        <header className="bg-linear-to-b from-sky to-ground">
          <div className={`${WRAP} grid grid-cols-1 gap-x-12 gap-y-6 pb-6 md:grid-cols-2`}>
            <div className="flex min-w-0 flex-col gap-3">
              <Link href={searchPath(lang)} className="inline-flex min-h-11 items-center gap-1.5 self-start font-medium text-muted hover:text-ink">
                <ArrowLeft className="size-4" aria-hidden />{t.back}
              </Link>
              <h1 className="text-[28px] leading-tight font-extrabold text-balance md:text-4xl">
                {shop.name}{' '}
                {shop.checked && (
                  <span role="img" aria-label={s.checked} title={s.checked} className="inline-block align-middle">
                    <BadgeCheck className="size-6 fill-accent text-white" aria-hidden />
                  </span>
                )}
              </h1>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
                {shop.rating.average !== null ? (
                  <span className="num inline-flex items-center gap-1 font-bold">
                    <Star className="size-4 fill-signal text-signal" aria-hidden />{shop.rating.average.toFixed(1)}
                    <span className="font-medium text-muted">({t.reviewsN(shop.rating.count)})</span>
                  </span>
                ) : <span className="rounded-md bg-surface px-2 py-0.5 text-sm font-semibold">{t.newShop}</span>}
                {shop.speed && <span className="text-muted">· {t.repairs(shop.speed.repairs)}</span>}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <OpenChip hours={shop.hours} lang={lang} />
                {shop.speed?.ready_days && (
                  <span className={`${chip} bg-sun-soft text-sun-ink`}><Clock className="size-3.5" aria-hidden />{s.ready(shop.speed.ready_days)}</span>
                )}
                {shop.speed && <span className={`${chip} ${busy[shop.speed.busy]}`}>{s.busy[shop.speed.busy]}</span>}
              </div>
            <div className="mt-1 grid grid-cols-2 gap-2 md:max-w-xs">
              {shop.phone && (
                <a href={`tel:${shop.phone}`} className="tap inline-flex h-10 items-center text-[15px] justify-center gap-2 rounded-lg bg-sun font-bold text-ink shadow-[0_1px_3px_rgb(27_58_107/0.3)] hover:brightness-95">
                  <Phone className="size-4.5" aria-hidden />{s.call}
                </a>
              )}
              {shop.map_url && (
                <a href={shop.map_url} target="_blank" rel="noreferrer" className="tap inline-flex h-10 items-center text-[15px] justify-center gap-2 rounded-lg bg-surface font-bold shadow-[0_1px_3px_rgb(27_58_107/0.3)] hover:bg-tint">
                  <Navigation className="size-4.5" aria-hidden />{s.map}
                </a>
              )}
            </div>
            </div>
            <section className="self-end md:pt-11">
              <h2 className="rounded-t-lg bg-accent px-4 py-2 text-center font-bold text-white">{t.what}</h2>
              <div className="awning relative" aria-hidden />
              <div className="-mt-3 overflow-hidden rounded-b-lg border-2 border-t-0 border-accent bg-tint">
                <div className={`flex gap-2 overflow-x-auto px-2.5 pt-6 pb-2.5 [scrollbar-width:none] lg:grid ${shelf}`}>
                  {kinds.map((c) => {
                    const slug = categories.find((k) => k.id === c.id)?.slug
                    const item = <OnShelf code={c.code} big={n < 4}>{shortName(c, lang)}</OnShelf>
                    return slug && district
                      ? <Link key={c.id} href={`${root}/${slug}/${district.slug}`} title={name(c)} className={`${SHELF_ITEM} grow hover:shadow-[0_3px_10px_rgb(27_58_107/0.4)]`}>{item}</Link>
                      : <span key={c.id} className={`${SHELF_ITEM} grow`}>{item}</span>
                  })}
                </div>
              </div>
            </section>
          </div>
        </header>

        <div className={`${WRAP} pt-7 max-md:px-2.5`}>
          <div className={NOTEBOOK}>
            {/* the notebook: where and when, prices, what customers say */}
            <div className="grid gap-3 md:grid-cols-2">
              {shop.district && (
                <section className={card}>
                  <MapPin className="mt-0.5 size-5 flex-none text-accent" aria-hidden />
                  <span className="flex flex-col gap-0.5">
                    <b>{t.where}</b>
                    <span>{name(shop.district)}, {name(shop.district.region)}</span>
                    {[shop.landmark, shop.address].filter(Boolean).map((line) => <span key={line} className="text-[15px] text-muted">{line}</span>)}
                    {shop.phone && <a href={`tel:${shop.phone}`} className="num text-[15px] font-semibold text-accent">{phone(shop.phone)}</a>}
                  </span>
                </section>
              )}
              <section className={`flex flex-col gap-2 px-3 py-3.5 sm:px-4 ${SHEET}`}>
                <b className="flex items-center gap-3"><Clock className="size-5 flex-none text-accent" aria-hidden />{t.when}</b>
                <WeekHours hours={shop.hours} lang={lang} />
              </section>
            </div>

            {shop.services.length > 0 && (
              <>
                <h2 className={SHEET_H2}>{t.services}</h2>
                <div className={`overflow-hidden ${SHEET}`}>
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
                <p className="self-start rounded-md bg-paper px-1 text-sm text-muted">{t.pricesNote}</p>
              </>
            )}

            {/* a new shop has nobody's word yet: say so, and what to do */}
            {shop.rating.count === 0 && (
              <p className={`px-4 py-3.5 ${SHEET}`}><b>{t.noReviews}</b> {shop.phone && t.askPrice}</p>
            )}

            {shop.reviews.length > 0 && (
              <>
                <h2 className={SHEET_H2}>{t.reviews}</h2>
                <div className="grid gap-2 md:grid-cols-2">
                  {shop.reviews.map((r, i) => (
                    <div key={i} className={`flex flex-col gap-1 px-4 py-3 ${SHEET}`}>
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

            {others.length > 0 && (
              <>
                <h2 className={SHEET_H2}>{t.others}</h2>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                  {others.map((x) => <ShopCard key={x.id} shop={x} lang={lang} kind={String(kinds[0].id)} />)}
                </div>
              </>
            )}
          </div>
        </div>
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
