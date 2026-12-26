import { useEffect, useRef, useState } from 'react'
import { Flag, MousePointerClick, RotateCw } from 'lucide-react'
import { Btn, Col, L, Row, Tick, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Way = 'csr' | 'ssr' | 'ssg' | 'isr' | 'streamhtml' | 'islands'
type Bar = { lane: 0 | 1 | 2; from: number; to: number; t: string; w?: string; light?: boolean }
const WAYS: [Way, string, string][] = [
  ['csr', 'Browser', 'The server sends an empty page. The browser fetches everything and builds it.'],
  ['ssr', 'Server', 'The server builds the page for each visit. The browser only wakes up the buttons.'],
  ['ssg', 'Ahead of time', 'The page was built yesterday. The server just hands over a ready file.'],
  ['isr', 'Ahead, redone', 'You get the ready page at once. It was old, so the server makes a new one for the next visitor.'],
  ['streamhtml', 'In pieces', 'The quick half is sent right away. The slow half follows when it is ready.'],
  ['islands', 'Mostly still', 'A ready page where only the Order button loads code.'],
]
const LANES = ['Before the visit', 'Server', 'Browser']
const END = 1800

/** Every time is added up from the same few costs, so the ways can be compared fairly. */
function plan(way: Way, near: boolean) {
  const trip = near ? 20 : 120
  const [build, code, wake] = [450, 450, 300]
  const bars: Bar[] = []
  const add = (lane: Bar['lane'], from: number, len: number, t: string, w?: string, light?: boolean) => (bars.push({ lane, from, to: from + len, t, w, light }), from + len)
  if (way === 'csr') {
    const got = add(2, trip * 2 + 10, code, 'Get code', undefined, true)
    const data = got + trip * 2 + 200
    add(1, got + trip, 200, 'Data', undefined, true)
    const end = add(2, data, 300, 'Build', 'rendering')
    return { bars, first: end, full: end, live: end }
  }
  const ahead = way === 'ssg' || way === 'isr' || way === 'islands'
  let sent = trip + 10
  let rest = 0
  if (ahead) add(0, 0, build, 'Build', 'rendering')
  if (way === 'ssr') sent = add(1, trip, build, 'Build', 'rendering')
  if (way === 'streamhtml') (sent = add(1, trip, 90, '1'), (rest = add(1, sent + 10, build - 90, 'Build the rest', 'rendering')))
  if (way === 'isr') add(1, sent + 60, build, 'Build again', undefined, true)
  const first = sent + trip
  const small = way === 'islands'
  const got = add(2, first, small ? 90 : code, small ? '' : 'Get code', undefined, true)
  const live = add(2, got, small ? 60 : wake, small ? '' : 'Wake', 'hydration')
  return { bars, first, full: rest ? rest + trip : first, live }
}

export default function Render({ sel }: SceneProps) {
  const [way, setWay] = useState<Way>('ssr')
  const [near, setNear] = useState(false)
  const [clocks, setClocks] = useState(false)
  const [t, setT] = useState(END)
  const [tab, setTab] = useState<'Menu' | 'Hours'>('Menu')
  const [loads, setLoads] = useState(1)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const p = plan(way, near)
  const play = () => {
    cancelAnimationFrame(raf.current)
    if (calm()) return setT(END)
    const from = performance.now()
    const loop = (n: number) => (setT(Math.min(END, n - from)), n - from < END && (raf.current = requestAnimationFrame(loop)))
    setT(0)
    raf.current = requestAnimationFrame(loop)
  }
  const pick = (w: Way) => (setWay(w), setTab('Menu'), setLoads(1), play())
  const rest = () => (cancelAnimationFrame(raf.current), setT(END))
  useWhen(sel, { hydration: () => way === 'csr' && (setWay('ssr'), rest()), mismatch: () => clocks || (setClocks(true), way === 'csr' && setWay('ssr'), rest()) })
  const live = t >= p.live
  const hour = clocks && !live ? 'Good morning' : clocks ? 'Good evening' : 'Hello'
  const x = (ms: number) => `${(ms / END) * 100}%`
  const flag = (w: string, at: number, label: string, I: typeof Flag) => (
    <Row data-w={w} data-at="b" g={5} style={{ opacity: t >= at ? 1 : 0.35, transition: 'opacity 200ms' }}>
      <I size={15} color="var(--ct)" aria-hidden />
      <Tx s={13.5}>
        {label} <b style={{ fontVariantNumeric: 'tabular-nums' }}>{(at / 1000).toFixed(2)} s</b>
      </Tx>
    </Row>
  )
  return (
    <Col g={14} style={{ width: 'min(100%, 590px)' }}>
      <div className="pick" role="group" aria-label="Where the page is built" style={{ alignSelf: 'flex-start' }}>
        {WAYS.map(([id, label]) => (
          <button key={id} type="button" data-w={id} data-at="t" aria-pressed={way === id} onClick={() => pick(id)} style={{ padding: '0 9px', fontSize: 14 }}>
            {label}
          </button>
        ))}
      </div>
      <Tx s={14.5} role="status" style={{ minHeight: 40 }}>{WAYS.find((w) => w[0] === way)![2]}</Tx>
      <Row wrap g={18} a="stretch">
        <Col f="1 1 320px" g={12}>
          <div style={{ position: 'relative' }}>
            {LANES.map((name, i) => (
              <div key={name} style={{ height: 56, borderBottom: i < 2 ? '1px solid var(--line)' : 0 }}>
                <Tx s={13} m>{name}</Tx>
                <div style={{ position: 'relative', height: 30 }}>
                  {!p.bars.some((k) => k.lane === i) && <Tx s={14} m>Nothing to do</Tx>}
                  {p.bars.filter((k) => k.lane === i).map((k) => {
                    const done = k.lane === 0 ? 1 : Math.max(0, Math.min(1, (t - k.from) / (k.to - k.from)))
                    return (
                      <div key={k.from + k.t} data-w={k.w} data-at={k.w === 'hydration' ? 'r' : 'l'} style={{ position: 'absolute', left: x(k.from), width: x(k.to - k.from), height: 28, borderRadius: 6, overflow: 'hidden', background: 'var(--s3)', fontSize: 13, fontWeight: 600, lineHeight: '28px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <i style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `scaleX(${done})`, background: k.light ? 'color-mix(in oklab, var(--c) 30%, var(--s1))' : 'var(--c)' }} />
                        <span style={{ position: 'relative', color: !k.light && done > 0.5 ? 'var(--ci)' : 'var(--ink)' }}>{k.t}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            <div aria-hidden style={{ position: 'absolute', inset: '56px 0 0', overflow: 'hidden', pointerEvents: 'none' }}>
              <i style={{ position: 'absolute', inset: 0, transform: `translateX(${(t / END) * 100}%)`, borderLeft: '2px solid var(--ink)', opacity: t < END ? 1 : 0 }} />
            </div>
          </div>
          <Row g={18} wrap>
            {flag('firstpaint', p.first, 'See it', Flag)}
            {flag('tti', p.live, 'Use it', MousePointerClick)}
          </Row>
        </Col>
        <Col f="1 1 200px" g={8}>
          <Win url="soup.shop">
            <Col p={12} g={8} style={{ height: 166, opacity: t >= p.first ? 1 : 0, transition: 'opacity 150ms' }}>
              <Row data-w="spa" data-at="r" g={14} style={{ alignSelf: 'flex-start' }}>
                {(['Menu', 'Hours'] as const).map((k) => (
                  <button key={k} type="button" onClick={() => live && k !== tab && (setTab(k), way === 'islands' && setLoads(loads + 1))} style={{ fontSize: 14, fontWeight: 600, color: k === tab ? 'var(--ink)' : 'var(--ink3)' }}>
                    {k}
                  </button>
                ))}
              </Row>
              <span data-w={clocks ? 'mismatch' : undefined} data-at="r" style={{ alignSelf: 'flex-start', font: '700 19px/1.3 var(--display)', borderRadius: 4, boxShadow: clocks && live ? '0 0 0 2.5px var(--bad)' : 'none' }}>{hour}</span>
              <Col g={7} style={{ flex: 1, opacity: t >= p.full ? 1 : 0, transition: 'opacity 150ms' }}>
                {tab === 'Menu' ? <><Tx s={13.5}>Tomato $7</Tx><L w="80%" /><L w="58%" /></> : <><Tx s={13.5}>Open 11 to 8</Tx><L w="46%" /><L w="70%" /></>}
              </Col>
              <Btn v="main" disabled={!live} style={{ minHeight: 34, fontSize: 14 }} onClick={() => setTab('Menu')}>Order</Btn>
            </Col>
          </Win>
          <Tx s={13} m style={{ minHeight: 18 }}>{live ? `Whole page loaded ${loads} time${loads > 1 ? 's' : ''}` : t >= p.first ? 'Buttons are not awake yet' : 'Blank screen'}</Tx>
        </Col>
      </Row>
      <Row wrap g={16}>
        <Btn v="main" onClick={play}>
          <RotateCw size={15} /> Load
        </Btn>
        <Tick on={near} set={(v) => (setNear(v), play())} data-w="edge" data-at="t">Server near the visitor</Tick>
        <Tick on={clocks} set={(v) => (setClocks(v), play())}>Two different clocks</Tick>
      </Row>
    </Col>
  )
}
