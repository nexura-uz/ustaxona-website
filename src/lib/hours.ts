// A shop's hours in words, the same way the app says them (frontend/src/lib/hours.ts).
import { CONTENT, type Lang } from '@/content'
import type { Hours } from '@/lib/api'

// '1111110' → "Du–Sh"; '1101100' → "Du–Se, Pa–Ju": runs of open days, Monday first
export function showDays(days: string, lang: Lang): string {
  const names = CONTENT[lang].search.hours.days
  const runs: string[] = []
  for (let i = 0; i < 7; i++) {
    if (days[i] !== '1') continue
    let j = i
    while (j + 1 < 7 && days[j + 1] === '1') j++
    runs.push(i === j ? names[i] : `${names[i]}–${names[j]}`)
    i = j
  }
  return runs.join(', ')
}

// "Du–Sh 09:00–19:00, tushlik 13:00–14:00"; a time range never breaks inside (word joiners round the dash)
export function showHours(h: Hours, lang: Lang): string {
  const range = (from: string, to: string) => `${from}⁠–⁠${to}`
  const day = `${showDays(h.work_days, lang)} ${range(h.opens_at, h.closes_at)}`
  return h.lunch_from ? `${day}, ${CONTENT[lang].search.hours.lunch} ${range(h.lunch_from, h.lunch_to!)}` : day
}

// right now in Tashkent (the shops' time, whatever the device says): the day (0 = Monday) and "HH:MM"
function tashkentNow(): { day: number; time: string } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date())
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday')), time: `${get('hour')}:${get('minute')}` }
}

// "Ochiq · 19:00 gacha", "Tushlikda · 14:00 da ochiladi", "Yopiq · ertaga 09:00 da ochiladi": can I go now?
export function openState(h: Hours, lang: Lang): { open: boolean; text: string } {
  const w = CONTENT[lang].search.hours
  const { day, time } = tashkentNow()
  if (h.work_days[day] === '1' && h.opens_at <= time && time < h.closes_at) {
    if (h.lunch_from && h.lunch_to && h.lunch_from <= time && time < h.lunch_to) return { open: false, text: w.atLunch(h.lunch_to) }
    return { open: true, text: w.openUntil(h.lunch_from && time < h.lunch_from ? h.lunch_from : h.closes_at) }
  }
  if (h.work_days[day] === '1' && time < h.opens_at) return { open: false, text: w.closedToday(h.opens_at) }
  for (let k = 1; k <= 7; k++) {
    const next = (day + k) % 7
    if (h.work_days[next] === '1') return { open: false, text: k === 1 ? w.closedTomorrow(h.opens_at) : w.closedDay(w.days[next], h.opens_at) }
  }
  return { open: false, text: '' }
}
