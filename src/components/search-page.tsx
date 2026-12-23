import { cookies } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { type ReactNode, Suspense } from 'react'
import { KindPicture, OnShelf, SHELF_ITEM, shortName, sortKinds } from '@/components/category-icon'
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
      <SiteHeader lang={lang} twins={{ uz: '/', ru: '/ru' }} sky />
      <main className="wood group/search flex-1 pb-8">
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
    <div aria-hidden>
      <Band>
        <div className="h-10 rounded-lg bg-surface" />
        <div className="h-24 md:h-52" />
      </Band>
      <div className={`${WRAP} pt-7`}><div className="notebook relative h-96 rounded-lg" /></div>
    </div>
  )
}

// The light blue top of the search: where, and the shelf, with air above them; only a list page has a title here.
function Band({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div className="bg-linear-to-b from-sky to-ground">
      <div className={`${WRAP} flex flex-col gap-3 pb-4 md:pb-5 ${title ? 'pt-1' : 'pt-8 md:pt-14'}`}>{title}{children}</div>
    </div>
  )
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
const named = (lang: Lang) => (x: { name_uz: string; name_ru: string }) => (lang === 'ru' ? x.name_ru : x.name_uz)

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
  const waiting = 'transition-opacity group-has-data-pending/search:opacity-40'
  return (
    <>
      {/* where (one line, with near me), then what: the broken thing on the shelf, one button with its name; the shelf
          scrolls sideways on a phone */}
      {!list && <h1 className="sr-only">{t.h1}</h1>}
      <Band title={list && (
        <h1 className="text-2xl leading-tight font-extrabold text-balance md:text-3xl">
          {listTitle(lang, list.category, list.district ?? list.region)}
        </h1>
      )}>
        <div className="flex flex-wrap items-center gap-2">
          <PlacePicker lang={lang} regions={regions} picked={picked} withShops={withShops} />
          <NearButton lang={lang} picked={picked} />
        </div>
        <nav aria-label={t.kind} className="group/kinds -mx-4 flex gap-2 overflow-x-auto px-4 pt-1 pb-1.5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-5 lg:grid-cols-7 md:overflow-visible md:px-0">
          {[{ id: '', code: 'all', name_uz: t.anyKind, name_ru: t.anyKind }, ...sortKinds(categories)].map((c) => {
            const on = kind === String(c.id)
            // the chosen one is dark blue at once on a tap (data-pending), and the one before it lets go
            const label = on
              ? 'bg-ink text-white group-has-data-pending/kinds:not-group-has-data-pending/kind:bg-surface group-has-data-pending/kinds:not-group-has-data-pending/kind:text-ink'
              : 'group-has-data-pending/kind:bg-ink group-has-data-pending/kind:text-white'
            return (
              <Link key={c.id} href={href(base, picked, { kind: String(c.id) })} scroll={false} aria-current={on ? 'true' : undefined}
                title={name(c)} className={`${SHELF_ITEM} hover:shadow-[0_3px_10px_rgb(27_58_107/0.4)] md:w-auto`}>
                <OnShelf code={c.code} className={label}>{shortName(c, lang)}<Pending /></OnShelf>
              </Link>
            )
          })}
        </nav>
      </Band>
      <div className={`${WRAP} flex flex-col gap-4 pt-7 max-md:px-2.5`}>
        {!found && <p role="alert" className="rounded-[8px] bg-surface px-3 py-2 text-muted">{t.error}</p>}
        {found && (
          <section aria-live="polite" className="notebook relative flex flex-col gap-3 rounded-lg px-2.5 pt-6 pb-5 md:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`rounded-md bg-paper px-1 leading-tight ${waiting}`}>
                <h2 className="font-bold">{found.total ? t.pick : t.count(0)}</h2>
                {found.total > 0 && <p className="text-sm text-muted">{t.count(found.total)}</p>}
              </div>
              <SortTabs lang={lang} picked={picked} />
            </div>
            {found.items.length === 0 && (
              <div className="flex flex-col items-start gap-2 rounded-[8px] bg-surface px-3 py-3 shadow-[0_1px_4px_rgb(27_58_107/0.28)]">
                <p className="text-muted">{t.empty}</p>
                {regionOf && (
                  <Link href={href(base, picked, { place: `r${regionOf.id}` })} scroll={false} className="font-semibold text-accent hover:underline">
                    {t.wider(named(lang)(regionOf))}<Pending />
                  </Link>
                )}
              </div>
            )}
            {/* a new search is a new list (the key), so its cards come in softly; "more" only adds to the same one */}
            <div key={`${kind}|${place}|${sort}`} className={`grid animate-appear grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3 ${waiting}`}>
              {found.items.map((s) => <ShopCard key={s.id} shop={s} lang={lang} kind={kind} />)}
            </div>
            {found.items.length < found.total && pages < 10 && (
              <Link href={`${href(base, picked, {})}&page=${pages + 1}`} scroll={false} className="tap inline-flex h-10 items-center self-center rounded-lg bg-ink px-5 text-[15px] font-semibold text-white hover:bg-deep">
                {t.more}<Pending />
              </Link>
            )}
          </section>
        )}
        {list && <Nearby lang={lang} list={list} categories={categories} />}
        {/* for shop owners: one low strip after the shops, the page belongs to the people looking for a repair */}
        <Link href={ownersPath(lang)} className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg bg-ink px-4 py-3 text-white hover:bg-deep md:px-6">
          <span className="font-bold">{t.ownersLine}</span>
          <span className="rounded-lg bg-sun px-3.5 py-1.5 text-sm font-bold whitespace-nowrap text-ink">{t.ownersAdd} →</span>
        </Link>
      </div>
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
              <Link key={c.id} href={`${root}/${c.slug}/${(list.district ?? list.region).slug}`} className="inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pr-3.5 pl-1.5 text-sm font-medium hover:text-accent">
                <KindPicture code={c.code} size={28} />{name(c)}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
