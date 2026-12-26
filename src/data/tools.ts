// Turns the three text files (recipes, broken, choices) into data the pages can use.
import { GROUPS } from './recipes'
import broken from './broken'
import choices from './choices'
import { terms } from './search'

export type Bit = { text: string } | { slot: number; options: { t: string; own: boolean }[] }
export type Recipe = { id: string; title: string; about: string; group: string; bits: Bit[] }
const slotRe = /\{([^{}]+)\}/g
export const cut = (body: string): Bit[] => {
  const bits: Bit[] = []
  let at = 0
  let slot = 0
  for (const m of body.matchAll(slotRe)) {
    if (m.index > at) bits.push({ text: body.slice(at, m.index) })
    bits.push({ slot: slot++, options: m[1].split('|').map((t) => ({ t: t.replace(/^\?/, ''), own: t.startsWith('?') })) })
    at = m.index + m[0].length
  }
  if (at < body.length) bits.push({ text: body.slice(at) })
  return bits
}
const blocks = (text: string) => text.split(/^### /m).slice(1).map((b) => {
  const [head, ...rest] = b.trim().split('\n')
  return { head: head.split(' | ').map((s) => s.trim()), rest }
})
export const RECIPES: Recipe[] = GROUPS.flatMap(([group, text]) => blocks(text).map(({ head: [id, title, about], rest }) => ({ id: `${group.split(' ')[0].toLowerCase()}-${id}`, title, about, group, bits: cut(rest.join('\n')) })))

export type Trouble = { id: string; group: string; title: string; match: RegExp[]; means: string; causes: string[]; say: string; word?: string; bag: Set<string> }
export const TROUBLES: Trouble[] = broken.split(/^## /m).slice(1).flatMap((g) => {
  const group = g.slice(0, g.indexOf('\n')).trim()
  return blocks(g).map(({ head, rest }) => {
    const [id, title, ...p] = head
    const line = (c: string) => rest.filter((l) => l.startsWith(c + ' ')).map((l) => l.slice(2))
    const means = rest.find((l) => !/^[->@] /.test(l)) ?? ''
    const causes = line('-')
    return { id, group, title, match: p.join(' | ').split(' ;; ').map((r) => new RegExp(r, 'i')), means, causes, say: line('>')[0], word: line('@')[0], bag: new Set(terms([title, title, means, ...causes].join(' '))) }
  })
})
/** Puts what was found in the pasted text into {1|fallback}. */
export const fill = (t: string, got: string[]) => t.replace(/\{(\d)\|([^}]*)\}/g, (_, n, or) => got[+n - 1] || or)
export type Found = { t: Trouble; got: string[]; sure: boolean }
/** The general rule loses against these when both fit the same text. */
const NARROW = ['mapfn', 'agentlies', 'refreshlost']
/** Exact patterns first, in the order of the longest match. Then troubles that share the most telling words. */
export function diagnose(text: string): Found[] {
  const q = text.trim()
  if (q.length < 3) return []
  const hits = TROUBLES.flatMap((t) => {
    let best: RegExpMatchArray | null = null
    for (const r of t.match) {
      const m = q.match(r)
      if (m && (!best || m[0].length > best[0].length)) best = m
    }
    return best ? [{ t, got: best.slice(1).filter(Boolean).map((s) => s.slice(0, 60)), sure: true, n: best[0].length + (NARROW.includes(t.id) ? 100 : 0) }] : []
  }).sort((a, b) => b.n - a.n)
  const words = [...new Set(terms(q))]
  const near = TROUBLES.filter((t) => !hits.some((h) => h.t === t))
    .map((t) => ({ t, got: [] as string[], sure: false, n: words.reduce((s, w) => s + (t.bag.has(w) ? 1 : 0), 0) }))
    .filter((h) => h.n >= Math.min(2, words.length))
    .sort((a, b) => b.n - a.n)
  return [...hits, ...near].slice(0, hits.length ? Math.max(1, Math.min(4, hits.length)) : 4)
}

export type Guide = { id: string; group: string; ask: string; options: { name: string; when: string; word?: string }[]; safe: string }
export const GUIDES: Guide[] = choices.split(/^## /m).slice(1).flatMap((g) => {
  const group = g.slice(0, g.indexOf('\n')).trim()
  return blocks(g).map(({ head: [id, ask], rest }) => ({
    id,
    group,
    ask,
    options: rest.filter((l) => l.startsWith('- ')).map((l) => {
      const [name, when, word] = l.slice(2).split(' | ').map((s) => s.trim())
      return { name, when, word }
    }),
    safe: rest.find((l) => l.startsWith('= '))?.slice(2) ?? '',
  }))
})
/** A fair guess: about four characters of English per token. */
export const tokens = (t: string) => Math.max(5, Math.round(t.length / 4 / 5) * 5)
