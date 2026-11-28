import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { type At, SearchPage, listTitle, resolveAt } from '@/components/search-page'
import { CONTENT, type Lang } from '@/content'
import { getDirectory, getPlaces } from '@/lib/api'

// A list page (/telefon-va-planshet/chilonzor-tumani, /ru/... the same in Russian): the search with the kind and
// the place taken from the address. Pages with no listed shops stay reachable but ask Google not to index them.
type Props = { params: Promise<At>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function listMetadata(lang: Lang, { params }: Props): Promise<Metadata> {
  const at = await params
  const { categories, regions } = await getPlaces()
  const list = resolveAt(at, categories, regions)
  if (!list) notFound() // here, before the page streams, so the answer is a real 404
  const place = list.district ?? list.region
  const ids = new Set(list.district ? [list.district.id] : list.region.districts.map((d) => d.id))
  const shops = (await getDirectory().catch(() => [])).some((r) => r.category_id === list.category.id && ids.has(r.district_id))
  const name = (x: { name_uz: string; name_ru: string }) => (lang === 'ru' ? x.name_ru : x.name_uz)
  const path = `/${at.kind}/${at.place}`
  return {
    title: `${listTitle(lang, list.category, place)} | Ustaxona`,
    description: CONTENT[lang].search.listDescription(name(list.category), name(place)),
    alternates: { canonical: lang === 'ru' ? `/ru${path}` : path, languages: { uz: path, ru: `/ru${path}` } },
    ...(shops ? {} : { robots: { index: false } }),
  }
}

export function ListPage({ lang, params, searchParams }: Props & { lang: Lang }) {
  return <SearchPage lang={lang} searchParams={searchParams} at={params} />
}
