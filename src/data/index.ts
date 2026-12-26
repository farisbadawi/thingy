import { BOARDS, type Board } from './fields'
import { index, type Index } from './search'

export type Word = { id: string; key: string; name: string; means: string; say: string; aka: string[]; also: string[]; board: Board }
export type Dict = { all: Word[]; by: Record<string, Word>; on: Record<string, Word[]>; find: Index; mix: Record<string, [Word, string][]> }

const list = (t: string) => t.split(';').map((s) => s.trim()).filter(Boolean)
/** One word per line: id | name | meaning | sentence for your agent | what people call it; second name | what else to decide; second thing (optional) */
export function parse(board: Board, text: string): Word[] {
  return text.trim().split('\n').map((line) => {
    const [id, name, means, say, aka = '', also = ''] = line.split('|').map((s) => s.trim())
    return { id, key: board.id + '/' + id, name, means, say, aka: list(aka), also: list(also), board }
  })
}
export function build(text: Record<string, string>, mixups: string): Dict {
  const on = Object.fromEntries(BOARDS.filter((b) => text[b.id]?.trim()).map((b) => [b.id, parse(b, text[b.id])]))
  const all = Object.values(on).flat()
  const by = Object.fromEntries(all.map((w) => [w.key, w]))
  const mix: Dict['mix'] = {}
  for (const line of mixups.trim().split('\n').filter(Boolean)) {
    const [a, b, why] = line.split('|').map((s) => s.trim())
    if (!by[a] || !by[b]) continue
    ;(mix[a] ??= []).push([by[b], why])
    ;(mix[b] ??= []).push([by[a], why])
  }
  return { all, by, on, mix, find: index(all) }
}
let wait: Promise<Dict> | null = null
export const words = () => (wait ??= Promise.all([import('./words'), import('./mixups')]).then(([w, m]) => build(w.default, m.default + w.mixes)))
