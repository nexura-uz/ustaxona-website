'use client'

import { useSyncExternalStore } from 'react'
import { CONTENT, type Lang } from '@/content'
import type { Hours } from '@/lib/api'
import { tashkentNow } from '@/lib/hours'

const never = () => () => {}

// the week as a row of notebook days: when to come, days off in grey, today filled in (only the browser knows it)
export function WeekHours({ hours, lang }: { hours: Hours; lang: Lang }) {
  const t = CONTENT[lang].search.hours
  const today = useSyncExternalStore(never, () => tashkentNow().day, () => -1)
  return (
    <div className="flex flex-col gap-2">
      <ol className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {t.days.map((day, i) => {
          const open = hours.work_days[i] === '1'
          return (
            <li key={day} aria-current={i === today ? 'date' : undefined}
              className={`num flex flex-col items-center rounded-md py-1.5 text-[11px] leading-tight sm:text-xs ${i === today ? 'bg-accent text-white' : open ? 'bg-tint' : 'bg-ground text-muted'}`}>
              <b className="mb-0.5 text-sm">{day}</b>
              {open ? <><span>{hours.opens_at}</span><span>{hours.closes_at}</span></> : <span className="my-auto">{t.off}</span>}
            </li>
          )
        })}
      </ol>
      {hours.lunch_from && <p className="num text-sm text-muted first-letter:uppercase">{t.lunch} {hours.lunch_from}–{hours.lunch_to}</p>}
    </div>
  )
}
