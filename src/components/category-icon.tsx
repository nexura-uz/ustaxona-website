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
