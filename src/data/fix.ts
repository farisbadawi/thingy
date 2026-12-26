import vague from './vague'
import type { Dict, Word } from './index'
import { terms } from './search'

export type Choice = { to: string; word?: Word; find?: boolean }
export type Part = { text: string; why?: string; choices?: Choice[] }
type Rule = { re: RegExp; why: string; to: [string, string][] }

const RULES: Rule[] = vague.trim().split('\n? ').map((g) => {
  const [head, ...rest] = g.replace(/^\? /, '').split('\n')
  const cut = head.lastIndexOf(' | ')
  return { re: new RegExp(`(?<![\\w'-])(?:${head.slice(0, cut)})(?![\\w'-])`, 'gi'), why: head.slice(cut + 3), to: rest.map((l) => l.replace(/^> /, '').split(' | ') as [string, string]) }
})
export const ruleKeys = RULES.flatMap((r) => r.to.map((t) => t[1]))
export const ruleCount = RULES.length

/** A name as it reads inside a sentence: "Progress bar" becomes "progress bar", "CDN" stays. */
export const inline = (w: Word) => {
  const n = w.name.replace(/\s*\(.*\)/, '')
  return n.split(' ').map((x, i) => (i === 0 && /^[A-Z][a-z'-]*$/.test(x) && !/^(Boolean|Kubernetes|Electron|Bluetooth|Markdown)$/.test(x) ? x.toLowerCase() : x)).join(' ')
}

let phrases: { re: RegExp; word: Word }[] | null = null
/** Phrases such as "grey boxes while it loads" point at exactly one word. Only long, telling ones count. */
function nicknames(d: Dict) {
  if (phrases) return phrases
  const by = new Map<string, Word[]>()
  for (const w of d.all) for (const a of w.aka) if (a.split(' ').length >= 3 && terms(a).length >= 2) by.set(a.toLowerCase(), [...(by.get(a.toLowerCase()) ?? []), w])
  return (phrases = [...by].filter(([, w]) => w.length === 1).map(([a, w]) => ({ word: w[0], re: new RegExp(`(?<![\\w'-])(?:(?:the|a|an|that|this|those|these) )?${a.replace(/[^\w\s]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\w'-])`, 'gi') })))
}

/** Splits a prompt into plain text and vague parts, each with precise choices. */
export function inspect(text: string, d: Dict): Part[] {
  const hits: { a: number; b: number; why: string; choices: Choice[]; rank: number }[] = []
  for (const r of RULES) for (const m of text.matchAll(r.re)) hits.push({ a: m.index, b: m.index + m[0].length, why: r.why, rank: 1, choices: r.to.map(([to, k]) => (k === '?' ? { to, find: true } : { to, word: d.by[k] })) })
  for (const n of nicknames(d))
    for (const m of text.matchAll(n.re)) {
      const the = /^(the|a|an|that|this|those|these) /i.exec(m[0])?.[0].toLowerCase() ?? ''
      const near = d.find(m[0] + ' ', 3).filter((h) => h.word !== n.word && h.word.board === n.word.board).slice(0, 2)
      const art = the.startsWith('a') ? (/^[aeiou]/i.test(inline(n.word)) ? 'an ' : 'a ') : the && 'the '
      hits.push({ a: m.index, b: m.index + m[0].length, rank: 2, why: 'This has a real name.', choices: [n.word, ...near.map((h) => h.word)].map((w) => ({ to: art + inline(w), word: w })) })
    }
  // Exact nicknames beat general rules, then longer beats shorter. Nothing overlaps.
  hits.sort((x, y) => y.rank - x.rank || y.b - y.a - (x.b - x.a) || x.a - y.a)
  const kept: typeof hits = []
  for (const h of hits) if (!kept.some((k) => h.a < k.b && k.a < h.b)) kept.push(h)
  kept.sort((x, y) => x.a - y.a)
  const out: Part[] = []
  let at = 0
  for (const h of kept) {
    // Leave outer spaces in the plain text.
    const lead = /^\s*/.exec(text.slice(h.a, h.b))![0].length
    if (h.a + lead > at) out.push({ text: text.slice(at, h.a + lead) })
    out.push({ text: text.slice(h.a + lead, h.b), why: h.why, choices: h.choices })
    at = h.b
  }
  if (at < text.length) out.push({ text: text.slice(at) })
  return out
}
/** Keeps a capital letter at the start of a sentence. */
export const fit = (to: string, from: string) => (/^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to)
