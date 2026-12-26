import { useEffect, useRef, useState } from 'react'
import { ChefHat, FastForward, Flame, Laptop, MapPin, RefreshCw, Trash2 } from 'lucide-react'
import { Btn, Col, Dial, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Copy = { k: string; at: number }
type Line = { id: number; k: string; ms: number; how: 'miss' | 'browser' | 'edge' | 'old copy' }
const PAGES = ['/menu', '/photo', '/prices']
const START = { clock: 0, browser: [{ k: '/menu', at: 0 }] as Copy[], edge: [{ k: '/menu', at: 0 }] as Copy[], log: [{ id: 1, k: '/menu', ms: 1, how: 'browser' }, { id: 0, k: '/menu', ms: 1645, how: 'miss' }] as Line[], dropped: '' }
const box = { height: 144, padding: 11, borderRadius: 13, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }
const small = { minHeight: 32, padding: '0 10px', fontSize: 13.5, gap: 5 }

export default function Caching({ sel }: SceneProps) {
  const [s, put] = useState(START)
  const now = useRef(s)
  const [ttl, setTtl] = useState(60)
  const [swr, setSwr] = useState(false)
  const [pos, setPos] = useState<[place: 0 | 1 | 2, ms: number, on: boolean]>([0, 0, false])
  const [wait, setWait] = useState(false)
  const alive = useRef(true)
  const turn = useRef(0)
  useEffect(() => ((alive.current = true), () => void (alive.current = false)), [])
  const set = (p: Partial<typeof START>) => ((now.current = { ...now.current, ...p }), alive.current && put(now.current))
  const fresh = (c?: Copy) => !!c && now.current.clock - c.at < ttl
  const nap = (ms: number) => new Promise<void>((f, no) => setTimeout(() => (alive.current ? f() : no()), ms))
  const keep = (list: Copy[], c: Copy, room: number) => [...list.filter((x) => x.k !== c.k), c].slice(-room)
  const saveBrowser = (c: Copy) => {
    const old = now.current.browser
    const next = keep(old, c, 2)
    set({ browser: next, dropped: old.find((x) => !next.some((y) => y.k === x.k))?.k ?? '' })
  }
  /** Walks to the edge and, when needed, on to the origin. Every wait here is real. */
  const fetchUp = async (k: string) => {
    const me = ++turn.current
    const move = (p: 0 | 1 | 2, ms: number, on = true) => me === turn.current && setPos([p, ms, on])
    move(1, 120)
    await nap(120)
    let copy = now.current.edge.find((c) => c.k === k)
    const how: Line['how'] = fresh(copy) ? 'edge' : 'miss'
    if (!copy || how === 'miss') {
      move(2, 400)
      await nap(1100)
      copy = { k, at: now.current.clock }
      set({ edge: keep(now.current.edge, copy, 3) })
      move(1, 300)
      await nap(300)
    }
    move(0, 120)
    await nap(120)
    saveBrowser(copy)
    move(0, 0, false)
    return how
  }
  const ask = async (k: string, hard = false) => {
    const t0 = performance.now()
    const write = (how: Line['how']) => set({ log: [{ id: (now.current.log[0]?.id ?? 0) + 1, k, how, ms: Math.max(1, Math.round(performance.now() - t0)) }, ...now.current.log].slice(0, 4) })
    const mine = hard ? undefined : now.current.browser.find((c) => c.k === k)
    if (mine && (fresh(mine) || swr)) {
      const old = !fresh(mine)
      if (!old) set({ browser: keep(now.current.browser, mine, 2), dropped: '' })
      write(old ? 'old copy' : 'browser')
      if (old) await fetchUp(k).catch(() => {})
      return
    }
    setWait(true)
    await fetchUp(k).then(write, () => {})
    if (alive.current) setWait(false)
  }
  useWhen(sel, {
    hit: () => !s.log.some((l) => l.how !== 'miss') && set(START),
    miss: () => !s.log.some((l) => l.how === 'miss') && set(START),
    stale: () => fresh(s.browser[0]) && set({ clock: s.browser[0].at + ttl }),
    cold: () => set({ edge: [] }),
  })
  const slot = (c: Copy | undefined, i: number, mark?: boolean) => {
    const left = c ? ttl - (s.clock - c.at) : 0
    return (
      <Row key={i} g={4} j="space-between" style={{ height: 26, padding: '0 8px', borderRadius: 7, background: c ? 'color-mix(in oklab, var(--c) 13%, var(--s1))' : 'var(--s2)', fontSize: 13 }}>
        <span data-w={mark && c ? 'ckey' : undefined} data-at="l" style={{ fontFamily: 'var(--mono)', letterSpacing: '-.03em', color: c ? 'var(--ink)' : 'var(--ink3)' }}>{c?.k ?? 'empty'}</span>
        {c && <span data-w={mark && left <= 0 ? 'stale' : undefined} data-at="r" style={{ color: left > 0 ? 'var(--ink2)' : 'var(--bad)', fontWeight: 600, whiteSpace: 'nowrap' }}>{left > 0 ? `${left} s` : 'stale'}</span>}
      </Row>
    )
  }
  const first = { hit: s.log.findIndex((l) => l.how !== 'miss'), miss: s.log.findIndex((l) => l.how === 'miss') }
  return (
    <Col g={11} style={{ width: 'min(100%, 600px)' }}>
      <Row g={8} wrap>
        {PAGES.map((k, i) => <Btn key={k} v={i ? 'quiet' : 'main'} disabled={wait} onClick={() => ask(k)} style={{ padding: '0 13px', flex: '1 1 auto' }}>Get {k}</Btn>)}
        <Btn data-w="hardref" data-at="t" disabled={wait} onClick={() => ask('/menu', true)} style={{ padding: '0 13px', flex: '1 1 auto' }}><RefreshCw size={15} /> Hard refresh</Btn>
      </Row>
      <div style={{ position: 'relative', height: 14 }}>
        <div style={{ position: 'absolute', left: '16.6%', right: '16.6%', top: 6 }}>
          <div style={{ height: 2, background: 'var(--line2)' }} />
          <div style={{ position: 'absolute', left: 0, top: -6, width: '100%', opacity: pos[2] ? 1 : 0, transform: `translateX(${pos[0] * 50}%)`, transition: calm() ? 'none' : `transform ${pos[1]}ms ease-in-out, opacity 150ms` }}>
            <i style={{ display: 'block', width: 14, height: 14, marginLeft: -7, borderRadius: 4, background: 'var(--c)' }} />
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
        <Col g={6} data-w="browserc" data-at="tl" style={box}>
          <Row g={6}><Laptop size={16} color="var(--ct)" /><Tx b s={14}>Browser</Tx></Row>
          {[0, 1].map((i) => slot(s.browser[i], i, i === 0))}
          <Tx s={13} data-w="evict" data-at="b" style={{ marginTop: 'auto', whiteSpace: 'nowrap', color: s.dropped ? 'var(--bad)' : 'var(--ink3)' }}>{s.dropped ? `Out: ${s.dropped}` : 'Room for 2'}</Tx>
        </Col>
        <Col g={6} data-w="edgec" data-at="tl" style={box}>
          <Row g={6}><MapPin size={16} color="var(--ct)" /><Tx b s={14}>Edge</Tx><Tx s={13} m className="hide-s">in your city</Tx></Row>
          {s.edge.length ? [0, 1, 2].map((i) => slot(s.edge[i], i)) : <Col data-w="cold" data-at="r" a="center" j="center" style={{ height: 90, borderRadius: 7, background: 'var(--s2)', fontSize: 13, color: 'var(--ink3)' }}>Nothing yet</Col>}
        </Col>
        <Col g={6} data-w="originc" data-at="tr" style={box}>
          <Row g={6}><ChefHat size={16} color="var(--ct)" /><Tx b s={14}>Origin</Tx><Tx s={13} m className="hide-s">far away</Tx></Row>
          <Tx s={13} style={{ color: 'var(--ink2)' }}>Makes each page from scratch. Takes over a second.</Tx>
        </Col>
      </div>
      <Row g="6px 10px" wrap>
        <Dial t="Fresh for" w="cttl" at="tl" v={ttl} set={setTtl} min={10} max={120} step={10} unit=" s" />
        <Btn aria-label="Skip 30 seconds ahead" onClick={() => set({ clock: s.clock + 30 })} style={small}><FastForward size={14} /> 30 s later</Btn>
        <Btn data-w="purge" data-at="t" onClick={() => set({ edge: [] })} style={small}><Trash2 size={14} /> Purge edge</Btn>
        <Btn data-w="warm" data-at="t" onClick={() => set({ edge: PAGES.map((k) => ({ k, at: s.clock })) })} style={small}><Flame size={14} /> Warm edge</Btn>
        <Tick on={swr} set={setSwr} data-w="swr" data-at="r">Show the old copy while fetching a new one</Tick>
      </Row>
      <Col g={2} style={{ height: 124 }}>
        <Row j="space-between" style={{ height: 22 }}><Tx b s={13.5}>Last asked</Tx><Tx s={13.5} data-w="hitrate" data-at="l" style={{ color: 'var(--ink2)' }}>{s.log.filter((l) => l.how !== 'miss').length} of {s.log.length} from a copy</Tx></Row>
        {s.log.map((l, i) => (
          <Row key={l.id} g={10} style={{ height: 23, fontSize: 13 }}>
            <span style={{ width: 56, fontFamily: 'var(--mono)' }}>{l.k}</span>
            <span style={{ flex: 1, height: 10, borderRadius: 4, background: 'var(--s2)', overflow: 'hidden' }}><i style={{ display: 'block', height: 10, transformOrigin: '0 0', transform: `scaleX(${Math.max(0.012, Math.min(1, l.ms / 1700))})`, background: l.how === 'miss' ? 'var(--bad)' : 'var(--c)' }} /></span>
            <span style={{ width: 62, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{l.ms.toLocaleString('en')} ms</span>
            <span style={{ width: 76, color: l.how === 'miss' ? 'var(--bad)' : 'var(--ct)' }}><span data-w={i === first.hit ? 'hit' : i === first.miss ? 'miss' : undefined} data-at="r">{l.how === 'miss' ? 'miss' : l.how === 'old copy' ? 'old copy' : `hit, ${l.how}`}</span></span>
          </Row>
        ))}
      </Col>
    </Col>
  )
}
