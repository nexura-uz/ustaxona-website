import { Clock, MapPin, Navigation, Phone, Star } from 'lucide-react'
import Link from 'next/link'
import { OpenChip } from '@/components/open-chip'
import { CONTENT, type Lang } from '@/content'
import type { Shop } from '@/lib/api'

const money = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, ' ')
const phone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

// One shop in a list: its name opens its page; calling and the map are one tap each. The owners' page shows the
// same card with sample data, so owners see exactly what customers see.
export function ShopCard({ shop, lang, preview }: { shop: Shop; lang: Lang; preview?: boolean }) {
  const t = CONTENT[lang].search
  const district = lang === 'ru' ? shop.district.name_ru : shop.district.name_uz
  const chip = 'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap'
  const busy = { free: 'bg-[#e4f3ea] text-[#1e7a4c]', normal: 'bg-tint text-ink', busy: 'bg-tint text-ink' } // busy is a fact, not a warning
  return (
    <article className="flex items-center gap-3 rounded-xl bg-surface p-3 shadow-[0_1px_2px_rgba(19,42,51,0.06)]">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-center gap-2">
        {preview ? <span className="min-w-0 flex-1 truncate font-bold">{shop.name}</span> : (
          <Link href={`${lang === 'ru' ? '/ru' : ''}/s/${shop.id}-${shop.slug}`} className="min-w-0 flex-1 truncate font-bold hover:text-accent">
            {shop.name}
          </Link>
        )}
        {shop.rating.average !== null ? (
          <span className="num inline-flex items-center gap-1 font-bold whitespace-nowrap">
            <Star className="size-4 fill-signal text-signal" aria-hidden />{shop.rating.average.toFixed(1)}
            <span className="font-medium text-muted">({shop.rating.count})</span>
          </span>
        ) : (
          <span className="rounded-md bg-tint px-2 py-0.5 text-xs font-bold text-muted">{t.newShop}</span>
        )}
      </div>
      <p className="flex gap-1.5 text-sm text-muted">
        <MapPin className="mt-0.5 size-4 flex-none" aria-hidden />
        <span>{[district, shop.landmark].filter(Boolean).join(' · ')}</span>
        {shop.distance_km !== null && <span className="ml-auto flex-none font-semibold text-ink">{t.km(shop.distance_km.toLocaleString('ru-RU'))}</span>}
      </p>
      <div className="flex flex-wrap gap-1.5">
        <OpenChip hours={shop.hours} lang={lang} />
        {shop.speed?.ready_days && (
          <span className={`${chip} bg-[#fff1d1] text-[#7a4a00]`}><Clock className="size-3.5" aria-hidden />{t.ready(shop.speed.ready_days)}</span>
        )}
        {shop.speed && <span className={`${chip} ${busy[shop.speed.busy]}`}>{t.busy[shop.speed.busy]}</span>}
      </div>
      {shop.price && (
        <p className="flex justify-between gap-3 text-sm">
          <span className="text-muted">{shop.price.name}</span>
          <b className="num whitespace-nowrap">{t.from(money(shop.price.price_from))}</b>
        </p>
      )}
      </div>
      {/* round icon buttons beside the text keep the card short; a sample card shows them without calling anyone */}
      <div className={`flex flex-none flex-col gap-2 ${preview ? 'pointer-events-none' : ''}`} inert={preview}>
        {shop.phone && (
          <a href={`tel:${shop.phone}`} aria-label={`${t.call}: ${phone(shop.phone)}`}
            title={t.call} className="inline-flex size-11 items-center justify-center rounded-full bg-accent text-white hover:bg-[#08636e]">
            <Phone className="size-[18px]" aria-hidden />
          </a>
        )}
        {shop.map_url && (
          <a href={shop.map_url} target="_blank" rel="noreferrer" aria-label={t.map} title={t.map}
            className="inline-flex size-11 items-center justify-center rounded-full bg-tint text-accent hover:bg-[#d4e6e9]">
            <Navigation className="size-[18px]" aria-hidden />
          </a>
        )}
      </div>
    </article>
  )
}
