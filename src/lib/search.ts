// The search as it sits in the URL; shared by the server page and the client controls.
// `place` is "r<region id>" or "d<district id>".
export type Picked = { kind: string; place: string; sort: string; lat?: string; lng?: string }

export const PLACE_COOKIE = 'ustaxona-place' // the last place, so the next visit opens on it

// the same search with some parts changed, on the search page (`base`: / or /ru); the page count starts again
export function href(base: string, picked: Picked, change: Partial<Picked>) {
  const next = { ...picked, ...change }
  const q = new URLSearchParams()
  for (const key of ['kind', 'place', 'sort', 'lat', 'lng'] as const) if (next[key]) q.set(key, next[key]!)
  if (q.get('sort') === 'best') q.delete('sort')
  return `${base}?${q}`
}
