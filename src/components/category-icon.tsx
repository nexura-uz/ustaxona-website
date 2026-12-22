import {
  AirVent, Car, Fan, Flame, Laptop, type LucideProps, Microwave, Printer, Refrigerator, ShowerHead, Smartphone,
  Tv, WashingMachine, Wrench,
} from 'lucide-react'

// one picture per seeded category: people who read slowly find "the phone" faster than the word.
// A category without a code (added by an admin later) gets the plain wrench.
const ICONS: Record<string, typeof Wrench> = {
  phone: Smartphone, laptop: Laptop, printer: Printer, tv: Tv,
  washing_machine: WashingMachine, fridge: Refrigerator, air_conditioner: AirVent, water_heater: ShowerHead,
  gas_stove: Flame, vacuum_cleaner: Fan, microwave: Microwave, car: Car,
}

export function CategoryIcon({ code, ...props }: { code: string | null } & LucideProps) {
  const Icon = (code && ICONS[code]) || Wrench
  return <Icon aria-hidden {...props} />
}

type Kind = { id: number; code: string | null; name_uz: string; name_ru: string }
const ORDER = Object.keys(ICONS)
const rank = (code: string | null) => (ORDER.indexOf(code ?? '') + ORDER.length + 1) % (ORDER.length + 1)

// what a shop repairs, as one small picture on its card: one kind is one big icon, up to four stand together,
// with more the last place says how many are left. The same box in the app and on the website.
export function KindsBox({ kinds, lang }: { kinds: Kind[]; lang: 'uz' | 'ru' }) {
  if (!kinds.length) return null
  const sorted = [...kinds].sort((a, b) => rank(a.code) - rank(b.code))
  const shown = sorted.slice(0, sorted.length > 4 ? 3 : 4)
  return (
    <span
      role="img"
      aria-label={sorted.map((c) => (lang === 'ru' ? c.name_ru : c.name_uz)).join(', ')}
      className="bg-tint text-accent flex size-12 flex-none flex-wrap content-center items-center justify-center gap-1 rounded-[8px]"
    >
      {shown.map((c) => (
        <CategoryIcon key={c.id} code={c.code} className={shown.length === 1 ? 'size-6' : 'size-4'} />
      ))}
      {sorted.length > 4 && <span className="w-4 text-center text-[11px] leading-4 font-semibold">+{sorted.length - 3}</span>}
    </span>
  )
}
