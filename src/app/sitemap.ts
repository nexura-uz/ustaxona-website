import type { MetadataRoute } from 'next'
import { getAllShops, getDirectory, getPlaces } from '@/lib/api'

const SITE = 'https://ustaxona.uz'

// The pages Google should know: the search, the owners' page, every list page that has listed shops (a kind in a
// district, and the same kind in the district's whole region) and every listed shop's page, each in both languages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['/', '/ustaxona-egalari']
  try {
    const [{ categories, regions }, rows] = await Promise.all([getPlaces(), getDirectory()])
    const kind = new Map(categories.map((c) => [c.id, c.slug]))
    const where = new Map(regions.flatMap((r) => r.districts.map((d) => [d.id, { district: d.slug, region: r.slug }] as const)))
    const lists = new Set<string>()
    for (const row of rows) {
      const k = kind.get(row.category_id), w = where.get(row.district_id)
      if (k && w) lists.add(`/${k}/${w.district}`).add(`/${k}/${w.region}`)
    }
    pages.push(...[...lists].sort(), ...(await getAllShops()).map((s) => `/s/${s.id}-${s.slug}`))
  } catch {
    // the API is down: the sitemap still lists the fixed pages
  }
  const ru = (path: string) => (path === '/' ? '/ru' : path === '/ustaxona-egalari' ? '/ru/vladeltsam' : `/ru${path}`)
  return pages.map((path) => ({
    url: SITE + path,
    alternates: { languages: { uz: SITE + path, ru: SITE + ru(path) } },
  }))
}
