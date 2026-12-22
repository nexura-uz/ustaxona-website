import {
  AirVent, Car, Flame, Laptop, type LucideProps, Microwave, Printer, Refrigerator, Smartphone, Tv, WashingMachine,
  Wrench, createLucideIcon,
} from 'lucide-react'

// our own two, drawn in lucide's style: its robot vacuum looks like a face, and it has no boiler
const VacuumCleaner = createLucideIcon('vacuum-cleaner', [
  ['path', { d: 'M11 18v-2a5 5 0 0 1 5-5h1a5 5 0 0 1 5 5v2a1 1 0 0 1-1 1h-1', key: 'body' }],
  ['circle', { cx: '17', cy: '18', r: '3', key: 'wheel' }],
  ['path', { d: 'M14 19h-2a1 1 0 0 1-1-1', key: 'base' }],
  ['path', { d: 'M14 11.4V7a4 4 0 0 0-7.9-.9L4 18', key: 'hose' }],
  ['path', { d: 'M2 21v-1a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v1Z', key: 'nozzle' }],
])
const WaterHeater = createLucideIcon('water-heater', [
  ['rect', { x: '5', y: '2', width: '14', height: '16', rx: '4', key: 'tank' }],
  ['path', { d: 'M9 18v4', key: 'pipe-cold' }],
  ['path', { d: 'M15 18v4', key: 'pipe-hot' }],
  ['path', { d: 'M12 6.5s-2.5 2.6-2.5 4.4a2.5 2.5 0 0 0 5 0c0-1.8-2.5-4.4-2.5-4.4Z', key: 'drop' }],
])

// one picture per seeded category: people who read slowly find "the phone" faster than the word.
// A category without a code (added by an admin later) gets the plain wrench.
const ICONS: Record<string, typeof Wrench> = {
  phone: Smartphone, laptop: Laptop, printer: Printer, tv: Tv,
  washing_machine: WashingMachine, fridge: Refrigerator, air_conditioner: AirVent, water_heater: WaterHeater,
  gas_stove: Flame, vacuum_cleaner: VacuumCleaner, microwave: Microwave, car: Car,
}

export function CategoryIcon({ code, ...props }: { code: string | null } & LucideProps) {
  const Icon = (code && ICONS[code]) || Wrench
  return <Icon aria-hidden {...props} />
}

type Kind = { id: number; code: string | null; name_uz: string; name_ru: string }
const ORDER = Object.keys(ICONS)
const rank = (code: string | null) => (ORDER.indexOf(code ?? '') + ORDER.length + 1) % (ORDER.length + 1)

export const sortKinds = (kinds: Kind[]) => [...kinds].sort((a, b) => rank(a.code) - rank(b.code))

// what a shop repairs, as one small picture on its card: one kind is one big icon, up to four stand together,
// with more the last place says how many are left. The same box in the app and on the website.
export function KindsBox({ kinds, lang }: { kinds: Kind[]; lang: 'uz' | 'ru' }) {
  if (!kinds.length) return null
  const sorted = sortKinds(kinds)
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
