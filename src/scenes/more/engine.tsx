import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from 'react'
import { Box, FileCode2, Hammer, LoaderCircle, Play, Square, X } from 'lucide-react'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Kind = 'Lighthouse' | 'Lamp' | 'Boat' | 'Crate' | 'Buoy'
type Code = 'Bob' | 'Spin'
type Obj = { id: number; name: string; kind: Kind; x: number; y: number; turn: number; size: number; tag: string; layer: string; up?: number; code?: Code; speed: number }
const base = { turn: 0, size: 1, tag: 'None', layer: 'Middle', speed: 2 }
const START: Obj[] = [
  { ...base, id: 1, name: 'Lighthouse', kind: 'Lighthouse', x: 2.3, y: 2, layer: 'Back' },
  { ...base, id: 2, name: 'Lamp', kind: 'Lamp', x: 0, y: 3.7, up: 1, code: 'Spin' },
  { ...base, id: 3, name: 'Boat', kind: 'Boat', x: 5.6, y: 2.1, tag: 'Player', code: 'Bob' },
  { ...base, id: 4, name: 'Crate', kind: 'Crate', x: 8.3, y: 1.9, tag: 'Cargo' },
]
const LAYERS = ['Back', 'Middle', 'Front']
const PAINT = ['#c98a4b', '#4f9d69', '#d2554b']
const U = 30
/** Each drawing stands on 0,0. */
const ART: Record<Kind, (paint: string) => ReactNode> = {
  Lighthouse: () => (
    <>
      <path d="M-46 22C-44-2-26-10-14-8H16C30-10 42 0 48 22Z" fill="#6b7078" />
      <path d="M-15-8L-10-96H10L15-8Z" fill="#f4efe6" />
      <path d="M-13.4-36L-12-60H12L13.4-36ZM-10.8-80L-10-96H10L10.8-80Z" fill="#d2554b" />
      <path d="M-4-8v-15h8v15Z" fill="#3b4250" />
    </>
  ),
  Lamp: () => (
    <>
      <path d="M0 0L104-19V19Z" fill="#ffe08a" opacity=".62" />
      <rect x="-8" y="-9" width="16" height="17" rx="2" fill="#ffd34d" />
      <path d="M-12-9L0-20L12-9Z" fill="#3b4250" />
    </>
  ),
  Boat: () => (
    <>
      <path d="M-2-14V-78L34-22Z" fill="#fbfaf6" />
      <path d="M-6-16V-68L-32-22Z" fill="#e8dfd0" />
      <path d="M-4 0V-80" stroke="#5b4030" strokeWidth="4" />
      <path d="M-42-14H44C40 4 30 12 20 12H-22C-32 10-40 0-42-14Z" fill="#a24434" />
    </>
  ),
  Crate: (c) => (
    <>
      <rect x="-15" y="-22" width="30" height="30" rx="3" fill={c} />
      <path d="M-15-22L15 8M15-22L-15 8" stroke="#000" strokeOpacity=".28" strokeWidth="4" />
      <rect x="-13" y="-20" width="26" height="26" rx="2" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="4" />
    </>
  ),
  Buoy: () => (
    <>
      <path d="M-15 6C-15-4 15-4 15 6C15 14-15 14-15 6Z" fill="#c93d34" />
      <path d="M-9-1L-3-30H3L9-1Z" fill="#e9a23b" />
      <circle cy="-33" r="5" fill="#fff" />
    </>
  ),
}
const CSS = `.eng{display:grid;grid-template:"h v i" 266px "a a a" auto/116px minmax(0,1fr) 184px}
.eng>*{min-width:0}.eng .h{grid-area:h;border-right:1px solid var(--line)}.eng .v{grid-area:v}.eng .i{grid-area:i;border-left:1px solid var(--line)}.eng .a{grid-area:a;border-top:1px solid var(--line)}
.eng .rowb{display:flex;align-items:center;gap:6px;width:100%;min-height:29px;padding:0 9px;font-size:13.5px;text-align:left;border-radius:6px}
.eng .rowb:hover{background:var(--s2)}.eng .rowb[aria-pressed=true]{background:color-mix(in oklab,var(--c) 17%,var(--s1));font-weight:650}
.eng .num{display:grid;grid-template-columns:34px 1fr 34px;align-items:center;gap:6px;font-size:13px;color:var(--ink2);height:25px}
.eng .num b{text-align:right;color:var(--ink);font-variant-numeric:tabular-nums}
.eng select{width:100%;height:26px;border:0;border-radius:6px;background:var(--s2);font-size:13px;padding:0 4px}
@container stage (max-width:520px){.eng{grid-template:"v v" 224px "h i" 266px "a a" auto/108px minmax(0,1fr)}.eng .i{border-top:1px solid var(--line)}.eng .h{border-top:1px solid var(--line)}}`

export default function Engine({ sel }: SceneProps) {
  const [objs, setObjs] = useState(START)
  const [on, setOn] = useState(3)
  const [paint, setPaint] = useState(0)
  const [t, setT] = useState(0)
  const [before, setBefore] = useState<Obj[] | null>(null)
  const [built, setBuilt] = useState<'no' | 'busy' | 'yes'>('no')
  const view = useRef<SVGSVGElement>(null)
  const grab = useRef<{ ax: string; cx: number; cy: number; x: number; y: number } | null>(null)
  const o = objs.find((q) => q.id === on) ?? objs[0]
  const playing = !!before
  const attach = (code?: Code) => setObjs((l) => l.map((q) => (q.id === on ? { ...q, code } : q)))
  useWhen(sel, { componentg: () => o.code || attach('Bob'), gameobject: () => setOn(3) })
  useEffect(() => {
    if (!playing) return setT(0)
    let raf = 0
    const from = performance.now()
    const go = (now: number) => (setT((now - from) / 1000), (raf = requestAnimationFrame(go)))
    raf = requestAnimationFrame(go)
    return () => cancelAnimationFrame(raf)
  }, [playing])
  useEffect(() => {
    if (built !== 'busy') return
    const id = setTimeout(() => setBuilt('yes'), 1100)
    return () => clearTimeout(id)
  }, [built])
  const change = (p: Partial<Obj>) => (setObjs((l) => l.map((q) => (q.id === on ? { ...q, ...p } : q))), setBuilt('no'))
  const play = () => (before ? (setObjs(before), setBefore(null)) : setBefore(objs))
  const add = (kind: 'Crate' | 'Buoy') => {
    const n = objs.filter((q) => q.kind === kind).length
    const id = Math.max(...objs.map((q) => q.id)) + 1
    if (objs.length > 11) return
    setObjs([...objs, { ...base, id, name: n ? `${kind} (${n})` : kind, kind, x: 3.6 + ((n * 1.7) % 5.4), y: 1 + (n % 3) * 0.45, tag: kind === 'Crate' ? 'Cargo' : 'None', layer: 'Front' }])
    setOn(id)
  }
  const pose = (q: Obj) => {
    const p = t * q.speed
    const bob = q.code === 'Bob' ? Math.sin(p) : 0
    return { x: q.x * U, y: -(q.y + bob * 0.28) * U, turn: q.turn + (q.code === 'Spin' ? (p * 45) % 360 : Math.sin(p * 0.8) * (q.code ? 4 : 0)) }
  }
  const spot = (q: Obj): [number, number] => {
    const { x, y } = pose(q)
    const up = objs.find((w) => w.id === q.up)
    if (!up) return [x, 240 + y]
    const [X, Y] = spot(up)
    const a = (pose(up).turn * Math.PI) / 180
    return [X + (x * Math.cos(a) - y * Math.sin(a)) * up.size, Y + (x * Math.sin(a) + y * Math.cos(a)) * up.size]
  }
  const hold = (ax: string) => (e: PE) => ((grab.current = { ax, cx: e.clientX, cy: e.clientY, x: o.x, y: o.y }), (e.currentTarget as Element).setPointerCapture(e.pointerId))
  const drag = (e: PE) => {
    const g = grab.current
    const k = view.current?.getScreenCTM()?.a
    if (!g || !k) return
    const lim = (v: number, a: number, b: number) => Math.round(Math.max(a, Math.min(b, v)) * 10) / 10
    change({ ...(g.ax !== 'y' && { x: lim(g.x + (e.clientX - g.cx) / k / U, o.up ? -3 : 0, 10) }), ...(g.ax !== 'x' && { y: lim(g.y - (e.clientY - g.cy) / k / U, 0, 7.5) }) })
  }
  const handle = (ax: string) => ({ onPointerDown: hold(ax), onPointerMove: drag, onPointerUp: () => (grab.current = null), onPointerCancel: () => (grab.current = null), style: { cursor: 'grab', touchAction: 'none' } as CSSProperties })
  const draw = (q: Obj): ReactNode => {
    const p = pose(q)
    return (
      <g key={q.id} data-w={q.id === 3 ? 'gameobject' : undefined} data-at="tr" transform={`translate(${p.x} ${p.y}) rotate(${p.turn}) scale(${q.size})`} onPointerDown={(e) => (e.stopPropagation(), setOn(q.id))} style={{ cursor: 'pointer' }}>
        {ART[q.kind](PAINT[paint])}
        {objs.filter((c) => c.up === q.id).map(draw)}
      </g>
    )
  }
  const num = (t: string, k: 'x' | 'y' | 'turn' | 'size', min: number, max: number, step: number) => (
    <label className="num">
      {t}
      <input type="range" min={min} max={max} step={step} value={o[k]} aria-label={t} onChange={(e) => change({ [k]: +e.target.value })} style={{ height: 24, '--f': `${((o[k] - min) / (max - min)) * 100}%` } as CSSProperties} />
      <b>{+o[k].toFixed(1)}</b>
    </label>
  )
  const [gx, gy] = spot(o)
  const list = objs.filter((q) => !q.up).flatMap((q) => [q, ...objs.filter((c) => c.up === q.id)])
  return (
    <div className="win" style={{ width: 'min(100%, 620px)' }}>
      <style>{CSS}</style>
      <Row g={8} style={{ height: 46, padding: '0 10px', background: 'var(--s2)' }}>
        <Tx b s={14} className="hide-s">Little Harbor</Tx>
        <Row j="center" f={1} g={8}>
          <Btn data-w="playmode" data-at="l" v="main" onClick={play} style={{ minHeight: 32, width: 92, fontSize: 14 }}>
            {playing ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />} {playing ? 'Stop' : 'Play'}
          </Btn>
        </Row>
        <Btn data-w="build" data-at="b" disabled={built === 'busy' || playing} onClick={() => setBuilt('busy')} style={{ minHeight: 32, width: 92, fontSize: 14, background: 'var(--s1)' }}>
          {built === 'busy' ? <LoaderCircle size={15} className="spin" /> : <Hammer size={15} />} Build
        </Btn>
      </Row>
      <div className="eng">
        <Col className="h" data-w="hierarchy" data-at="tr" g={1} p={5} style={{ overflow: 'auto', scrollbarWidth: 'thin' }}>
          {list.map((q) => (
            <button key={q.id} type="button" className="rowb" aria-pressed={q.id === on} data-w={q.id === 2 ? 'childobject' : undefined} data-at="r" onClick={() => setOn(q.id)} style={{ paddingLeft: q.up ? 22 : undefined, flex: 'none' }}>
              {q.name}
            </button>
          ))}
        </Col>
        <div className="v" data-w="sceneview" data-at="tl" style={{ overflow: 'hidden', boxShadow: playing ? 'inset 0 0 0 3px var(--c)' : undefined, padding: playing ? 3 : 0 }}>
          <svg ref={view} viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: '100%', background: '#bfe0ee' }}>
            <circle cx="236" cy="42" r="15" fill="#fff6d8" />
            <path d="M-60 186H360V320H-60Z" fill="#3c86a3" />
            {!playing && <path d={Array.from({ length: 16 }, (_, i) => `M${i * U - 60} -60V320`).join('') + Array.from({ length: 13 }, (_, i) => `M-60 ${i * U - 60}H360`).join('')} stroke="#0b3a4d" strokeOpacity=".13" />}
            <g transform="translate(0 240)">{[...objs].filter((q) => !q.up).sort((a, b) => LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer)).map(draw)}</g>
            <path d="M-60 214Q-30 206 0 214T60 214T120 214T180 214T240 214T300 214T360 214V320H-60Z" fill="#2f7391" opacity=".8" pointerEvents="none" />
            <g data-w="gizmo" data-at="r" transform={`translate(${gx} ${gy})`} strokeWidth="4" strokeLinecap="round" fill="none">
              <g {...handle('x')}>
                <path d="M10 0H56" stroke="transparent" strokeWidth="24" />
                <path d="M0 0H52m-9-7l10 7l-10 7" stroke="#e5342b" />
              </g>
              <g {...handle('y')}>
                <path d="M0-10V-56" stroke="transparent" strokeWidth="24" />
                <path d="M0 0V-52m-7 9l7-10l7 10" stroke="#1f9d4d" />
              </g>
              <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fff" stroke="#14161a" strokeWidth="2" {...handle('both')} />
            </g>
          </svg>
        </div>
        <Col className="i" data-w="inspector" data-at="tl" g={6} p="9px 11px">
          <Tx b s={14.5}>{o.name}</Tx>
          <Row g={7}>
            <Col data-w="tag" data-at="bl" f={1} g={1} style={{ fontSize: 13, color: 'var(--ink2)' }}>
              Tag
              <select aria-label="Tag" value={o.tag} onChange={(e) => change({ tag: e.target.value })}>
                {['None', 'Player', 'Cargo'].map((v) => <option key={v}>{v}</option>)}
              </select>
            </Col>
            <Col data-w="layer" data-at="r" f={1} g={1} style={{ fontSize: 13, color: 'var(--ink2)' }}>
              Layer
              <select aria-label="Layer" value={o.layer} onChange={(e) => change({ layer: e.target.value })}>
                {LAYERS.map((v) => <option key={v}>{v}</option>)}
              </select>
            </Col>
          </Row>
          <Col data-w="transform" data-at="r" g={0} style={{ borderTop: '1px solid var(--line)', paddingTop: 4 }}>
            <Tx b s={13}>Transform</Tx>
            {num('X', 'x', o.up ? -3 : 0, 10, 0.1)}
            {num('Y', 'y', 0, 7.5, 0.1)}
            {num('Turn', 'turn', -180, 180, 5)}
            {num('Size', 'size', 0.5, 2, 0.1)}
          </Col>
          <Col g={0} style={{ borderTop: '1px solid var(--line)', paddingTop: 4 }}>
            {o.code ? (
              <div data-w="componentg" data-at="bl">
                <Row j="space-between" style={{ height: 20 }}>
                  <Tx b s={13}>{o.code} (script)</Tx>
                  <button type="button" aria-label={`Take ${o.code} off`} onClick={() => attach()} style={{ display: 'grid', placeItems: 'center', width: 24, height: 24 }}><X size={14} /></button>
                </Row>
                <label className="num" style={{ gridTemplateColumns: '42px 1fr 22px' }}>
                  Speed
                  <input type="range" aria-label="Speed" min={0} max={8} step={0.5} value={o.speed} onChange={(e) => change({ speed: +e.target.value })} style={{ height: 24, '--f': `${(o.speed / 8) * 100}%` } as CSSProperties} />
                  <b>{o.speed}</b>
                </label>
              </div>
            ) : (
              <Tx s={13} m>No script. Press Bob or Spin below to add one.</Tx>
            )}
          </Col>
        </Col>
        <Row className="a" data-w="assets" data-at="tr" wrap g="6px 8px" p="8px 10px">
          <Btn data-w="prefab" data-at="tl" onClick={() => add('Crate')} style={{ minHeight: 34, padding: '0 10px', fontSize: 14 }}><Box size={16} color={PAINT[paint]} /> Crate</Btn>
          <Row g={9} style={{ marginRight: 6 }}>
            {PAINT.map((c, i) => (
              <button key={c} type="button" aria-label={`Paint every crate color ${i + 1}`} aria-pressed={i === paint} onClick={() => setPaint(i)} style={{ width: 24, height: 24, borderRadius: 7, background: c, boxShadow: i === paint ? '0 0 0 2px var(--s1), 0 0 0 4px var(--ink)' : 'none' }} />
            ))}
          </Row>
          <Btn onClick={() => add('Buoy')} style={{ minHeight: 34, padding: '0 10px', fontSize: 14 }}><Box size={16} /> Buoy</Btn>
          <Btn data-w="script" data-at="b" onClick={() => attach('Bob')} style={{ minHeight: 34, padding: '0 10px', fontSize: 14 }}><FileCode2 size={16} /> Bob</Btn>
          <Btn onClick={() => attach('Spin')} style={{ minHeight: 34, padding: '0 10px', fontSize: 14 }}><FileCode2 size={16} /> Spin</Btn>
        </Row>
      </div>
      <Tx s={13} role="status" style={{ display: 'block', height: 28, padding: '5px 12px', background: 'var(--s2)', color: 'var(--ink2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {playing ? 'Playing. Changes made now are lost on Stop.' : built === 'busy' ? 'Packing everything into one file.' : built === 'yes' ? 'Done. Little Harbor.zip, ready to send.' : `${o.name} is selected. ${objs.length} objects in the scene.`}
      </Tx>
    </div>
  )
}
