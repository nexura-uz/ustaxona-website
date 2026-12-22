'use client'

import { BadgeCheck, Clock, Coffee, MapPin, Moon, Phone, Star } from 'lucide-react'
import Link from 'next/link'
import { KindsBox, sortKinds } from '@/components/category-icon'
import { useOpenState } from '@/components/open-chip'
import { CONTENT, type Lang } from '@/content'
import type { Shop } from '@/lib/api'

const phone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')
const STATE_ICON = { open: Clock, lunch: Coffee, closed: Moon }

// One shop in a list, like the app's card (frontend/src/routes/_app/shops/index.tsx): name and rating, what it
// repairs, the district, whether it is open now; the map and the call on the right, one above the other. Everything else (landmark,
// speed, prices) is on the shop's page. The call is filled only while the shop is open, so open shops stand out.
// The owners' page shows the same card with sample data, so owners see exactly what customers see.
// `kind`: the searched kind of repair, named first.
export function ShopCard({ shop, lang, kind, preview }: { shop: Shop; lang: Lang; kind?: string; preview?: boolean }) {
  const t = CONTENT[lang].search
  const district = lang === 'ru' ? shop.district.name_ru : shop.district.name_uz
  const kinds = sortKinds(shop.categories ?? [])
  const first = kinds.find((c) => String(c.id) === kind) ?? kinds[0]
  const now = useOpenState(shop.hours, lang) // null in the server's HTML: only the browser knows when it is read
  const Icon = STATE_ICON[now?.state ?? 'closed']
  // 36px to the eye; the invisible frame around it gives a thumb its 44px
  const round = "relative inline-flex size-9 items-center justify-center rounded-full border after:absolute after:-inset-[5px] after:content-['']"
  const quiet = 'border-line bg-surface text-ink hover:bg-tint'
  const text = (
    <>
      <KindsBox kinds={shop.categories ?? []} lang={lang} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="flex max-w-full items-center gap-2">
          <span className="min-w-0 truncate text-[15px] font-semibold">{shop.name}</span>
          {shop.checked && (
            <span role="img" aria-label={t.checked} title={t.checked} className="flex-none">
              <BadgeCheck className="size-5 fill-accent text-white" aria-hidden />
            </span>
          )}
          {shop.rating.average !== null ? (
            <span className="num inline-flex flex-none items-center gap-1 text-[15px] font-semibold whitespace-nowrap">
              <Star className="size-4 fill-signal text-signal" aria-hidden />{shop.rating.average.toFixed(1)}
              <span className="text-[13px] font-normal text-muted">({shop.rating.count})</span>
            </span>
          ) : shop.rating.count > 0 && (
            <span className="flex-none rounded-full bg-tint px-2 py-0.5 text-xs font-semibold text-muted">
              {CONTENT[lang].shop.reviewsN(shop.rating.count)}
            </span>
          )}
        </span>
        {/* each part stays whole; a narrow phone puts the district on its own line */}
        <span className="flex max-w-full flex-wrap gap-x-1.5 text-[13px] text-muted">
          {first && (
            <span className="whitespace-nowrap text-ink">
              {lang === 'ru' ? first.name_ru : first.name_uz}{kinds.length > 1 && ` +${kinds.length - 1}`}
            </span>
          )}
          <span className="truncate">{district}</span>
          {shop.distance_km !== null && <span className="flex-none font-semibold text-ink">{t.km(shop.distance_km.toLocaleString('ru-RU'))}</span>}
        </span>
        {/* the empty pill keeps its place until the browser fills it, so the list doesn't jump */}
        <span className="flex flex-wrap gap-1.5">
          <span title={now?.text} className={`inline-flex min-h-5 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${now ? '' : 'invisible'} ${now?.open ? 'bg-[#e4f3ea] text-[#1e7a4c]' : 'bg-tint text-muted'}`}>
            <Icon className="size-3.5" aria-hidden />
            <span className="num" aria-hidden>{now?.short}</span>
            <span className="sr-only">{now?.text}</span>
          </span>
        </span>
      </span>
    </>
  )
  const textClass = 'flex min-w-0 flex-1 items-center gap-3'
  return (
    <article className="flex items-center gap-3 rounded-[8px] border border-line bg-surface px-3 py-2.5">
      {preview ? <div className={textClass}>{text}</div> : (
        <Link href={`${lang === 'ru' ? '/ru' : ''}/s/${shop.id}-${shop.slug}`} className={textClass}>{text}</Link>
      )}
      {/* a sample card shows the buttons without calling anyone */}
      <div className={`flex flex-none flex-col gap-3 ${preview ? 'pointer-events-none' : ''}`} inert={preview}>
        {shop.map_url && (
          <a href={shop.map_url} target="_blank" rel="noreferrer" aria-label={t.map} title={t.map} className={`${round} ${quiet}`}>
            <MapPin className="size-3.5" aria-hidden />
          </a>
        )}
        {shop.phone && (
          <a href={`tel:${shop.phone}`} aria-label={`${t.call}: ${phone(shop.phone)}`} title={t.call}
            className={`${round} ${now?.open ? 'border-transparent bg-accent text-white hover:bg-[#08636e]' : quiet}`}>
            <Phone className="size-3.5" aria-hidden />
          </a>
        )}
      </div>
    </article>
  )
}
