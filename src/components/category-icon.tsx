import Image from 'next/image'
import type { ReactNode } from 'react'

// Our own drawings of what gets repaired, like the real things (public/kinds/<code>.svg), in the order of how often
// people need them, with a short name for the shelf ("Noutbuk", not "Kompyuter va noutbuk"). People who read slowly
// find "the phone" faster than the word. A category added later by an admin gets the toolbox and its own name.
const KINDS: Record<string, { uz: string; ru: string }> = {
  phone: { uz: 'Telefon', ru: 'Телефон' }, laptop: { uz: 'Noutbuk', ru: 'Ноутбук' },
  washing_machine: { uz: 'Kir mashina', ru: 'Стиралка' }, fridge: { uz: 'Muzlatgich', ru: 'Холодильник' },
  air_conditioner: { uz: 'Konditsioner', ru: 'Кондиционер' }, tv: { uz: 'Televizor', ru: 'Телевизор' },
  car: { uz: 'Avto', ru: 'Авто' }, microwave: { uz: 'Mikrotoʻlqin', ru: 'Микроволновка' },
  vacuum_cleaner: { uz: 'Changyutgich', ru: 'Пылесос' }, water_heater: { uz: 'Suv isitgich', ru: 'Бойлер' },
  gas_stove: { uz: 'Gaz plita', ru: 'Газ. плита' }, printer: { uz: 'Printer', ru: 'Принтер' },
}

type Kind = { id: number; code: string | null; name_uz: string; name_ru: string }
const ORDER = Object.keys(KINDS)
const rank = (code: string | null) => (ORDER.indexOf(code ?? '') + ORDER.length + 1) % (ORDER.length + 1)

export const sortKinds = <T extends { code: string | null }>(kinds: T[]) => [...kinds].sort((a, b) => rank(a.code) - rank(b.code))
export const shortName = (c: Omit<Kind, 'id'>, lang: 'uz' | 'ru') => KINDS[c.code ?? '']?.[lang] ?? (lang === 'ru' ? c.name_ru : c.name_uz)

// a picture beside the kind's name, so it says nothing to a screen reader; `eager`: it is on the first screen
export function KindPicture({ code, size, eager }: { code: string | null; size: number; eager?: boolean }) {
  return <Image src={`/kinds/${code && KINDS[code] ? code : 'other'}.svg`} alt="" width={size} height={size} loading={eager ? 'eager' : 'lazy'} className="flex-none" />
}

// a place on the shelf: the thing stands on the wood, its name under it. The parent is the frame (SHELF_ITEM), usually a
// link, so the thing and its name are one button.
export const SHELF_ITEM = 'group/kind flex min-w-24 flex-none md:min-w-0 flex-col overflow-hidden rounded-xl bg-surface text-center shadow-[0_2px_5px_rgb(27_58_107/0.28)]'
export function OnShelf({ code, className = '', big, children }: { code: string | null; className?: string; big?: boolean; children: ReactNode }) {
  return (
    <>
      <span className={`flex items-end justify-center bg-linear-to-b from-ground to-tint ${big ? 'h-28' : 'h-14 md:h-16'}`}><KindPicture code={code} size={big ? 88 : 48} eager /></span>
      <span className="ledge h-1.5" />
      <span className={`px-2 py-1.5 text-[13px] md:px-1 font-bold whitespace-nowrap ${className}`}>{children}</span>
    </>
  )
}

// what a shop repairs, as one small picture on its card: one kind is one big picture, up to four stand together,
// with more the last place says how many are left.
export function KindsBox({ kinds, lang }: { kinds: Kind[]; lang: 'uz' | 'ru' }) {
  if (!kinds.length) return null
  const sorted = sortKinds(kinds)
  const shown = sorted.slice(0, sorted.length > 4 ? 3 : 4)
  return (
    <span
      role="img"
      aria-label={sorted.map((c) => (lang === 'ru' ? c.name_ru : c.name_uz)).join(', ')}
      className="flex size-13 flex-none flex-wrap content-center items-center justify-center gap-0.5"
    >
      {shown.map((c) => <KindPicture key={c.id} code={c.code} size={shown.length === 1 ? 50 : 25} />)}
      {sorted.length > 4 && <span className="flex size-[25px] items-center justify-center rounded-[6px] bg-tint text-[11px] font-semibold">+{sorted.length - 3}</span>}
    </span>
  )
}
