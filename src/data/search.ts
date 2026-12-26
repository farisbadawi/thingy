// Finds a word from a plain description. Runs in the browser: no server, no cost, nothing sent anywhere.
import type { Word } from './index'

const STOP = new Set('a an the of to in on at it its is are be when while where that this these those with and or for i you your my me we they he she thing thingy things part bit some something what how do does did can so as by from into up out one ones get gets like kind just there then than but not no if way want make made was were has have had will would which who called call name word'.split(' '))
/** Trims common endings so "loading", "loads" and "loaded" all match "load". */
export const stem = (w: string) => {
  let s = w
  if (s.length > 5) s = s.replace(/(ings?|ingly)$/, '')
  if (s.length > 4) s = s.replace(/(ies)$/, 'y').replace(/(ed|es|ly)$/, '')
  if (s.length > 3) s = s.replace(/([^s])s$/, '$1')
  if (s.length > 3) s = s.replace(/(.)\1$/, '$1').replace(/e$/, '')
  return s
}
export const split = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+#/.\s]/g, ' ').split(/[\s/]+/).map((w) => w.replace(/^\.+|\.+$/g, '')).filter(Boolean)
export const terms = (t: string) => {
  const all = split(t)
  const real = all.filter((w) => !STOP.has(w))
  return (real.length ? real : all).map(stem)
}

export type Hit = { word: Word; score: number; via?: string }
export type Index = (query: string, max?: number) => Hit[]
type Row = { word: Word; name: string[]; full: string; aka: string[][]; said: string[]; means: Set<string>; say: Set<string>; board: Set<string> }

const near = (a: string, b: string) => {
  // One slip: a missing, extra, wrong or swapped letter.
  if (Math.abs(a.length - b.length) > 1 || a === b) return a === b
  let i = 0
  while (a[i] === b[i] && i < a.length) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}

export function index(all: Word[]): Index {
  const rows: Row[] = all.map((word) => ({ word, name: terms(word.name), full: split(word.name).join(' '), aka: word.aka.map(terms), said: word.aka.map((a) => split(a).join(' ')), means: new Set(terms(word.means)), say: new Set(terms(word.say)), board: new Set(terms(word.board.title + ' ' + word.board.field.name)) }))
  const df = new Map<string, number>()
  for (const r of rows) for (const t of new Set([...r.name, ...r.aka.flat(), ...r.means])) df.set(t, (df.get(t) ?? 0) + 1)
  const vocab = [...df.keys()]
  const idf = (t: string) => Math.log(1 + rows.length / (1 + (df.get(t) ?? 0)))
  return (query, max = 12) => {
    const whole = split(query).join(' ')
    if (!whole) return []
    const typing = !/\s$/.test(query)
    const q = [...new Set(terms(query))]
    const last = q.at(-1)!
    // A word nobody uses here is probably a typo, so try the words that are one slip away.
    const slips = new Map(q.filter((t) => !df.has(t) && t.length > 3 && !(typing && t === last && vocab.some((v) => v.startsWith(t)))).map((t) => [t, vocab.filter((v) => v.length > 3 && near(t, v))]))
    const hits: Hit[] = []
    for (const r of rows) {
      let score = 0
      let got = 0
      let via: string | undefined
      let top = 0
      const eq = (t: string, x: string) => t === x || !!slips.get(t)?.includes(x) || (typing && t === last && t.length > 1 && x.startsWith(t))
      for (const t of q) {
        const k = idf(slips.get(t)?.[0] ?? t)
        const s = r.name.some((x) => eq(t, x)) ? 5 : r.aka.some((a) => a.some((x) => eq(t, x))) ? 3.4 : r.means.has(t) ? 1.6 : r.board.has(t) ? 0.9 : r.say.has(t) ? 0.5 : 0
        if (s) ((score += s * k), got++)
      }
      const said = r.said.findIndex((a) => a === whole || (whole.length > 5 && a.startsWith(whole)))
      if (!got && said < 0) continue
      r.aka.forEach((a, i) => {
        if (!a.length) return
        const both = a.filter((x) => q.some((t) => eq(t, x))).length
        const fit = (2 * both) / (a.length + q.length)
        if (fit > top) ((top = fit), (via = r.word.aka[i]))
      })
      score *= 0.4 + 0.6 * (got / q.length)
      score += top ** 2 * 14
      if (said >= 0) ((score += r.said[said] === whole ? 45 : 14), (via = r.word.aka[said]), (top = 1))
      if (r.full === whole) score += 60
      else if (q.length === 1 && slips.get(last)?.includes(r.full)) score += 30
      else if (r.full.startsWith(whole)) score += 22 - Math.min(12, r.full.length - whole.length)
      hits.push({ word: r.word, score, via: top > 0.45 ? via : undefined })
    }
    hits.sort((a, b) => b.score - a.score || a.word.name.length - b.word.name.length)
    return hits.filter((h) => h.score > hits[0].score * 0.16).slice(0, max)
  }
}
