import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LoaderCircle, MousePointerClick, RotateCw, Smartphone, X } from 'lucide-react'
import { Btn, Col, Pic, Row, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'

const TABS = ['Elements', 'Console', 'Sources', 'Network', 'Application', 'Lighthouse'] as const
type Tab = (typeof TABS)[number]
type Part = 'img' | 'h2' | 'p' | 'button'
type Req = { id: number; name: string; size: string; ms: number; from: number }
const mono = { fontFamily: 'var(--mono)', fontSize: 13, lineHeight: '22px', letterSpacing: '-.02em' } as const
const FILES: [string, string, number, number][] = [['fern.shop', '3 KB', 40, 0], ['style.css', '12 KB', 30, 40], ['cart.js', '8 KB', 35, 40], ['menu.json', '2 KB', 90, 80], ['soup.jpg', '4.8 MB', 2900, 80]]
const CODE = ['function buy(soup) {', '  const old = cart.length', '  cart.push(soup)', '  show(cart.length)', '}']
const load = (id: number, slow: boolean, cached: boolean): Req[] => FILES.map(([name, size, ms, from], i) => (cached && i ? { id: id + i, name, size: 'saved', ms: 3, from } : { id: id + i, name, size, ms: ms * (slow ? 4 : 1), from: from * (slow ? 4 : 1) }))
const SCORES: [string, number][] = [['Performance', 41], ['Accessibility', 88], ['Best practices', 96], ['SEO', 100]]

export default function Devtools({ sel }: SceneProps) {
  const [tab, setTab] = useState<Tab>('Elements')
  const [part, setPart] = useState<Part>('h2')
  const [picking, setPicking] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const [title, setTitle] = useState('Tomato soup')
  const [cart, setCart] = useState(0)
  const [logs, setLogs] = useState<[text: string, bad?: boolean][]>([['Page ready in 3 s']])
  const [stop, setStop] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reqs, setReqs] = useState(() => load(0, false, false))
  const [slow, setSlow] = useState(false)
  const [keep, setKeep] = useState(false)
  const [skip, setSkip] = useState(false)
  const [score, setScore] = useState<'no' | 'wait' | 'yes'>('no')
  const [facts, setFacts] = useState<[string, string][]>([])
  const page = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    const el = page.current?.querySelector(`[data-part="${part}"]`)
    if (el) setFacts(((s) => [['font-size', s.fontSize], ['font-weight', s.fontWeight], ['height', Math.round(parseFloat(s.height)) + 'px'], ['width', Math.round(parseFloat(s.width)) + 'px'], ['display', s.display]])(getComputedStyle(el)) as [string, string][])
  }, [part, narrow, title])
  const open = (t: Tab, then?: () => void) => () => (tab !== t && setTab(t), then?.())
  const pressed = useRef(0)
  useWhen(sel, { elementsp: open('Elements'), computed: open('Elements'), consolep: open('Console'), sources: open('Sources'), linebp: open('Sources', () => !stop && performance.now() - pressed.current > 200 && setStop(3)), networkp: open('Network'), waterfallx: open('Network'), throttling: open('Network'), preserve: open('Network'), nocache: open('Network'), applicationp: open('Application'), lighthouse: open('Lighthouse') })
  const say = (t: string, bad?: boolean) => setLogs((l) => [...l, [t, bad] as [string, boolean?]].slice(-7))
  const add = () => (setCart((c) => c + 1), say(`added: ${title}`))
  const press = (p: Part, act?: () => void) => () => (picking ? (setPicking(false), setPart(p), setTab('Elements')) : act?.())
  const buy = () => (paused ? undefined : stop ? (setPaused(true), setTab('Sources')) : add())
  const reload = () => {
    setCart(0)
    setPaused(false)
    setLogs((l) => [...(keep ? l : []), ['Page ready'] as [string]].slice(-7))
    setReqs((r) => [...(keep ? r : []), ...load((r.at(-1)?.id ?? 0) + 1, slow, !skip)].slice(-15))
  }
  const test = () => (setScore('wait'), clearTimeout(timer.current), (timer.current = window.setTimeout(() => setScore('yes'), 900)))
  const ring = (p: Part) => ({ outline: tab === 'Elements' && part === p ? '2px solid var(--c)' : 'none', outlineOffset: 2, cursor: picking ? 'crosshair' : undefined })
  const span = slow ? 12000 : 3000
  const line = (p: Part, code: React.ReactNode) => <div key={p} role="button" tabIndex={0} onClick={() => setPart(p)} onKeyDown={(e) => e.key === 'Enter' && setPart(p)} style={{ paddingLeft: 14, borderRadius: 5, cursor: 'pointer', whiteSpace: 'nowrap', background: part === p ? 'var(--s3)' : undefined }}>{code}</div>
  const check = (w: string, on: boolean, set: (v: boolean) => void, t: string) => <label data-w={w} data-at="b" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} style={{ accentColor: 'var(--c)' }} />{t}</label>
  return (
    <Win url="fern.shop" style={{ width: 'min(100%, 600px)' }}>
      <div style={{ height: 124, background: 'var(--s2)' }}>
        <div ref={page} style={{ position: 'relative', height: 124, width: narrow ? 236 : '100%', margin: '0 auto', padding: 14, display: 'flex', gap: narrow ? 10 : 16, alignItems: 'center', background: 'var(--s1)', overflow: 'hidden' }}>
          <Pic k={1} data-part="img" onClick={press('img')} style={{ flex: 'none', width: narrow ? 62 : 104, height: 92, ...ring('img') }} />
          <Col g={5} f={1} a="flex-start">
            <b data-part="h2" onClick={press('h2')} style={{ fontSize: narrow ? 16 : 20, lineHeight: 1.15, ...ring('h2') }}>{title || ' '}</b>
            <span data-part="p" onClick={press('p')} style={{ fontSize: 15, ...ring('p') }}>£4.50</span>
            <Row g={7}>
              <Btn v="main" data-part="button" onClick={press('button', buy)} style={{ minHeight: 32, padding: '0 13px', ...ring('button') }}>Buy</Btn>
              <Btn onClick={() => (say('TypeError: wrap is not a function, cart.js line 9', true), setTab('Console'))} style={{ minHeight: 32, padding: '0 11px' }}>Gift</Btn>
            </Row>
          </Col>
          <Tx b s={13.5} style={{ position: 'absolute', right: 14, top: 12 }}>Cart {cart}</Tx>
          {paused && <Row j="center" g={10} style={{ position: 'absolute', inset: 0, background: 'color-mix(in oklab, var(--s1) 72%, transparent)' }}><Btn v="main" onClick={() => (setPaused(false), add())}>Paused. Carry on</Btn></Row>}
        </div>
      </div>
      <Row wrap g={2} p="4px 6px" style={{ background: 'var(--s2)', borderTop: '1px solid var(--line2)' }}>
        <Btn v="icon" data-w="inspect" data-at="bl" aria-label="Inspect element" aria-pressed={picking} onClick={() => setPicking(!picking)} style={{ width: 30, height: 30, background: picking ? 'var(--c)' : 'none', color: picking ? 'var(--ci)' : undefined }}><MousePointerClick size={16} /></Btn>
        <Btn v="icon" data-w="devicebar" data-at="tr" aria-label="Device toolbar" aria-pressed={narrow} onClick={() => setNarrow(!narrow)} style={{ width: 30, height: 30, background: narrow ? 'var(--c)' : 'none', color: narrow ? 'var(--ci)' : undefined }}><Smartphone size={16} /></Btn>
        {TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)} style={{ height: 30, padding: '0 8px', borderRadius: 7, fontSize: 13.5, fontWeight: 600, background: t === tab ? 'var(--s1)' : 'none', color: t === tab ? 'var(--ink)' : 'var(--ink2)' }}>{t}</button>)}
      </Row>
      <div style={{ height: 222, padding: '10px 12px', overflow: 'hidden', borderTop: '1px solid var(--line)', fontSize: 13 }}>
        {tab === 'Elements' && <Row g={12} a="stretch" style={{ height: '100%' }}>
          <Col data-w="elementsp" data-at="tr" f="1.5 1 0" g={0} style={{ ...mono, overflow: 'hidden' }}>
            <span>{'<main>'}</span>
            {line('img', '<img src="soup.jpg">')}
            {line('h2', <>{'<h2>'}<input aria-label="Title text" value={title} maxLength={16} onChange={(e) => setTitle(e.target.value)} style={{ width: `${Math.max(3, title.length + 1)}ch`, maxWidth: '55%', padding: 0, border: 0, background: 'var(--s1)', borderRadius: 3, color: 'var(--ct)', font: 'inherit' }} />{'</h2>'}</>)}
            {line('p', '<p>£4.50</p>')}
            {line('button', '<button>Buy</button>')}
            <span>{'</main>'}</span>
            <Tx s={13} m style={{ marginTop: 'auto', fontFamily: 'var(--sans)', letterSpacing: 0 }}>Type a new title in the code.</Tx>
          </Col>
          <Col data-w="computed" data-at="tr" f="1 1 0" g={0} style={{ paddingLeft: 12, borderLeft: '1px solid var(--line)' }}>
            <Tx b s={13} style={{ height: 24 }}>Computed</Tx>
            {facts.map(([k, v]) => <Col key={k} g={0}><Row j="space-between" g={6} wrap style={{ ...mono, lineHeight: '20px' }}><span style={{ color: 'var(--ink3)' }}>{k}</span><b>{v}</b></Row></Col>)}
          </Col>
        </Row>}
        {tab === 'Console' && <Col data-w="consolep" data-at="tr" g={0} style={{ height: '100%', ...mono }}>
          {logs.map(([t, bad], i) => <div key={i} style={{ padding: '2px 6px', borderBottom: '1px solid var(--line)', color: bad ? 'var(--bad)' : undefined, background: bad ? 'color-mix(in oklab, var(--bad) 9%, transparent)' : undefined, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</div>)}
        </Col>}
        {tab === 'Sources' && <Row g={12} a="stretch" style={{ height: '100%' }}>
          <Col data-w="sources" data-at="tr" f="1.6 1 0" g={0} style={mono}>
            <Tx b s={13} style={{ height: 24 }}>cart.js</Tx>
            {CODE.map((c, i) => {
              const n = i + 1
              return <Row key={n} g={9} style={{ borderRadius: 5, whiteSpace: 'pre', background: paused && stop === n ? 'color-mix(in oklab, var(--c) 24%, var(--s1))' : undefined }}><button type="button" aria-label={`Breakpoint on line ${n}`} disabled={n === 1 || n === 5 || paused} data-w={stop === n ? 'linebp' : undefined} data-at="l" onClick={() => ((pressed.current = performance.now()), setStop(stop === n ? 0 : n))} style={{ width: 26, height: 22, borderRadius: 5, ...mono, background: stop === n ? 'var(--c)' : 'var(--s2)', color: stop === n ? 'var(--ci)' : 'var(--ink3)' }}>{n}</button>{c}</Row>
            })}
            <Tx s={13} m style={{ marginTop: 'auto', fontFamily: 'var(--sans)', letterSpacing: 0 }}>{stop ? 'Now press Buy on the page.' : 'Press line 2, 3 or 4 to stop there.'}</Tx>
          </Col>
          <Col f="1 1 0" g={0} style={{ paddingLeft: 12, borderLeft: '1px solid var(--line)', ...mono }}>
            <Tx b s={13} style={{ height: 24 }}>Values</Tx>
            {paused ? [['soup', title], ['old', stop > 2 ? cart : 'not set yet'], ['cart.length', stop > 3 ? cart + 1 : cart]].map(([k, v]) => <Row key={k} g={6} wrap><span style={{ color: 'var(--ink3)' }}>{k}</span><b>{v}</b></Row>) : <Tx s={13} m style={{ fontFamily: 'var(--sans)' }}>Shown while paused</Tx>}
          </Col>
        </Row>}
        {tab === 'Network' && <Col g={5} style={{ height: '100%' }}>
          <Row g="4px 11px" wrap>
            <Btn v="icon" aria-label="Reload the page" onClick={reload} style={{ width: 28, height: 28 }}><RotateCw size={15} /></Btn>
            {check('preserve', keep, setKeep, 'Preserve log')}
            {check('nocache', skip, setSkip, 'Disable cache')}
            <select aria-label="Throttling" data-w="throttling" data-at="r" value={slow ? 's' : 'n'} onChange={(e) => (setSlow(e.target.value === 's'), setReqs(load(0, e.target.value === 's', false)))} style={{ height: 28, borderRadius: 7, border: 0, background: 'var(--s2)', fontSize: 13 }}><option value="n">No throttling</option><option value="s">Slow 4G</option></select>
          </Row>
          <div data-w="networkp" data-at="bl" style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'thin', ...mono }}>
            {reqs.map((r, i) => <Row key={r.id} g={8} style={{ height: 27, borderTop: '1px solid var(--line)', color: r.ms > 1000 ? 'var(--bad)' : undefined }}>
              <span style={{ width: 74 }}>{r.name}</span><span style={{ width: 54, textAlign: 'right' }}>{r.size}</span><b style={{ width: 62, textAlign: 'right' }}>{r.ms > 999 ? (r.ms / 1000).toFixed(1) + ' s' : r.ms + ' ms'}</b>
              <span data-w={i === 4 ? 'waterfallx' : undefined} data-at="r" style={{ position: 'relative', flex: 1, height: 10 }}><i style={{ position: 'absolute', left: `${(r.from / span) * 100}%`, width: `max(3px, ${(r.ms / span) * 100}%)`, maxWidth: '100%', height: 10, borderRadius: 3, background: r.ms > 1000 ? 'var(--bad)' : 'var(--ink3)' }} /></span>
            </Row>)}
          </div>
        </Col>}
        {tab === 'Application' && <Col g={0}>
          <Tx b s={13} style={{ height: 26 }}>Local storage, fern.shop</Tx>
          <div data-w="applicationp" data-at="r" style={mono}>
            {[['cart', String(cart)], ['language', 'en'], ['last-visit', '2026-12-24']].map(([k, v]) => <Row key={k} g={10} style={{ height: 34, borderTop: '1px solid var(--line)' }}><span style={{ width: 96, color: 'var(--ink3)' }}>{k}</span><b style={{ flex: 1 }}>{v}</b>{k === 'cart' && <Btn v="icon" aria-label="Delete cart" onClick={() => setCart(0)} style={{ width: 28, height: 28 }}><X size={15} /></Btn>}</Row>)}
          </div>
          <Tx s={13} m style={{ paddingTop: 10 }}>Buy something, then delete cart here and look at the page.</Tx>
        </Col>}
        {tab === 'Lighthouse' && <Col g={12}>
          <Row g={12}><Btn v="main" onClick={test} style={{ minHeight: 34, width: 140 }}>{score === 'wait' ? <LoaderCircle size={16} className="spin" /> : 'Check the page'}</Btn><Tx s={13} style={{ color: 'var(--ink2)' }}>{score === 'yes' ? 'Fix first: soup.jpg is 4.8 MB.' : 'Out of 100. Higher is better.'}</Tx></Row>
          <div data-w="lighthouse" data-at="tr" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
            {SCORES.map(([n, v]) => {
              const c = score !== 'yes' ? 'var(--line2)' : v < 50 ? 'var(--bad)' : v < 90 ? '#c77700' : 'var(--ok)'
              return <Col key={n} a="center" g={6} style={{ textAlign: 'center', lineHeight: 1.2 }}><span style={{ display: 'grid', placeItems: 'center', width: 62, height: 62, borderRadius: '50%', border: `5px solid ${c}`, fontSize: 19, fontWeight: 700 }}>{score === 'yes' ? v : ''}</span>{n}</Col>
            })}
          </div>
        </Col>}
      </div>
    </Win>
  )
}
