// The public shop search of the backend (app/public.py), read on the server. The site's key lets the server past the
// per-address limit: it asks on behalf of every visitor.
import { cacheLife } from 'next/cache'

const API = process.env.API_URL ?? 'http://localhost:8000'

type Names = { name_uz: string; name_ru: string }
// `slug`: the part of a list page's address (/telefon-va-planshet/chilonzor-tumani), from the Uzbek name
export type Category = Names & { id: number; code: string | null; slug: string }
export type District = Names & { id: number; slug: string }
export type Region = Names & { id: number; code: string; slug: string; districts: District[] }
export type Hours = { work_days: string; opens_at: string; closes_at: string; lunch_from: string | null; lunch_to: string | null }

export type Shop = {
  id: number
  name: string
  slug: string
  checked: boolean // the platform's admin has checked it
  district: Names & { region: Names }
  landmark: string | null
  hours: Hours
  open_now: boolean
  phone: string | null
  map_url: string | null
  distance_km: number | null
  rating: { count: number; average: number | null }
  speed: { busy: 'free' | 'normal' | 'busy'; ready_days: number | null; repairs: number } | null
  categories?: (Names & { id: number; code: string | null })[] // everything it repairs; missing until the backend with it is deployed
  price: { name: string; price_from: number } | null
}

// a shop's own page (backend app/search.py `page`)
export type ShopPage = Omit<Shop, 'distance_km' | 'price' | 'categories'> & {
  address: string | null
  categories: (Names & { id: number; code: string | null })[]
  services: { name: string; price_from: number; note: string | null; updated_at: string; category: Names }[]
  reviews: { rating: number; comment: string; created_at: string; name: string | null }[]
}

export const PAGE = 20 // the backend's page size

async function get<T>(path: string): Promise<T> {
  const key = process.env.SITE_API_KEY
  const res = await fetch(API + path, { headers: key ? { 'X-Site-Key': key } : {} })
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json()
}

export async function getPlaces() {
  'use cache'
  cacheLife('hours') // the kinds of repair and the regions change almost never
  return get<{ categories: Category[]; regions: Region[] }>('/public/places')
}

// which kinds have listed shops in which districts: only those list pages are linked and told to Google
export async function getDirectory() {
  'use cache'
  cacheLife('hours')
  return get<{ category_id: number; district_id: number; shops: number }[]>('/public/directory')
}

// null: no such shop, or it left the search
export async function getShop(id: number) {
  'use cache'
  cacheLife('minutes')
  try {
    return await get<ShopPage>(`/public/shops/${id}`)
  } catch (e) {
    if (String(e).includes('404')) return null
    throw e
  }
}

// every listed shop (id + slug): their pages are prepared ahead, and the sitemap lists them
export async function getAllShops() {
  'use cache'
  cacheLife('hours')
  return get<{ id: number; slug: string }[]>('/public/shops/all')
}

export async function searchShops(query: string) {
  'use cache'
  cacheLife('minutes') // "open now" and how busy a shop is change during the day
  return get<{ items: Shop[]; total: number }>(`/public/shops/search?${query}`)
}
