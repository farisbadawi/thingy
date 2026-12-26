import { useRef, useState, type ReactNode } from 'react'
import { Bell, Bike, Check, Clock, Package, Search as Glass, ShoppingBasket, X } from 'lucide-react'
import { Btn, Bx, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const ITEMS = [
  { n: 'Harbor city bike', t: 'City', p: 240, d: 'Upright, with a basket and mudguards.', i: Bike },
  { n: 'Linden city bike', t: 'City', p: 310, d: 'Quiet gears, made for flat streets.', i: Bike },
  { n: 'Tin road bike', t: 'Road', p: 390, d: 'Light steel. Good for a city commute.', i: Bike },
  { n: 'Gravel runner', t: 'Road', p: 620, d: 'A bike for dirt tracks and city streets.', i: Bike },
  { n: 'Long cargo bike', t: 'Cargo', p: 880, d: 'Carries two kids across the city.', i: Bike },
  { n: 'Acorn kids bike', t: 'Kids', p: 90, d: 'Small wheels, for ages 4 to 6.', i: Bike },
  { n: 'Fox kids bike', t: 'Kids', p: 140, d: 'Six gears for the bigger hills.', i: Bike },
  { n: 'Brass bell', t: 'Parts', p: 14, d: 'Loud enough for city traffic.', i: Bell },
  { n: 'Wicker basket', t: 'Parts', p: 32, d: 'Holds a week of bread.', i: ShoppingBasket },
  { n: 'Front box', t: 'Parts', p: 120, d: 'Turns a city bike into a cargo bike.', i: Package },
]
const PRICES: Record<string, (p: number) => boolean> = { 'Under $100': (p) => p < 100, '$100 to $400': (p) => p >= 100 && p <= 400, 'Over $400': (p) => p > 400 }
const TYPES = ['City', 'Road', 'Cargo', 'Kids', 'Parts']
const IDEAS = ['city bike', 'city commute', 'road bike', 'cargo bike', 'kids bike', 'basket', 'bell', 'gravel']
const far = (a: string, b: string) => {
  let row = [...Array(b.length + 1).keys()]
  for (let i = 1; i <= a.length; i++) row = row.reduce<number[]>((r, _, j) => [...r, j ? Math.min(r[j - 1] + 1, row[j] + 1, row[j - 1] + +(a[i - 1] !== b[j - 1])) : i], [])
  return row[b.length]
}
/** Marks the typed words inside a text. Only the first mark on the page carries the word's name. */
const lit = (text: string, words: string[], w?: string): ReactNode => {
  if (!words.length) return text
  const parts = text.split(new RegExp(`(${words.map((x) => x.replace(/[^\w]/g, '\\$&')).join('|')})`, 'i'))
  return parts.map((p, i) => (i % 2 ? <mark key={i} data-w={i === 1 ? w : undefined} data-at="t">{p}</mark> : p))
}
const CSS = `.sea-body{display:grid;grid-template-columns:172px minmax(0,1fr);border-top:1px solid var(--line)}
.sea-f{display:flex;flex-direction:column;gap:14px;padding:14px;border-right:1px solid var(--line)}
.sea-list{height:236px;overflow:auto;scrollbar-width:thin}
.sea-row{height:59px;border-top:1px solid var(--line);padding:0 14px}
.sea-body mark,.sea-o mark{margin:0;padding:1px 0}
.sea-o:hover,.sea-o[data-on]{background:var(--s2)}
@container stage (max-width:520px){.sea-body{grid-template-columns:minmax(0,1fr)}.sea-f{flex-direction:row;border:0;border-bottom:1px solid var(--line);padding:10px 14px}.sea-f>div{flex:1}}`

export default function Search({ sel }: SceneProps) {
  const [q, setQ] = useState('city')
  const [scope, setScope] = useState('Everything')
  const [types, setTypes] = useState<string[]>([])
  const [prices, setPrices] = useState<string[]>(['$100 to $400'])
  const [sort, setSort] = useState('best')
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const [old, setOld] = useState(['kids bike', 'wicker basket', 'bell'])
  const field = useRef<HTMLInputElement>(null)
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const score = (x: (typeof ITEMS)[0]) => (words.every((w) => (x.n + x.d).toLowerCase().includes(w)) ? words.reduce((s, w) => s + (x.n.toLowerCase().includes(w) ? 3 : 1), 0) / (words.length || 1) : 0)
  const base = ITEMS.filter((x) => (!words.length || score(x)) && (scope === 'Everything' || (scope === 'Parts') === (x.t === 'Parts')))
  const okT = (x: (typeof ITEMS)[0]) => !types.length || types.includes(x.t)
  const okP = (x: (typeof ITEMS)[0]) => !prices.length || prices.some((p) => PRICES[p](x.p))
  const list = base.filter((x) => okT(x) && okP(x)).sort((a, b) => (sort === 'best' ? score(b) - score(a) : sort === 'low' ? a.p - b.p : b.p - a.p))
  const on = [...types, ...prices]
  const flip = (v: string) => (v in PRICES ? setPrices : setTypes)((l) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]))
  const clear = () => (setTypes([]), setPrices([]))
  const drop = q ? IDEAS.filter((s) => s.includes(q.toLowerCase()) && s !== q.toLowerCase()).slice(0, 5) : old
  const pick = (s: string) => (setQ(s), setOpen(false), setAt(-1), s && setOld((o) => [s, ...o.filter((x) => x !== s)].slice(0, 5)))
  const vocab = [...new Set(IDEAS.join(' ').split(' '))]
  const guess = words.length ? vocab.reduce((a, b) => (far(words[0], b) < far(words[0], a) ? b : a)) : 'city'
  const shut = () => setOpen(false)
  const full = () => (setOpen(false), !list.length && (setQ('city'), clear()))
  const none = () => (setOpen(false), list.length && setQ('crago'))
  useWhen(sel, { typeahead: () => (!(q && drop.length) && setQ('ci'), setOpen(true)), recent: () => (setQ(''), setOpen(true)), clearx: () => !q && setQ('city'), applied: () => (shut(), !on.length && setPrices(['$100 to $400'])), count: shut, sortby: shut, highlight: () => (full(), !q && setQ('city')), snippet: full, relevance: full, noresults: none, didyou: none }, true)
  const facet = (title: string, of: string[], ok: (x: (typeof ITEMS)[0], v: string) => boolean, w?: string) => (
    <Col g={2} data-w={w} data-at="bl">
      <Tx b s={14}>{title}</Tx>
      {of.map((v, i) => (
        <button key={v} type="button" role="checkbox" aria-checked={on.includes(v)} onClick={() => flip(v)} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 28, fontSize: 14, whiteSpace: 'nowrap' }}>
          <i style={{ display: 'grid', placeItems: 'center', width: 17, height: 17, borderRadius: 5, background: on.includes(v) ? 'var(--c)' : 'none', color: 'var(--ci)', boxShadow: on.includes(v) ? 'none' : 'inset 0 0 0 1.5px var(--ink3)' }}>{on.includes(v) && <Check size={12} strokeWidth={3.5} />}</i>
          {v}
          <span data-w={w && !i ? 'facetcount' : undefined} data-at="r" style={{ marginLeft: 'auto', color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>{base.filter((x) => ok(x, v)).length}</span>
        </button>
      ))}
    </Col>
  )
  return (
    <Bx g={0} style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <Row p={12} g={8}>
        <select data-w="scope" data-at="t" aria-label="Where to search" className="fieldbox" value={scope} onChange={(e) => setScope(e.target.value)} style={{ border: 0, width: 116, padding: '0 6px 0 10px', fontSize: 14 }}>
          {['Everything', 'Bikes', 'Parts'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <div className="fieldbox">
            <Glass size={17} aria-hidden style={{ flex: 'none', color: 'var(--ink3)' }} />
            <input ref={field} aria-label="Search the shop" placeholder="Search bikes and parts" value={q} onFocus={() => setOpen(true)} onBlur={shut} onChange={(e) => (setQ(e.target.value), setOpen(true), setAt(-1))}
              onKeyDown={(e) => { if (e.key === 'Enter') pick(drop[at] ?? q); else if (e.key === 'Escape') shut(); else if (e.key === 'ArrowDown') (e.preventDefault(), setAt((at + 1) % drop.length)); else if (e.key === 'ArrowUp') (e.preventDefault(), setAt(at < 1 ? drop.length - 1 : at - 1)) }} />
            <button type="button" data-w="clearx" data-at="t" aria-label="Clear the search" onPointerDown={(e) => e.preventDefault()} onClick={() => (setQ(''), setOpen(true), field.current?.focus())} style={{ display: 'grid', placeItems: 'center', width: 24, height: 24, borderRadius: 9, background: 'var(--s2)', visibility: q ? 'visible' : 'hidden' }}><X size={14} /></button>
          </div>
          {open && drop.length > 0 && (
            <Bx data-w={q ? 'typeahead' : 'recent'} data-at="bl" p={5} g={0} style={{ position: 'absolute', zIndex: 3, top: 45, left: 0, right: 0, boxShadow: '0 0 0 1px var(--line2), 0 18px 36px -14px rgba(0,0,0,.4)' }} onPointerDown={(e) => e.preventDefault()}>
              {drop.map((s, i) => (
                <button key={s} type="button" className="sea-o" data-on={i === at ? '' : undefined} onClick={() => pick(s)} style={{ display: 'flex', alignItems: 'center', gap: 9, minHeight: 36, padding: '0 9px', borderRadius: 8, textAlign: 'left' }}>
                  {q ? <Glass size={15} color="var(--ink3)" /> : <Clock size={15} color="var(--ink3)" />}
                  <span>{lit(s, words)}</span>
                </button>
              ))}
            </Bx>
          )}
        </div>
      </Row>
      <div className="sea-body">
        <div className="sea-f">
          {facet('Type', TYPES, (x, v) => x.t === v && okP(x), 'facet')}
          {facet('Price', Object.keys(PRICES), (x, v) => PRICES[v](x.p) && okT(x))}
        </div>
        <Col g={0}>
          <Row j="space-between" p="8px 14px 2px">
            <span data-w="count" data-at="t" role="status" style={{ fontWeight: 650 }}>{list.length} {list.length === 1 ? 'result' : 'results'}</span>
            <select data-w="sortby" data-at="t" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} style={{ border: 0, height: 32, padding: '0 6px', borderRadius: 8, background: 'var(--s2)', fontSize: 14, fontWeight: 550 }}>
              <option value="best">Best match</option>
              <option value="low">Cheapest first</option>
              <option value="high">Dearest first</option>
            </select>
          </Row>
          <Row g={6} p="0 14px" style={{ height: 40, overflowX: 'auto', scrollbarWidth: 'none' }}>
            {on.length ? (
              <Row g={6} data-w="applied" data-at="r">
                {on.map((v) => <button key={v} type="button" className="chip" aria-label={'Remove ' + v} aria-pressed onClick={() => flip(v)} style={{ minHeight: 28, padding: '0 9px 0 11px', whiteSpace: 'nowrap' }}>{v} <X size={13} /></button>)}
              </Row>
            ) : <Tx m>No filters on</Tx>}
            {on.length > 1 && <button type="button" onClick={clear} style={{ flex: 'none', fontSize: 14, textDecoration: 'underline', textUnderlineOffset: 3 }}>Clear all</button>}
          </Row>
          <div className="sea-list">
            {list.map((x, i) => (
              <Row key={x.n} className="sea-row" g={11}>
                <span style={{ display: 'grid', placeItems: 'center', flex: 'none', width: 40, height: 40, borderRadius: 9, background: 'color-mix(in oklab, var(--c) 12%, var(--s1))', color: 'var(--ct)' }}><x.i size={21} strokeWidth={1.8} aria-hidden /></span>
                <Col g={0} f={1}>
                  <b style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{lit(x.n, words, i ? undefined : 'highlight')}</b>
                  <span data-w={i ? undefined : 'snippet'} data-at="bl" style={{ alignSelf: 'flex-start', maxWidth: '100%', fontSize: 13.5, color: 'var(--ink2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lit(x.d, words)}</span>
                </Col>
                <Col g={5} a="flex-end">
                  <b style={{ fontWeight: 650, lineHeight: 1 }}>${x.p}</b>
                  <Row g={2} data-w={i ? undefined : 'relevance'} data-at="r" aria-label={score(x) > 2 ? 'Strong match' : 'Weak match'} style={{ padding: '2px 0' }}>
                    {[1, 2, 3].map((n) => <i key={n} style={{ width: 9, height: 5, borderRadius: 2, background: !words.length || score(x) >= n ? 'var(--c)' : 'var(--s3)' }} />)}
                  </Row>
                </Col>
              </Row>
            ))}
            {!list.length && (
              <Col data-w="noresults" data-at="tl" g={9} a="flex-start" p={18} style={{ margin: 14, borderRadius: 12, background: 'var(--s2)' }}>
                <Tx b s={16}>Nothing matches “{q}”{on.length ? ' with these filters' : ''}</Tx>
                {guess !== words[0] && <span data-w="didyou" data-at="r">Did you mean <button type="button" onClick={() => pick(guess)} style={{ color: 'var(--ct)', fontWeight: 650, textDecoration: 'underline', textUnderlineOffset: 3 }}>{guess}</button>?</span>}
                <Btn onClick={() => (clear(), setScope('Everything'), guess === words[0] || setQ(guess))} style={{ background: 'var(--s1)' }}>{on.length ? 'Clear the filters' : `Search for ${guess}`}</Btn>
              </Col>
            )}
          </div>
        </Col>
      </div>
    </Bx>
  )
}
