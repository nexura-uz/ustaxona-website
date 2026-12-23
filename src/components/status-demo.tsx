'use client'

import { useState } from 'react'
import { type Content, STATUSES, type Status } from '@/content'

// the same order as the app shows it, and the same messages the bot really sends (backend app/notify.py),
// emoji included: they are the bot's own text. The lines inside the order card are the app's own table rules.
const ICON: Record<Status, string> = { accepted: '📥', in_progress: '🔧', ready: '✅', handed_over: '🤝' }
const PILL: Record<Status, string> = {
  accepted: 'bg-white text-muted',
  in_progress: 'bg-white text-accent',
  ready: 'bg-sun-soft text-sun-ink',
  handed_over: 'bg-white/85 text-muted',
}
const TIMES = ['10:02', '10:40', '15:18', '17:05']
const ITEM = '#127 · Samsung Galaxy A54'
const SHOP = 'TechVision'

export function StatusDemo({ t }: { t: Content['demo'] }) {
  const [at, setAt] = useState(0)
  const status = STATUSES[at]
  const money = (n: number) => `${n.toLocaleString('ru-RU').replace(/\s/g, ' ')} ${t.money}`
  const total = t.lines.reduce((sum, l) => sum + l.price, 0)
  const next = status !== 'handed_over' ? t.actions[status] : null

  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      {/* the shop's side: one order in the app */}
      <figure className="flex flex-col gap-1.5">
        <figcaption className="self-start rounded-md bg-paper px-1 text-sm text-muted">{t.shop}</figcaption>
        <div className="overflow-hidden rounded-[8px] bg-surface shadow-[0_1px_4px_rgb(27_58_107/0.28)]">
          {/* the app's order head: the number leads, the logo's four steps under it, "ready" in saffron */}
          <div className="flex flex-col gap-3 bg-accent p-4 text-white">
            <div className="flex items-center gap-3">
              <span className="text-4xl leading-none font-bold">#127</span>
              <span className={`rounded-md px-2 py-0.5 text-sm font-bold ${PILL[status]}`}>{t.statuses[status]}</span>
            </div>
            <div>
              <p className="text-lg font-bold">Samsung Galaxy A54</p>
              <p className="text-sm opacity-85">{t.customer}</p>
            </div>
            <div className="grid grid-cols-4 gap-1" aria-hidden>
              {STATUSES.map((s, i) => (
                <span key={s} className={`h-1.5 rounded-full transition-colors duration-300 ${i > at ? 'bg-white/25' : s === 'ready' ? 'bg-sun' : 'bg-white'}`} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 p-4">
            <p>{t.problem}</p>
            {at >= 2 && (
              <div className="flex flex-col text-[15px]">
                {t.lines.map((l) => (
                  <div key={l.name} className="flex justify-between gap-3 border-b border-line py-2">
                    <span>{l.name}</span>
                    <span className="num whitespace-nowrap">{money(l.price)}</span>
                  </div>
                ))}
                <div className="flex justify-between gap-3 pt-2.5 text-lg font-bold">
                  <span>{t.total}</span>
                  <span className="num whitespace-nowrap">{money(total)}</span>
                </div>
              </div>
            )}
            <button type="button" onClick={() => setAt(next ? at + 1 : 0)}
              className={`h-10 self-start rounded-lg px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${next ? 'bg-accent text-white hover:bg-deep' : 'bg-tint hover:bg-line'}`}>
              {next ?? t.restart}
            </button>
          </div>
        </div>
      </figure>

      {/* the customer's side: what reaches them in Telegram, one message per step */}
      <figure className="flex flex-col gap-1.5">
        <figcaption className="self-start rounded-md bg-paper px-1 text-sm text-muted">{t.chat}</figcaption>
        <div className="flex min-h-80 flex-col gap-3 rounded-[8px] bg-telegram p-4" aria-live="polite">
          <span className="self-center rounded-full bg-black/10 px-3 py-0.5 text-sm text-ink/70">{t.bot}</span>
          {STATUSES.slice(0, at + 1).map((s, i) => (
            <div key={s} className="max-w-[22rem] rounded-2xl rounded-bl-md bg-bubble px-3.5 py-2.5 leading-snug">
              <p className="font-semibold">
                {ICON[s]} {t.statuses[s]}
              </p>
              <p>
                <b>{ITEM.split(' · ')[0]}</b> · {ITEM.split(' · ')[1]}
              </p>
              <p>🏪 {SHOP}</p>
              {s === 'ready' && t.visit.map((line) => <p key={line}>{line}</p>)}
              {i >= 2 && (
                <div className="mt-2 flex flex-col">
                  <p>🛠 <b>{t.works}</b></p>
                  <p>• {t.lines[0].name} — <b className="num">{money(t.lines[0].price)}</b></p>
                  <p className="mt-2">🔩 <b>{t.parts}</b></p>
                  <p>• {t.lines[1].name} — <b className="num">{money(t.lines[1].price)}</b></p>
                  <p className="mt-2">💰 <b className="num">{t.total}: {money(total)}</b></p>
                </div>
              )}
              {t.notes[s] && <p className="mt-2">{t.notes[s]}</p>}
              <p className="num mt-1 text-right text-sm text-muted">{TIMES[i]}</p>
              {s === 'ready' && (
                <span className="mt-2 block rounded-md bg-telegram py-1.5 text-center text-sm">{t.map}</span>
              )}
              {s === 'handed_over' && (
                <div className="mt-2 grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className="rounded-md bg-telegram py-1.5 text-center text-sm">
                      {n} ⭐
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </figure>
    </div>
  )
}
