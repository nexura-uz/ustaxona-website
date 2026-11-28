'use client'

import { ArrowLeft, ChevronDown, LocateFixed, MapPin, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Region } from '@/lib/api'
import { CONTENT, type Lang } from '@/content'
import { PLACE_COOKIE, type Picked, href } from '@/lib/search'

const searchPath = (lang: Lang) => (lang === 'ru' ? '/ru' : '/')

const names = (lang: Lang) => (x: { name_uz: string; name_ru: string }) => (lang === 'ru' ? x.name_ru : x.name_uz)

// Where: one line showing the place; a tap opens the list: the districts of the current region (and the whole
// region) first, the other regions one tap away. A sheet from the bottom on phones, a popup on wide screens.
export function PlacePicker({ lang, regions, picked }: { lang: Lang; regions: Region[]; picked: Picked }) {
  const t = CONTENT[lang].search
  const name = names(lang)
  const id = Number(picked.place.slice(1))
  const current = regions.find((r) => (picked.place[0] === 'r' ? r.id === id : r.districts.some((d) => d.id === id))) ?? regions[0]
  const district = picked.place[0] === 'd' ? current.districts.find((d) => d.id === id) : undefined
  const [open, setOpen] = useState(false)
  const [region, setRegion] = useState<Region | null>(null) // null: the list of regions
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('a, button')?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open, region])

  const choose = (place: string) => {
    document.cookie = `${PLACE_COOKIE}=${place}; path=/; max-age=31536000; samesite=lax`
    setOpen(false)
  }
  const item = 'flex min-h-12 items-center rounded-lg px-3 text-left font-medium hover:bg-tint'

  return (
    <div className="relative min-w-0 flex-1">
      <button type="button" aria-expanded={open} onClick={() => { setRegion(current); setOpen(true) }}
        className="flex h-12 w-full items-center gap-2 rounded-lg border border-line bg-surface px-3 text-left font-semibold hover:border-accent">
        <MapPin className="size-5 flex-none text-accent" aria-hidden />
        <span className="sr-only">{t.place}: </span>
        <span className="min-w-0 flex-1 truncate">{district ? name(district) : name(current)}</span>
        <ChevronDown className="size-5 flex-none text-muted" aria-hidden />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-ink/30 md:bg-transparent" onClick={() => setOpen(false)} aria-hidden />
          <div ref={panel} role="dialog" aria-label={t.place}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80vh] flex-col rounded-t-2xl bg-surface shadow-xl md:absolute md:inset-x-auto md:top-14 md:bottom-auto md:left-0 md:max-h-[60vh] md:w-[26rem] md:rounded-xl">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2">
              {region ? (
                <button type="button" onClick={() => setRegion(null)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-semibold text-accent hover:bg-tint">
                  <ArrowLeft className="size-4" aria-hidden /> {t.otherRegion}
                </button>
              ) : <span className="px-2 font-semibold">{t.otherRegion}</span>}
              <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="ml-auto inline-flex size-11 items-center justify-center rounded-lg text-muted hover:bg-tint">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              {region ? (
                <>
                  <Link href={href(searchPath(lang), picked, { place: `r${region.id}` })} scroll={false} onClick={() => choose(`r${region.id}`)}
                    className={`${item} font-semibold text-accent`}>{t.whole(name(region))}</Link>
                  <div className="grid grid-cols-2 gap-x-1">
                    {region.districts.map((d) => (
                      <Link key={d.id} href={href(searchPath(lang), picked, { place: `d${d.id}` })} scroll={false} onClick={() => choose(`d${d.id}`)}
                        aria-current={picked.place === `d${d.id}` ? 'true' : undefined}
                        className={`${item} aria-[current=true]:bg-tint aria-[current=true]:text-accent`}>{name(d)}</Link>
                    ))}
                  </div>
                </>
              ) : (
                regions.map((r) => (
                  <button key={r.id} type="button" onClick={() => setRegion(r)} className={`${item} w-full justify-between`}>
                    {name(r)} <ChevronDown className="size-4 -rotate-90 text-muted" aria-hidden />
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// "near me": the browser asks once; the order becomes by distance
export function NearButton({ lang, picked }: { lang: Lang; picked: Picked }) {
  const t = CONTENT[lang].search
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'locating' | 'failed'>('idle')
  const find = () => {
    setState('locating')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setState('idle')
        router.replace(href(searchPath(lang), picked, { sort: 'near', lat: coords.latitude.toFixed(4), lng: coords.longitude.toFixed(4) }), { scroll: false })
      },
      () => setState('failed'),
      { timeout: 15000, maximumAge: 300000 },
    )
  }
  return (
    <>
      <button type="button" onClick={find} disabled={state === 'locating'} aria-pressed={picked.sort === 'near'}
        className="inline-flex h-12 flex-none items-center gap-2 rounded-lg px-3 font-semibold text-accent hover:bg-tint disabled:opacity-60 aria-pressed:bg-tint">
        <LocateFixed className="size-5" aria-hidden />
        {state === 'locating' ? <span>{t.locating}</span> : <><span className="md:hidden">{t.nearShort}</span><span className="hidden md:inline">{t.near}</span></>}
      </button>
      {state === 'failed' && <p role="alert" className="basis-full text-sm text-[#b3261e]">{t.noLocation}</p>}
    </>
  )
}

// the order: small, beside the count, since people rarely change it
export function SortSelect({ lang, picked }: { lang: Lang; picked: Picked }) {
  const t = CONTENT[lang].search
  const router = useRouter()
  const sorts = ['best', 'fast', 'open', ...(picked.lat ? ['near'] : [])] as (keyof typeof t.sorts)[]
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t.sort}</span>
      <select value={picked.sort} onChange={(e) => router.replace(href(searchPath(lang), picked, { sort: e.target.value }), { scroll: false })}
        className="h-10 appearance-none rounded-lg bg-transparent py-0 pr-8 pl-2 text-right text-sm font-semibold text-ink hover:bg-tint">
        {sorts.map((s) => <option key={s} value={s}>{t.sorts[s]}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 size-4 text-muted" aria-hidden />
    </label>
  )
}
