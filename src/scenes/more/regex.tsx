import { useMemo, useState, type ReactNode } from 'react'
import { Bx, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const TEXT = `#00742  mina@fern.shop
2 Leek, 1 miso, $24.50
#00743  omar.k@bowl.com
3 leeks, $9, "no salt", "hot"
Refund for #00742 was $7`
const READY: Record<string, [pattern: string, flags: string]> = {
  Emails: ['[\\w.]+@\\w+\\.(com|shop)', 'g'],
  Prices: ['\\$\\d+(\\.\\d\\d)?', 'g'],
  'Order lines': ['^#\\d{5}', 'gm'],
  Soups: ['\\b(leek|miso)s?\\b', 'gi'],
  'All quotes': ['".+"', 'g'],
  'Each quote': ['".+?"', 'g'],
}
const FLAGS = { g: 'find every one', i: 'ignore capitals', m: 'check each line' }
type Token = { s: string; w: string; t: string }

/** Takes the pattern apart, left to right, and says what each piece asks for. */
function split(p: string, line: boolean): Token[] {
  const out: Token[] = []
  for (const [s] of p.matchAll(/\\.|\[(?:\\.|[^\]\\])*\]?|\(\?[:=!]|\{\d+(?:,\d*)?\}\??|[+*?]\??|[\s\S]/g)) {
    const last = out[out.length - 1]
    const few = s.length > 1 && s.endsWith('?')
    const add = (w: string, t: string) => void out.push({ s, w, t })
    if (/^\\[dD]$/.test(s)) add('charclass', s === '\\d' ? 'one digit' : 'anything but a digit')
    else if (/^\\[wW]$/.test(s)) add('charclass', s === '\\w' ? 'a letter, digit or underscore' : 'not a letter or digit')
    else if (/^\\[sS]$/.test(s)) add('charclass', s === '\\s' ? 'a space or a new line' : 'anything but a space')
    else if (/^\\[bB]$/.test(s)) add('boundary', 'the edge of a word')
    else if (s[0] === '\\') add('escapex', s[1] ? `a real ${s[1] === '.' ? 'dot' : s[1]}` : 'a lone backslash')
    else if (s[0] === '[' && s.length > 1) add('charclass', s[1] === '^' ? 'one character, but none of these' : 'one character out of these')
    else if (/^[+*?{]/.test(s) && (s.length > 1 || s !== '{')) {
      const n = s.match(/\d+/g)
      const many = s[0] === '+' ? 'one or more of it' : s[0] === '*' ? 'any number of it, even none' : s[0] === '?' ? 'may be missing' : n?.[1] ? `${n[0]} to ${n[1]} of it` : s.includes(',') ? `${n?.[0]} or more of it` : `exactly ${n?.[0]} of it`
      add(few ? 'lazy' : last?.w === 'wildcardx' ? 'greedy' : 'quantifier', few ? many.replace(' of it', '') + ', stops early' : last?.w === 'wildcardx' ? many.replace(' of it', '') + ', takes all it can' : many)
    } else if (s === '.') add('wildcardx', 'any one character')
    else if (s === '^' || s === '$') add('anchor', `the ${s === '^' ? 'start' : 'end'} of ${line ? 'a line' : 'the whole text'}`)
    else if (s[0] === '(') add('groupx', 'start of a group')
    else if (s === ')') add('groupend', 'end of the group')
    else if (s === '|') add('alternation', 'or')
    else if (last?.w === 'literal') ((last.s += s), (last.t = `exactly ${last.s}`))
    else add('literal', `exactly ${s}`)
  }
  return out
}
/** Some patterns take longer than the age of the universe. Those are explained, not run. */
const heavy = (p: string) => (p.match(/[+*{]/g)?.length ?? 0) > 5 || (/\)[+*{]/.test(p) && (p.match(/[+*{|]/g)?.length ?? 0) > 1)

export default function Regex({ sel }: SceneProps) {
  const [p, setP] = useState(READY.Emails[0])
  const [flags, setFlags] = useState(READY.Emails[1])
  const parts = split(p, flags.includes('m'))
  const load = (k: string) => (setP(READY[k][0]), setFlags(READY[k][1]))
  const need = (w: string, k: string) => () => parts.some((t) => t.w === w) || load(k)
  useWhen(sel, { literal: need('literal', 'Emails'), charclass: need('charclass', 'Emails'), quantifier: need('quantifier', 'Emails'), escapex: need('escapex', 'Emails'), groupx: need('groupx', 'Emails'), alternation: need('alternation', 'Soups'), anchor: need('anchor', 'Order lines'), boundary: need('boundary', 'Soups'), wildcardx: need('wildcardx', 'All quotes'), greedy: need('greedy', 'All quotes'), lazy: need('lazy', 'Each quote') })
  const [hits, error] = useMemo((): [[number, string][], string] => {
    if (!p) return [[], 'Type a pattern to start.']
    if (heavy(p)) return [[], 'Not run: repeats inside repeats can take forever.']
    try {
      const re = new RegExp(p, flags)
      const all = flags.includes('g') ? [...TEXT.matchAll(re)] : [re.exec(TEXT)].filter((m) => !!m)
      return [all.filter((m) => m[0]).map((m) => [m.index, m[0]]), '']
    } catch (e) {
      return [[], 'Not finished yet: ' + ((e as Error).message.split(': ').pop() ?? '').toLowerCase() + '.']
    }
  }, [p, flags])
  const marked: ReactNode[] = []
  let at = 0
  hits.forEach(([i, s], n) => {
    marked.push(TEXT.slice(at, i), <mark key={i} data-w={n ? undefined : 'matchx'} data-at="tr" style={{ background: 'color-mix(in oklab, var(--c) 26%, var(--s1))', color: 'inherit', borderRadius: 4, boxShadow: '0 2px 0 var(--c)' }}>{s}</mark>)
    at = i + s.length
  })
  marked.push(TEXT.slice(at))
  const seen = new Set<string>()
  return (
    <Col g={14} style={{ width: 'min(100%, 590px)' }}>
      <div className="pick" role="group" aria-label="Ready patterns" style={{ alignSelf: 'flex-start' }}>
        {Object.keys(READY).map((k) => (
          <button key={k} type="button" aria-pressed={p === READY[k][0]} onClick={() => load(k)}>{k}</button>
        ))}
      </div>
      <Row g={10} wrap>
        <div className={'fieldbox' + (error && p ? ' bad' : '')} data-w="regexp" data-at="tl" style={{ flex: '1 1 190px', minHeight: 48, fontFamily: 'var(--mono)', fontSize: 'clamp(14px, 3.4cqw, 17px)' }}>
          <Tx m s={17}>/</Tx>
          <input aria-label="Pattern" value={p} maxLength={36} spellCheck={false} autoCapitalize="off" autoCorrect="off" onChange={(e) => setP(e.target.value)} style={{ fontWeight: 600 }} />
          <Tx m s={17}>/{flags}</Tx>
        </div>
        <Row g={6} data-w="flag" data-at="tr">
          {(Object.keys(FLAGS) as (keyof typeof FLAGS)[]).map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={flags.includes(k)} title={FLAGS[k]} aria-label={FLAGS[k]} onClick={() => setFlags(flags.includes(k) ? flags.replace(k, '') : [...flags, k].sort().join(''))} style={{ fontFamily: 'var(--mono)', minWidth: 36, minHeight: 38, padding: 0, justifyContent: 'center', borderRadius: 9 }}>
              {k}
            </button>
          ))}
        </Row>
      </Row>
      <Row wrap g={16} a="stretch">
        <Col f="1 1 300px" g={8}>
          <Bx p="14px 16px" style={{ height: 174 }}>
            <div style={{ font: '400 14px/2.05 var(--mono)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', letterSpacing: '-.01em' }}>{marked}</div>
          </Bx>
          <Tx s={14.5} role="status" style={{ height: 40, color: error && p ? 'var(--bad)' : undefined }}>
            {error || (hits.length ? `Found ${hits.length} ${hits.length === 1 ? 'match' : 'matches'}.` : 'Nothing in this text has that shape.')}
          </Tx>
        </Col>
        <Col f="1 1 240px" g={0} style={{ height: 296, overflow: 'hidden' }}>
          <Tx s={13} m style={{ paddingBottom: 6 }}>The pattern, piece by piece</Tx>
          {parts.slice(0, 11).map((t, i) => {
            const first = !seen.has(t.w)
            seen.add(t.w)
            return (
              <Row key={i} g={10} style={{ height: 24.6 }}>
                <span data-w={first ? t.w : undefined} data-at="l" style={{ flex: '0 0 72px', textAlign: 'center', padding: '2px 4px', borderRadius: 6, background: 'var(--s2)', color: 'var(--ct)', font: '600 13.5px/1.35 var(--mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.s}</span>
                <Tx s={13.5}>{t.t}</Tx>
              </Row>
            )
          })}
        </Col>
      </Row>
    </Col>
  )
}
