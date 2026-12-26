import { useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Btn, Col, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Cells = Record<string, string>
type Val = number | string
const COLS = ['A', 'B', 'C', 'D', 'E', 'F']
const RAW = [['Day', 'Soup', 'Bowls', 'Price', 'Total', 'Tax'], ['Fri', 'Tomato', '4', '7', '=C2*D2', '=E2*$C$8'], ['Fri', 'Leek', '2', '8', '=C3*D3', ''], ['Sat', 'Tomato', '3', '7', '=C4*D4', ''], ['Sat', 'Miso', '5', '6', '=C5*D5', ''], ['Sat', 'Leek', '1', '8', '=C6*D6', ''], ['', 'Sum', '=SUM(C2:C6)', '', '=SUM(E2:E6)', '=E7*TaxRate'], ['Rate', '', '5%', '', '', ''], ['Find', 'Miso', '', '=XLOOKUP(B9,B2:B6,D2:D6)', '', '']]
const START: Cells = Object.fromEntries(RAW.flatMap((r, i) => r.map((v, c) => [COLS[c] + (i + 1), v])))
const NAMES: Cells = { TaxRate: 'C8' }
const bare = (r: string) => r.replaceAll('$', '')
const inside = (r: string) => {
  const [a, b] = bare(r).split(':')
  const out: string[] = []
  for (let c = COLS.indexOf(a[0]); c <= COLS.indexOf(b[0]); c++) for (let n = +a.slice(1); n <= +b.slice(1); n++) out.push(COLS[c] + n)
  return out
}
/** Works out one cell. Formulas may point at other cells, which are worked out first. */
function calc(id: string, cells: Cells, deep = 0): Val {
  const raw = (cells[id] ?? '').trim()
  if (/^-?[\d.]+%$/.test(raw)) return parseFloat(raw) / 100
  if (raw[0] !== '=') return raw !== '' && !isNaN(+raw) ? +raw : raw
  if (deep > 12) throw '#REF!'
  const body = raw.slice(1).replace(/\s/g, '')
  const t = body.match(/\$?[A-F]\$?\d+:\$?[A-F]\$?\d+|\$?[A-F]\$?\d+(?![A-Za-z])|[A-Za-z]+|\d*\.?\d+|[-+*/(),]/g) ?? []
  if (t.join('') !== body || !t.length) throw '#NAME?'
  let i = 0
  const get = (r: string) => calc(bare(r), cells, deep + 1)
  const num = (v: Val) => { if (typeof v === 'string' && v !== '') throw '#VALUE!'; return +v }
  const one = (): Val => {
    const x = t[i++]
    if (x === undefined) throw '#ERROR!'
    if (x === '-') return -num(one())
    if (x === '(') { const v = sum(); if (t[i++] !== ')') throw '#ERROR!'; return v }
    if (/^\$?[A-F]\$?\d+$/.test(x)) return get(x)
    if (/^[\d.]+$/.test(x)) return +x
    if (NAMES[x]) return get(NAMES[x])
    if (t[i] !== '(') throw '#NAME?'
    const args: string[] = []
    for (i++; t[i] !== ')'; i++) { if (i >= t.length) throw '#ERROR!'; if (t[i] !== ',') args.push(t[i]) }
    i++
    const nums = () => args.flatMap((a) => (a.includes(':') ? inside(a) : [a])).map(get).filter((v): v is number => typeof v === 'number')
    const fn = x.toUpperCase()
    if (fn === 'SUM') return nums().reduce((a, b) => a + b, 0)
    if (fn === 'AVERAGE') { const n = nums(); if (!n.length) throw '#DIV/0!'; return n.reduce((a, b) => a + b, 0) / n.length }
    if (fn === 'XLOOKUP' && args.length === 3) { const at = inside(args[1]).findIndex((c) => String(get(c)).toLowerCase() === String(get(args[0])).toLowerCase()); if (at < 0) throw '#N/A'; return get(inside(args[2])[at]) }
    throw '#NAME?'
  }
  const times = (): Val => { let v = one(); while (t[i] === '*' || t[i] === '/') { const op = t[i++]; const b = num(one()); if (op === '/' && !b) throw '#DIV/0!'; v = op === '*' ? num(v) * b : num(v) / b } return v }
  const sum = (): Val => { let v = times(); while (t[i] === '+' || t[i] === '-') { const op = t[i++]; const b = num(times()); v = op === '+' ? num(v) + b : num(v) - b } return v }
  const v = sum()
  if (i < t.length) throw '#ERROR!'
  return v
}
const value = (id: string, c: Cells): Val => { try { return calc(id, c) } catch (e) { return typeof e === 'string' ? e : '#ERROR!' } }
const money = (n: number) => (n < 0 ? '-$' : '$') + (Number.isInteger(n) ? Math.abs(n) : Math.abs(n).toFixed(2))
const show = (id: string, c: Cells) => { const v = value(id, c); return typeof v !== 'number' ? v : id === 'C8' ? +(v * 100).toFixed(2) + '%' : 'DEF'.includes(id[0]) ? money(v) : String(+v.toFixed(2)) }
const slide = (f: string, by: number) => (f[0] === '=' ? f.replace(/(\$?[A-F])(\$?)(\d+)/g, (_, c, lock, n) => c + lock + (lock ? n : +n + by)) : f)

export default function Sheets({ sel }: SceneProps) {
  const [cells, setCells] = useState(START)
  const [at, setAt] = useState('F2')
  const [tab, setTab] = useState<'Orders' | 'By day'>('Orders')
  const [tint, setTint] = useState(true)
  const [hold, setHold] = useState(true)
  const box = useRef<HTMLDivElement>(null)
  const put = (id: string, v: string) => setCells({ ...cells, [id]: v })
  useWhen(sel, { ...Object.fromEntries(['cellref', 'formula', 'lookup', 'freeze', 'condformat'].map((k) => [k, () => (setTab('Orders'), k === 'condformat' && setTint(true))])), range: () => (setTab('Orders'), setAt('E7')), fill: () => (setTab('Orders'), setAt('F2')), absolute: () => (setTab('Orders'), setAt('F2')), named: () => (setTab('Orders'), setAt('C8')), sheeterr: () => (setTab('Orders'), setAt('B9'), put('B9', 'Pho')), pivot: () => setTab('By day') })
  const raw = cells[at]
  const [c, r] = [COLS.indexOf(at[0]), +at.slice(1)]
  const span = raw[0] === '=' ? raw.match(/\$?[A-F]\$?\d+:\$?[A-F]\$?\d+/)?.[0] : undefined
  const [s0, s1] = span ? bare(span).split(':') : []
  const isNum = /^\d+(\.\d+)?%?$/.test(raw)
  const bump = (d: number) => put(at, String(Math.max(0, parseFloat(raw) + d)) + (raw.endsWith('%') ? '%' : ''))
  const ref = raw[0] === '=' && !span ? raw.match(/\$?[A-F]\$?\d+(?!.*\$?[A-F]\$?\d)/)?.[0] : undefined
  const lock = ref?.includes('$')
  const body = [2, 3, 4, 5, 6]
  const hot = body.find((n) => +value('E' + n, cells) > 25)
  const soups = [...new Set(body.map((n) => String(value('B' + n, cells))))]
  const days = [...new Set(body.map((n) => String(value('A' + n, cells))))]
  const total = (soup: string | null, day: string | null) => body.filter((n) => (!soup || value('B' + n, cells) === soup) && (!day || value('A' + n, cells) === day)).reduce((a, n) => a + (+value('E' + n, cells) || 0), 0)
  const line = '1px solid var(--line)'
  return (
    <Col g={12} style={{ width: 'min(100%, 590px)' }}>
      <Row g={8}>
        <Tx mono s={14} data-w="cellref" data-at="tl" style={{ width: 74, height: 40, lineHeight: '40px', textAlign: 'center', borderRadius: 9, background: 'var(--s2)', fontWeight: 600 }}>{Object.keys(NAMES).find((k) => NAMES[k] === at) ?? at}</Tx>
        <div className="fieldbox" data-w="fbar" data-at="t" style={{ flex: 1, minWidth: 0, fontFamily: 'var(--mono)', fontSize: 14 }}>
          <input aria-label={`What is in cell ${at}`} value={raw} maxLength={40} spellCheck={false} onChange={(e) => put(at, e.target.value)} />
        </div>
        <Btn v="icon" aria-label="One less" disabled={!isNum} onClick={() => bump(-1)}><Minus size={15} /></Btn>
        <Btn v="icon" aria-label="One more" disabled={!isNum} onClick={() => bump(1)}><Plus size={15} /></Btn>
      </Row>
      <div style={{ borderRadius: 12, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)', overflow: 'hidden' }}>
        <div ref={box} style={{ height: 268, overflow: 'auto', scrollbarWidth: 'thin' }}>
          {tab === 'Orders' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '26px repeat(6, minmax(0, 1fr))', gridAutoRows: 34, position: 'relative' }}>
              {Array.from({ length: 9 }, (_, i) => i + 1).flatMap((n) => [
                <Tx key={n} s={13} m style={{ gridRow: n, gridColumn: 1, display: 'grid', placeItems: 'center', background: 'var(--s2)', borderBottom: line, ...(n === 1 && hold ? { position: 'sticky', top: 0, zIndex: 3 } : {}) }}>{n}</Tx>,
                ...COLS.map((k, x) => {
                  const id = k + n
                  const v = show(id, cells)
                  const err = v[0] === '#'
                  const on = tint && k === 'E' && body.includes(n) && +value(id, cells) > 25
                  return (
                    <button key={id} type="button" aria-label={`Cell ${id}`} aria-pressed={at === id} data-w={id === 'A1' ? 'freeze' : id === 'C8' ? 'named' : id === 'D9' ? (err ? 'sheeterr' : 'lookup') : on && n === hot ? 'condformat' : id === 'E3' ? 'formula' : undefined} data-at={id === 'A1' ? 'l' : 'r'} onClick={() => setAt(id)}
                      style={{ gridRow: n, gridColumn: x + 2, minWidth: 0, padding: '0 clamp(4px, 1.4cqw, 9px)', overflow: 'hidden', whiteSpace: 'nowrap', textAlign: /[\d]/.test(v) ? 'right' : 'left', fontSize: 'clamp(13px, 2.5cqw, 14.5px)', fontVariantNumeric: 'tabular-nums', fontWeight: n === 1 || n === 7 ? 650 : 400, borderBottom: line, borderLeft: line, background: on ? 'color-mix(in oklab, var(--ok) 24%, var(--s1))' : n === 1 ? 'var(--s2)' : 'var(--s1)', color: err ? 'var(--bad)' : undefined, ...(n === 1 && hold ? { position: 'sticky', top: 0, zIndex: 3 } : {}) }}>
                      {v}
                    </button>
                  )
                }),
              ])}
              {span && <i data-w="range" data-at="l" style={{ gridColumn: `${COLS.indexOf(s0[0]) + 2} / ${COLS.indexOf(s1[0]) + 3}`, gridRow: `${s0.slice(1)} / ${+s1.slice(1) + 1}`, border: '2px dashed var(--c)', background: 'color-mix(in oklab, var(--c) 10%, transparent)', pointerEvents: 'none', zIndex: 1 }} />}
              <i style={{ gridColumn: c + 2, gridRow: r, outline: '2.5px solid var(--c)', outlineOffset: -2, pointerEvents: 'none', zIndex: 2 }} />
              {r > 1 && r < 6 && raw && <button type="button" data-w="fill" data-at="br" aria-label="Copy this down to row 6" onClick={() => setCells({ ...cells, ...Object.fromEntries(body.filter((n) => n > r).map((n) => [at[0] + n, slide(raw, n - r)])) })} style={{ gridColumn: c + 2, gridRow: r, alignSelf: 'end', justifySelf: 'end', width: 13, height: 13, background: 'var(--c)', border: '2px solid var(--s1)', cursor: 'crosshair', zIndex: 2 }} />}
            </div>
          ) : (
            <table className="tb" data-w="pivot" data-at="tr">
              <thead><tr><th>Sum of Total</th>{days.map((d) => <th key={d}>{d}</th>)}<th>All days</th></tr></thead>
              <tbody>
                {[...soups, null].map((s) => <tr key={s ?? 'all'} style={{ fontWeight: s ? 400 : 650 }}><td>{s ?? 'All soups'}</td>{[...days, null].map((d) => <td key={d ?? 'all'}>{money(total(s, d))}</td>)}</tr>)}
              </tbody>
            </table>
          )}
        </div>
        <Row data-w="sheettab" data-at="r" g={2} style={{ padding: '0 8px', height: 38, background: 'var(--s2)', width: 'fit-content', borderRadius: '0 0 10px 0' }}>
          {(['Orders', 'By day'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} style={{ height: 38, padding: '0 14px', fontSize: 14, fontWeight: 600, background: tab === k ? 'var(--s1)' : 'transparent', color: tab === k ? 'var(--ct)' : 'var(--ink2)' }}>{k}</button>
          ))}
        </Row>
      </div>
      <Row wrap g={14} style={{ minHeight: 40 }}>
        <Btn data-w="absolute" data-at="t" disabled={!ref} style={{ minWidth: 122, padding: '0 10px', fontSize: 14 }} onClick={() => ref && put(at, raw.replace(ref, lock ? bare(ref) : `$${ref[0]}$${ref.slice(1)}`))}>
          {ref ? <>{lock ? 'Unpin' : 'Pin'} <span style={{ fontFamily: 'var(--mono)' }}>{ref}</span></> : 'Nothing to pin'}
        </Btn>
        <Tick on={hold} set={(v) => (setHold(v), box.current?.scrollTo({ top: 99 }))}>Keep row 1 in view</Tick>
        <Tick on={tint} set={setTint}>Color totals over $25</Tick>
      </Row>
    </Col>
  )
}
