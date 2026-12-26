import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/* ---------- Address bar ---------- */
const read = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
let route = typeof location === 'undefined' ? [''] : read()
const subs = new Set<() => void>()
const tell = () => subs.forEach((f) => f())
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

if (typeof window !== 'undefined')
  window.addEventListener('hashchange', () => {
    const next = read()
    const same = next[0] === route[0] && next[1] === route[1]
    const go = () => {
      route = next
      flushSync(tell)
      if (!same) window.scrollTo(0, 0)
    }
    if (same || !document.startViewTransition || calm()) go()
    else document.startViewTransition(go)
  })
export const useRoute = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => route)
export const go = (path: string) => void (location.hash = '#/' + path)
/** Keeps the address in step with the open word without adding a page to the Back button. */
export const mark = (path: string) => {
  history.replaceState(null, '', '#/' + path)
  route = read()
}

/* ---------- What you have seen, saved and learned. Lives in this browser only. ---------- */
export type Saved = { seen: Record<string, 1>; kept: string[]; box: Record<string, number>; theme?: 'light' | 'dark'; sound?: boolean; best?: number }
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
