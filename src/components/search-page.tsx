import { cookies } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { CategoryIcon } from '@/components/category-icon'
import { NearButton, Pending, PlacePicker, SortTabs } from '@/components/search-form'
import { ShopCard } from '@/components/shop-card'
import { SiteFooter, SiteHeader, WRAP, ownersPath, searchPath } from '@/components/site-chrome'
import { CONTENT, type Lang } from '@/content'
import { type Category, PAGE, type Region, type Shop, getDirectory, getPlaces, searchShops } from '@/lib/api'
import { PLACE_COOKIE, type Picked, href } from '@/lib/search'

// The home page: find a repair shop. A working tool, not an advert: no search button and nothing to type; every tap
// is the search, and the first results fit the first screen of a phone. The search lives in the URL
// (?kind=&place=&sort=), so a result can be shared and the back key works.
// The same page is a list page when `at` holds a kind and a place from the address (/telefon-va-planshet/
// chilonzor-tumani): the pages Google finds. Its controls lead to the search with the same picks.
type Params = Record<string, string | string[] | undefined>
export type At = { kind: string; place: string }

export function SearchPage({ lang, searchParams, at }: { lang: Lang; searchParams: Promise<Params>; at?: Promise<At> }) {
  return (
    <>
      <SiteHeader lang={lang} twins={{ uz: '/', ru: '/ru' }} />
      <main className={`${WRAP} group/search flex flex-col gap-4 pt-6 pb-16 md:pt-8`}>
        <Suspense fallback={<Waiting />}>
          <Results lang={lang} searchParams={searchParams} at={at} />
        </Suspense>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}

function Waiting() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="h-8 w-2/3 rounded-lg bg-surface" />
      <div className="h-12 rounded-[14px] bg-surface" />
      {[0, 1, 2].map((i) => <div key={i} className="h-26 rounded-[8px] bg-surface/70" />)}
    </div>
  )
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
const named = (lang: Lang) => (x: { name_uz: string; name_ru: string }) => (lang === 'ru' ? x.name_ru : x.name_uz)

// the kinds of repair by how often people need them, so the common ones are first in the row (others after them)
const COMMON = ['phone', 'laptop', 'washing_machine', 'fridge', 'air_conditioner', 'tv', 'car', 'microwave',
  'vacuum_cleaner', 'water_heater', 'gas_stove', 'printer']
const rank = (code: string | null) => (COMMON.indexOf(code ?? '') + COMMON.length + 1) % (COMMON.length + 1)

// the place: "r<id>" is a whole region, "d<id>" one district; Tashkent city by default
function placeQuery(place: string, regions: Region[]): { region_id: string } | { district_id: string } {
  const id = Number(place.slice(1))
  if (place[0] === 'd' && regions.some((r) => r.districts.some((d) => d.id === id))) return { district_id: String(id) }
  if (place[0] === 'r' && regions.some((r) => r.id === id)) return { region_id: String(id) }
  return { region_id: String((regions.find((r) => r.code === 'tashkent_city') ?? regions[0]).id) }
}

// a list page's address → the kind and the place (a district, else a whole region); undefined if there is none
export function resolveAt(at: At, categories: Category[], regions: Region[]) {
  const category = categories.find((c) => c.slug === at.kind)
  const district = regions.flatMap((r) => r.districts.map((d) => ({ ...d, region: r }))).find((d) => d.slug === at.place)
  const region = district?.region ?? regions.find((r) => r.slug === at.place)
  if (!category || !region) return undefined
  return { category, region, district, place: district ? `d${district.id}` : `r${region.id}` }
}

export function listTitle(lang: Lang, category: Category, place: { name_uz: string; name_ru: string }) {
  return CONTENT[lang].search.listH1(named(lang)(category), named(lang)(place))
}

async function Results({ lang, searchParams, at }: { lang: Lang; searchParams: Promise<Params>; at?: Promise<At> }) {
  const t = CONTENT[lang].search
  const name = named(lang)
  const params = await searchParams
  const { categories, regions } = await getPlaces()
  const list = at ? resolveAt(await at, categories, regions) : undefined
  if (at && !list) notFound()

  const lat = one(params.lat), lng = one(params.lng)
  const located = /^-?\d+(\.\d+)?$/.test(lat) && /^-?\d+(\.\d+)?$/.test(lng)
  const sort = ['fast', ...(located ? ['near'] : [])].includes(one(params.sort)) ? one(params.sort) : 'best'
  const kind = list ? String(list.category.id) : categories.some((c) => String(c.id) === one(params.kind)) ? one(params.kind) : ''
  // no place in the URL: the one chosen last time on this device, else Tashkent city
  const where = placeQuery(list?.place ?? (one(params.place) || (await cookies()).get(PLACE_COOKIE)?.value || ''), regions)
  const place = 'district_id' in where ? `d${where.district_id}` : `r${where.region_id}`
  const pages = Math.min(Math.max(Number(one(params.page)) || 1, 1), 10)
  const picked: Picked = { kind, place, sort, ...(located ? { lat, lng } : {}) }
  const base = searchPath(lang)

  const query = (offset: number) => new URLSearchParams({
    ...where, sort, offset: String(offset), ...(kind ? { category_id: kind } : {}), ...(located ? { lat, lng } : {}),
  }).toString()
  let found: { items: Shop[]; total: number } | null = null
  try {
    // each "more" adds a page: fetch them all, so a shared link shows the same list
    const all = await Promise.all(Array.from({ length: pages }, (_, i) => searchShops(query(i * PAGE))))
    found = { items: all.flatMap((p) => p.items), total: all[0].total }
  } catch {
    found = null
  }

  // the places that have shops of this kind come first in the list of places; unknown: none is marked
  const withShops = await getDirectory().then(
    (rows) => [...new Set(rows.filter((r) => !kind || String(r.category_id) === kind).map((r) => r.district_id))], () => null)
  const regionOf = regions.find((r) => r.districts.some((d) => `d${d.id}` === place))
  const chip = 'flex h-10 flex-none items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap transition-colors has-data-pending:bg-accent has-data-pending:text-white'
  const waiting = 'transition-opacity group-has-data-pending/search:opacity-40'
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-balance">
        {list ? listTitle(lang, list.category, list.district ?? list.region) : t.h1}
      </h1>
      {/* where (one line, with near me), then what: one-tap chips that scroll sideways on a phone */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <PlacePicker lang={lang} regions={regions} picked={picked} withShops={withShops} />
          <NearButton lang={lang} picked={picked} />
        </div>
        <nav aria-label={t.kind} className="group/kinds -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {[{ id: '', code: 'all', name_uz: t.anyKind, name_ru: t.anyKind }, ...categories.toSorted((a, b) => rank(a.code) - rank(b.code))].map((c) => {
            const on = kind === String(c.id)
            return (
              <Link key={c.id} href={href(base, picked, { kind: String(c.id) })} scroll={false} aria-current={on ? 'true' : undefined}
                className={`${chip} ${on ? 'bg-accent font-semibold text-white group-has-data-pending/kinds:not-has-data-pending:bg-surface group-has-data-pending/kinds:not-has-data-pending:text-ink' : 'bg-surface text-ink hover:bg-tint'}`}>
                {c.code !== 'all' && <CategoryIcon code={c.code} className="size-4" />}
                {name(c)}<Pending />
              </Link>
            )
          })}
        </nav>
      </div>
      {!found && <p role="alert" className="rounded-[8px] bg-surface px-3 py-2 text-muted">{t.error}</p>}
      {found && (
        <section aria-live="polite" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`text-sm font-semibold text-muted ${waiting}`}>{t.count(found.total)}</p>
            <SortTabs lang={lang} picked={picked} />
          </div>
          {found.items.length === 0 && (
            <div className="flex flex-col items-start gap-2 rounded-[8px] border border-dashed border-line px-3 py-2">
              <p className="text-muted">{t.empty}</p>
              {regionOf && (
                <Link href={href(base, picked, { place: `r${regionOf.id}` })} scroll={false} className="font-semibold text-accent hover:underline">
                  {t.wider(named(lang)(regionOf))}<Pending />
                </Link>
              )}
            </div>
          )}
          {/* a new search is a new list (the key), so its cards come in softly; "more" only adds to the same one */}
          <div key={`${kind}|${place}|${sort}`} className={`grid animate-appear grid-cols-1 gap-2 md:grid-cols-2 ${waiting}`}>
            {found.items.map((s) => <ShopCard key={s.id} shop={s} lang={lang} kind={kind} />)}
          </div>
          {found.items.length < found.total && pages < 10 && (
            <Link href={`${href(base, picked, {})}&page=${pages + 1}`} scroll={false} className="inline-flex h-12 items-center self-center rounded-lg border-2 border-accent px-6 font-semibold text-accent hover:bg-tint">
              {t.more}<Pending />
            </Link>
          )}
        </section>
      )}
      {list && <Nearby lang={lang} list={list} categories={categories} />}
      {/* for shop owners: a quiet line, the page belongs to the people looking for a repair */}
      <p className="mt-4 text-center text-[15px] text-muted">
        {t.ownersLine}{' '}
        <Link href={ownersPath(lang)} className="font-semibold whitespace-nowrap text-accent hover:underline">{t.ownersAdd} →</Link>
      </p>
    </>
  )
}

// a list page's neighbours that have shops: the same kind in the region's other districts, other kinds here.
// They help people, and they are how Google walks from one list page to the next.
async function Nearby({ lang, list, categories }: {
  lang: Lang; list: NonNullable<ReturnType<typeof resolveAt>>; categories: Category[]
}) {
  const t = CONTENT[lang].search
  const name = named(lang)
  const rows = await getDirectory().catch(() => [])
  const root = lang === 'ru' ? '/ru' : ''
  const districtIds = new Set(list.region.districts.map((d) => d.id))
  const places = list.region.districts.filter((d) =>
    d.id !== list.district?.id && rows.some((r) => r.category_id === list.category.id && r.district_id === d.id))
  const kinds = categories.filter((c) => c.id !== list.category.id && rows.some((r) =>
    r.category_id === c.id && (list.district ? r.district_id === list.district.id : districtIds.has(r.district_id))))
  const link = 'rounded-full bg-surface px-3.5 py-2 text-sm font-medium hover:text-accent'
  if (!places.length && !kinds.length) return null
  return (
    <nav className="mt-6 flex flex-col gap-5" aria-label={t.nearby}>
      {places.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <h2 className="font-bold">{t.otherPlaces(name(list.category))}</h2>
          <div className="flex flex-wrap gap-2">
            {places.map((d) => <Link key={d.id} href={`${root}/${list.category.slug}/${d.slug}`} className={link}>{name(d)}</Link>)}
          </div>
        </div>
      )}
      {kinds.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <h2 className="font-bold">{t.otherKinds(name(list.district ?? list.region))}</h2>
          <div className="flex flex-wrap gap-2">
            {kinds.map((c) => (
              <Link key={c.id} href={`${root}/${c.slug}/${(list.district ?? list.region).slug}`} className={`${link} inline-flex items-center gap-2`}>
                <CategoryIcon code={c.code} className="size-4 text-accent" />{name(c)}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
