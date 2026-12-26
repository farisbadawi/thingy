import { useEffect, useLayoutEffect, useState, useSyncExternalStore, useTransition } from 'react'

/* ---------- Address bar ---------- */
const read = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
let route = typeof location === 'undefined' ? [''] : read()
const subs = new Set<() => void>()
/** The word of the part that was just pressed inside a scene, and whether it was a real control such as a button. */
export const tap: { id: string | null; ctl: boolean } = { id: null, ctl: false }
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Each page in the browser history gets a number, so Back and Forward return to the exact place you left. */
let visit = 0
let last = 0
const places: Record<number, number> = {}
if (typeof window !== 'undefined') {
  history.scrollRestoration = 'manual'
  visit = last = history.state?.n ?? 0
  history.replaceState({ n: visit }, '')
  window.addEventListener('scroll', () => (places[visit] = window.scrollY), { passive: true })
  window.addEventListener('hashchange', () => {
    if (history.state?.n === undefined) {
      last = Math.max(last, visit) + 1
      delete places[last]
      history.replaceState({ n: last }, '')
    }
    visit = history.state.n
    route = read()
    subs.forEach((f) => f())
  })
}
/** The current address. The old page stays on screen until the new one is ready, so there is never a blank moment. */
export function useRoute(): [string[], boolean] {
  const [at, set] = useState(route)
  const [busy, start] = useTransition()
  useEffect(() => {
    const f = () => start(() => set(route))
    subs.add(f)
    return () => void subs.delete(f)
  }, [])
  const page = at[0] + '/' + (at[0] === 'b' ? (at[1] ?? '') : '')
  useLayoutEffect(() => {
    window.scrollTo({ top: places[visit] ?? 0, behavior: 'instant' })
  }, [page])
  return [at, busy]
}
export const go = (path: string) => void (location.hash = '#/' + path)
/** Keeps the address in step with the open word without adding a page to the Back button. */
export const mark = (path: string) => {
  history.replaceState(history.state, '', '#/' + path)
  route = read()
}

/* ---------- What you have seen, saved and learned. Lives in this browser only. ---------- */
export type Saved = { seen: Record<string, 1>; kept: string[]; box: Record<string, number>; theme?: 'light' | 'dark'; sound?: boolean; best?: number; known?: 1 }
const KEY = 'thingy:v1'
const load = (): Saved => {
  try {
    return { seen: {}, kept: [], box: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { seen: {}, kept: [], box: {} }
  }
}
let state: Saved = typeof localStorage === 'undefined' ? { seen: {}, kept: [], box: {} } : load()
const ears = new Set<() => void>()
export const store = {
  get: () => state,
  set(next: Partial<Saved>) {
    state = { ...state, ...next }
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* private mode: keep it for this visit */
    }
    ears.forEach((f) => f())
  },
}
export const useStore = <T,>(pick: (s: Saved) => T): T => useSyncExternalStore((f) => (ears.add(f), () => ears.delete(f)), () => pick(state))

/* ---------- Small sounds, made on the spot, off until you turn them on ---------- */
let audio: AudioContext | null = null
export function tick(kind: 'tap' | 'right' | 'wrong' | 'done' = 'tap') {
  if (!state.sound) return
  audio ??= new AudioContext()
  const notes = { tap: [[1500, 0, 0.03, 0.03]], right: [[660, 0, 0.09, 0.07], [990, 0.08, 0.16, 0.07]], wrong: [[180, 0, 0.12, 0.06]], done: [[523, 0, 0.1, 0.07], [659, 0.09, 0.1, 0.07], [784, 0.18, 0.1, 0.07], [1047, 0.27, 0.3, 0.07]] }[kind]
  for (const [hz, at, len, vol] of notes) {
    const o = audio.createOscillator()
    const g = audio.createGain()
    const t = audio.currentTime + at
    o.type = kind === 'tap' ? 'square' : 'sine'
    o.frequency.value = hz
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(kind === 'tap' ? 0.012 : vol, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(audio.destination)
    o.start(t)
    o.stop(t + len + 0.02)
  }
}

export const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    document.body.append(t)
    t.select()
    document.execCommand('copy')
    t.remove()
  }
}
