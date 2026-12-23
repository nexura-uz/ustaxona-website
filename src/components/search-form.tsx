'use client'

import { ArrowLeft, ChevronDown, LocateFixed, MapPin, X } from 'lucide-react'
import Link, { useLinkStatus } from 'next/link'
import { useRouter } from 'next/navigation'
import { Fragment, useEffect, useOptimistic, useRef, useState, useTransition } from 'react'
import type { Region } from '@/lib/api'
import { CONTENT, type Lang } from '@/content'
import { PLACE_COOKIE, type Picked, href } from '@/lib/search'

const searchPath = (lang: Lang) => (lang === 'ru' ? '/ru' : '/')

const names = (lang: Lang) => (x: { name_uz: string; name_ru: string }) => (lang === 'ru' ? x.name_ru : x.name_uz)

// A tap must show at once, before the answer comes: while its link waits this marks it, and the styles do the rest
// (the tapped button takes the colour, the old cards fade: `has-data-pending` here and in search-page.tsx).
export function Pending() {
  return useLinkStatus().pending && <span data-pending hidden />
}

// Where: one line showing the place; a tap opens the list: the districts of the current region (and the whole
// region) first, the other regions one tap away. A sheet from the bottom on phones, a popup on wide screens.
// Places with shops of the picked kind come first (`withShops`: their district ids, null when unknown).
export function PlacePicker({ lang, regions, picked, withShops }: { lang: Lang; regions: Region[]; picked: Picked; withShops: number[] | null }) {
  const t = CONTENT[lang].search
  const name = names(lang)
  const router = useRouter()
  const [pending, start] = useTransition()
  const [place, showPlace] = useOptimistic(picked.place) // the new place's name shows while its shops load
  const id = Number(place.slice(1))
  const current = regions.find((r) => (place[0] === 'r' ? r.id === id : r.districts.some((d) => d.id === id))) ?? regions[0]
  const district = place[0] === 'd' ? current.districts.find((d) => d.id === id) : undefined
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

  // the list closes at once, and its link with it, so the picker itself waits for the answer
  const choose = (to: string) => (e: { preventDefault: () => void }) => {
    e.preventDefault()
    document.cookie = `${PLACE_COOKIE}=${to}; path=/; max-age=31536000; samesite=lax`
    setOpen(false)
    start(() => {
      showPlace(to)
      router.push(href(searchPath(lang), picked, { place: to }), { scroll: false })
    })
  }
  const has = (d: { id: number }) => !withShops || withShops.includes(d.id)
  const full = region?.districts.filter(has) ?? []
  const empty = region?.districts.filter((d) => !has(d)) ?? []
  const item = 'flex min-h-11 items-center rounded-lg px-3 text-left font-medium hover:bg-tint'

  return (
    <div className="relative min-w-0 flex-1">
      {pending && <span data-pending hidden />}
      <button type="button" aria-expanded={open} onClick={() => { setRegion(current); setOpen(true) }}
        className="tap flex h-10 w-full items-center gap-2 rounded-lg bg-surface px-3 shadow-[0_1px_3px_rgb(27_58_107/0.3)] text-left text-[15px] font-semibold hover:bg-tint">
        <MapPin className="size-4.5 flex-none" aria-hidden />
        <span className="sr-only">{t.place}: </span>
        <span className="min-w-0 flex-1 truncate">{district ? name(district) : t.whole(name(current))}</span>
        <ChevronDown className="size-4.5 flex-none" aria-hidden />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-ink/30 md:bg-transparent" onClick={() => setOpen(false)} aria-hidden />
          <div ref={panel} role="dialog" aria-label={t.place}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80vh] flex-col rounded-t-2xl bg-surface shadow-xl md:absolute md:inset-x-auto md:top-12 md:bottom-auto md:left-0 md:max-h-[60vh] md:w-[26rem] md:rounded-xl">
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
                  <Link href={href(searchPath(lang), picked, { place: `r${region.id}` })} scroll={false} onNavigate={choose(`r${region.id}`)}
                    className={`${item} font-semibold text-accent`}>{t.whole(name(region))}</Link>
                  {[full, empty].map((districts, i) => districts.length > 0 && (
                    <Fragment key={i}>
                      {i === 1 && <p className="px-3 pt-3 pb-1 text-sm text-muted">{t.noShopsYet}</p>}
                      <div className="grid grid-cols-2 gap-x-1">
                        {districts.map((d) => (
                          <Link key={d.id} href={href(searchPath(lang), picked, { place: `d${d.id}` })} scroll={false} onNavigate={choose(`d${d.id}`)}
                            aria-current={place === `d${d.id}` ? 'true' : undefined}
                            className={`${item} ${i === 1 ? 'text-muted' : ''} aria-[current=true]:bg-tint aria-[current=true]:text-accent`}>{name(d)}</Link>
                        ))}
                      </div>
                    </Fragment>
                  ))}
                </>
              ) : (
                regions.map((r) => (
                  <button key={r.id} type="button" onClick={() => setRegion(r)} className={`${item} w-full justify-between ${r.districts.some(has) ? '' : 'text-muted'}`}>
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
  const [pending, start] = useTransition()
  const [state, setState] = useState<'idle' | 'locating' | 'failed'>('idle')
  const find = () => {
    setState('locating')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setState('idle')
        start(() => router.replace(href(searchPath(lang), picked, { sort: 'near', lat: coords.latitude.toFixed(4), lng: coords.longitude.toFixed(4) }), { scroll: false }))
      },
      () => setState('failed'),
      { timeout: 15000, maximumAge: 300000 },
    )
  }
  return (
    <>
      {pending && <span data-pending hidden />}
      <button type="button" onClick={find} disabled={state === 'locating'} aria-pressed={picked.sort === 'near'}
        className="tap inline-flex h-10 flex-none items-center gap-2 rounded-lg bg-surface px-3 shadow-[0_1px_3px_rgb(27_58_107/0.3)] text-[15px] font-semibold hover:bg-tint disabled:opacity-60 aria-pressed:bg-ink aria-pressed:text-white">
        <LocateFixed className="size-4.5" aria-hidden />
        {state === 'locating' ? <span>{t.locating}</span> : <><span className="md:hidden">{t.nearShort}</span><span className="hidden md:inline">{t.near}</span></>}
      </button>
      {state === 'failed' && <p role="alert" className="basis-full text-sm font-semibold">{t.noLocation}</p>}
    </>
  )
}

// the order: the app's buttons, the chosen one a white tab on a grey track
export function SortTabs({ lang, picked }: { lang: Lang; picked: Picked }) {
  const t = CONTENT[lang].search
  const sorts = ['best', 'fast', ...(picked.lat ? ['near'] : [])] as (keyof typeof t.sorts)[]
  return (
    <nav aria-label={t.sort} className="group/sorts inline-flex max-w-full overflow-x-auto rounded-[14px] bg-tint p-0.5 [scrollbar-width:none]">
      {sorts.map((s) => {
        const on = picked.sort === s
        return (
          <Link key={s} href={href(searchPath(lang), picked, { sort: s })} replace scroll={false} aria-current={on ? 'true' : undefined}
            className={`inline-flex h-8 tap flex-none items-center rounded-[12px] px-3 text-sm whitespace-nowrap transition-colors has-data-pending:bg-surface has-data-pending:text-ink ${on ? 'bg-surface font-semibold text-ink shadow-xs group-has-data-pending/sorts:not-has-data-pending:bg-transparent group-has-data-pending/sorts:not-has-data-pending:text-muted' : 'text-muted hover:text-ink'}`}>
            {t.sorts[s]}<Pending />
          </Link>
        )
      })}
    </nav>
  )
}
