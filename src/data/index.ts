import { BOARDS, type Board } from './fields'
import { index, type Index } from './search'

export type Word = { id: string; key: string; name: string; means: string; say: string; aka: string[]; also: string[]; board: Board }
export type Dict = { all: Word[]; by: Record<string, Word>; on: Record<string, Word[]>; find: Index; mix: Record<string, [Word, string][]>; names: number; twins: (w: Word) => Word[] }

/** These names mean different things in different places. Every other shared name is one thing shown on two boards. */
export const HOMONYMS = new Set('index select transaction transform container trace loop wireframe contrast element key class export component tag swap gutter breakpoint overflow saturation frame token prompt role memory label command flag repository commit branch header track step filter regression layer action trigger allowlist minimap checkpoint mask regression'.split(' ').concat('status bar', 'default value', 'split screen', 'false positive', 'permission prompt', 'quick action', 'slash command'))
export const bare = (name: string) => name.replace(/\s*\(.*\)/, '').toLowerCase()
/** Lower case words with one space around each, so labels can be compared. */
export const flat = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `
const list = (t: string) => t.split(';').map((s) => s.trim()).filter(Boolean)
/** One word per line: id | name | meaning | sentence for your agent | what people call it; second name | what else to decide; second thing (optional) */
export function parse(board: Board, text: string): Word[] {
  return text.trim().split('\n').map((line) => {
    const [id, name, means, say, aka = '', also = ''] = line.split('|').map((s) => s.trim())
    return { id, key: board.id + '/' + id, name, means, say, aka: list(aka), also: list(also), board }
  })
}
export function build(text: Record<string, string>, mixups: string, details = ''): Dict {
  const on = Object.fromEntries(BOARDS.filter((b) => text[b.id]?.trim()).map((b) => [b.id, parse(b, text[b.id])]))
  const all = Object.values(on).flat()
  const by = Object.fromEntries(all.map((w) => [w.key, w]))
  for (const line of details.trim().split('\n')) {
    const [k, also] = line.split(' | ')
    if (by[k] && !by[k].also.length) by[k].also = list(also)
  }
  const mix: Dict['mix'] = {}
  for (const line of mixups.trim().split('\n').filter(Boolean)) {
    const [a, b, why] = line.split('|').map((s) => s.trim())
    if (!by[a] || !by[b]) continue
    ;(mix[a] ??= []).push([by[b], why])
    ;(mix[b] ??= []).push([by[a], why])
  }
  const same = new Map<string, Word[]>()
  for (const w of all) same.set(bare(w.name), [...(same.get(bare(w.name)) ?? []), w])
  const search = index(all)
  const find: Index = (q, max = 12) => {
    const had = new Set<string>()
    // One row for one thing, even when two boards show it.
    return search(q, max * 2).filter(({ word: { name } }) => HOMONYMS.has(bare(name)) || (!had.has(bare(name)) && had.add(bare(name)))).slice(0, max)
  }
  return { all, by, on, mix, find, names: same.size, twins: (w) => same.get(bare(w.name))!.filter((o) => o !== w) }
}
let wait: (Promise<Dict> & { status?: string; value?: Dict }) | null = null
/** Marked as done the moment it arrives, so a page that needs the words never blinks. */
export const words = (): Promise<Dict> =>
  (wait ??= Promise.all([import('./words'), import('./mixups'), import('./details')]).then(([w, m, x]) => {
    const d = build(w.default, m.default + w.mixes, x.default)
    Object.assign(wait!, { status: 'fulfilled', value: d })
    return d
  }))

/** What to look at in the picture for each word: spot[board][word]. Lines are `word: what you see`, under a `# board` line. */
export type Spots = Record<string, Record<string, string>>
export function readSpots(text: string): Spots {
  const out: Spots = {}
  let at: Record<string, string> = {}
  for (const line of text.split('\n')) {
    if (line.startsWith('# ')) at = out[line.slice(2).trim()] = {}
    else if (line.trim()) at[line.slice(0, line.indexOf(':'))] = line.slice(line.indexOf(':') + 1).trim()
  }
  return out
}
let spotted: (Promise<Spots> & { status?: string; value?: Spots }) | null = null
export const spots = (): Promise<Spots> =>
  (spotted ??= import('./spots').then((m) => {
    const value = readSpots(m.default)
    Object.assign(spotted!, { status: 'fulfilled', value })
    return value
  }))
