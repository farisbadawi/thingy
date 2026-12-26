import { useLayoutEffect, useRef, useState } from 'react'
import { LocateFixed, Minus, Navigation, Plus, Search, X } from 'lucide-react'
import { Btn, Bx, Col, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

/* A made-up town. One unit is one pixel at zoom 14. Streets are a grid, then everything is slanted a little by at(). */
type Pt = [number, number]
const at = (x: number, y: number): Pt => [x + 0.13 * (y - 390), y - 0.11 * (x - 540)]
const XS = [40, 100, 160, 250, 340, 430, 520, 610, 690, 780, 870, 940, 1010]
const YS = [30, 100, 170, 230, 280, 340, 400, 470, 540, 610, 680, 740]
const PARK = new Set(['6-3', '7-3', '6-4', '2-7', '3-7', '9-6', '9-7'])
const poly = (a: number, b: number, c: number, d: number) => [at(a, b), at(c, b), at(c, d), at(a, d)].map((p) => p.map((n) => n.toFixed(1)).join()).join(' ')
const CELLS = XS.slice(1).flatMap((x, i) => YS.slice(1).map((y, j) => ({ k: `${i}-${j}`, a: XS[i] + 4, b: YS[j] + 4, c: x - 4, d: y - 4 })))
const HOMES = CELLS.filter((c) => !PARK.has(c.k)).flatMap((c, n) => [0, 1, 2, 3].filter((q) => (n * 7 + q * 5) % 9 > 1).map((q) => { const [w, h] = [(c.c - c.a) / 2, (c.d - c.b) / 2]; const [x, y] = [c.a + (q % 2) * w + 4, c.b + (q > 1 ? h : 0) + 4]; return poly(x, y, x + w - 8 - ((n + q) % 3) * 4, y + h - 8 - ((n * q) % 3) * 3) }))
const RIVER = 'M-20 560 C160 520 210 640 330 590 S520 520 640 575 S860 700 1060 610'
const SHOPS = [
  { n: 'Ladle', x: 430, y: 330, till: '21:00' },
  { n: 'Pea and Ham', x: 444, y: 340, till: '18:00' },
  { n: 'Stock Room', x: 430, y: 350, till: '22:00' },
  { n: 'The Big Spoon', x: 610, y: 300, till: '20:00' },
  { n: 'Noodle Post', x: 610, y: 430, till: '23:00' },
  { n: 'Broth House', x: 670, y: 400, till: '19:00' },
]
const PLACES: [string, number, number][] = [['3 Harbor Lane', 490, 280], ['12 Mill Road', 650, 470], ['8 Park Street', 520, 312]]
const HOME: Pt = [540, 392]
const [FENCE, R] = [at(...HOME), 70]
const YOU: Pt = [520, 424]
const METERS = 6.73
const degrees = (p: Pt) => `${(45.2264 - (p[1] / 256) * 0.01547).toFixed(5)}, ${(-30.1385 + (p[0] / 256) * 0.021973).toFixed(5)}`
const CSS = `.mp-b{display:grid;place-items:center;width:38px;height:36px}
.mp-b:hover{background:var(--s2)}
.mp-b:disabled{opacity:.35}
.mp-o{position:absolute;left:0;top:0;transition:transform 320ms var(--out)}
.mp[data-drag] .mp-o,.mp[data-drag] .mp-w{transition:none}
.mp-w{position:absolute;left:0;top:0;width:1024px;height:768px;overflow:visible;transform-origin:0 0;transition:transform 320ms var(--out)}
.mp-p{display:block;translate:-50% -100%;transition:scale 240ms var(--spring);transform-origin:50% 100%}
.mp-p[aria-pressed=true]{scale:1.28}`

export default function Maps({ sel }: SceneProps) {
  const map = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(0)
  const H = 342
  const [v, setV] = useState({ x: 555, y: 385, z: 15 })
  const [open, setOpen] = useState<number | null>(null)
  const [way, setWay] = useState<number | null>(null)
  const [here, setHere] = useState(false)
  const [asking, setAsking] = useState(false)
  const [tiles, setTiles] = useState(false)
  const [bikes, setBikes] = useState(false)
  const [text, setText] = useState('')
  const [found, setFound] = useState<[string, number, number] | null>(null)
  const [dot, setDot] = useState<Pt | null>(null)
  const [drag, setDrag] = useState(false)
  const s = 2 ** (v.z - 14)
  const hold = (x: number, y: number, z: number) => { const k = 2 ** (z - 14); const [a, b] = [W / 2 / k, H / 2 / k]; return { x: Math.max(a, Math.min(1024 - a, x)), y: Math.max(b, Math.min(768 - b, y)), z } }
  const fly = (x: number, y: number, z = v.z) => setV(hold(x, y, Math.max(14, Math.min(17, z))))
  const fit = (w = W) => {
    const p = SHOPS.map((q) => at(q.x, q.y))
    const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])]
    const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const z = Math.max(14, Math.min(17, Math.floor(14 + Math.log2(Math.min((w - 50) / (b - a), (H - 50) / (d - c))))))
    setV({ x: (a + b) / 2, y: (c + d) / 2, z })
  }
  useLayoutEffect(() => {
    const el = map.current!
    const size = () => setW(el.offsetWidth)
    ;(size(), fit(el.offsetWidth))
    const ro = new ResizeObserver(size)
    ro.observe(el)
    return () => ro.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const px = (p: Pt): Pt => [(p[0] - v.x) * s + W / 2, (p[1] - v.y) * s + H / 2]
  const put = (p: Pt) => { const [x, y] = px(p); return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` } }
  // Pins closer than 40 pixels share one circle.
  const groups: number[][] = []
  SHOPS.forEach((q, i) => {
    const near = groups.find((g) => g.some((j) => { const [a, b] = [at(q.x, q.y), at(SHOPS[j].x, SHOPS[j].y)]; return Math.hypot(a[0] - b[0], a[1] - b[1]) * s < 40 }))
    if (near) near.push(i)
    else groups.push([i])
  })
  const see = (i: number, z = v.z) => { const [x, y] = at(SHOPS[i].x, SHOPS[i].y); setOpen(i); fly(x, y - 46 / 2 ** (z - 14), z) }
  const lead = (i: number) => (setHere(true), setWay(i), setOpen(null), fly((at(...YOU)[0] + at(SHOPS[i].x, SHOPS[i].y)[0]) / 2, (at(...YOU)[1] + at(SHOPS[i].x, SHOPS[i].y)[1]) / 2, 15))
  const go = () => {
    const q = text.trim().toLowerCase() || '3 harbor lane'
    const hit = PLACES.find((p) => p[0].toLowerCase().includes(q))
    setFound(hit ?? [text, -1, -1])
    if (hit) (setText(hit[0]), setOpen(null), setDot(null), fly(...at(hit[1], hit[2]), 16))
  }
  const spot = () => (setHere(true), setAsking(false), setOpen(null), setDot(null), fly(...at(...YOU), 16))
  useWhen(sel, { cluster: () => v.z > 15 && fit(), marker: () => setOpen(null), popup: () => open ?? see(3), tile: () => setTiles(true), layer: () => setBikes(true), accuracy: spot, routeline: () => way ?? lead(4), geofence: () => fly(...FENCE, 15) }, true)
  const drags = (e: React.PointerEvent) => {
    if ((e.target as Element).closest('button, input, .bx')) return
    const el = map.current!
    const box = el.getBoundingClientRect()
    const k = box.width / el.offsetWidth
    const from = { x: e.clientX, y: e.clientY, v }
    let moved = false
    const move = (q: PointerEvent) => { if (!moved && Math.hypot(q.clientX - from.x, q.clientY - from.y) < 5) return; moved = true; setDrag(true); setV(hold(from.v.x - (q.clientX - from.x) / k / s, from.v.y - (q.clientY - from.y) / k / s, v.z)) }
    const up = () => {
      ;(window.removeEventListener('pointermove', move), window.removeEventListener('pointerup', up), window.removeEventListener('pointercancel', up), setDrag(false))
      if (!moved) (setOpen(null), setDot([v.x + ((from.x - box.left) / k - W / 2) / s, v.y + ((from.y - box.top) / k - H / 2) / s]))
    }
    ;(window.addEventListener('pointermove', move), window.addEventListener('pointerup', up), window.addEventListener('pointercancel', up))
  }
  const shop = way === null ? null : SHOPS[way]
  const turn = shop && [340, 400, 470].reduce((a, b) => (Math.abs(b - shop.y) < Math.abs(a - shop.y) ? b : a))
  const line = shop && turn ? [YOU, [YOU[0], turn] as Pt, [shop.x, turn] as Pt, [shop.x, shop.y] as Pt] : []
  const minutes = Math.round((line.slice(1).reduce((n, p, i) => n + Math.abs(p[0] - line[i][0]) + Math.abs(p[1] - line[i][1]), 0) * METERS) / 80)
  const ruler = [500, 200, 100, 50][v.z - 14]
  const point: Pt = dot ?? (here ? at(...YOU) : [v.x, v.y])
  const inside = Math.hypot(point[0] - FENCE[0], point[1] - FENCE[1]) < R
  const t0: Pt = [Math.floor(((v.x - W / 2 / s) * s) / 256), Math.floor(((v.y - H / 2 / s) * s) / 256)]
  const squares = Array.from({ length: Math.ceil(W / 256) + 1 }, (_, i) => Array.from({ length: 3 }, (_, j) => [t0[0] + i, t0[1] + j] as Pt)).flat().filter((q) => { const [x, y] = px([(q[0] * 256) / s, (q[1] * 256) / s]); return x < W && y < H && x > -256 && y > -256 })
  const whole = squares.reduce((a, q) => { const [x, y] = px([(q[0] * 256) / s, (q[1] * 256) / s]); const n = (Math.min(W, x + 256) - Math.max(0, x)) * (Math.min(H, y + 256) - Math.max(0, y)); return n > a[1] ? [q.join(), n] as [string, number] : a }, ['', 0] as [string, number])[0]
  return (
    <Col g={10} style={{ width: 'min(100%, 590px)' }}>
      <style>{CSS}</style>
      <div ref={map} className="mp" data-drag={drag ? '' : undefined} onPointerDown={drags} style={{ position: 'relative', height: H, borderRadius: 14, overflow: 'hidden', background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2)', cursor: drag ? 'grabbing' : 'grab', touchAction: 'none' }}>
        {W > 0 && (
          <>
            <svg className="mp-w" viewBox="0 0 1024 768" style={{ transform: `translate(${W / 2 - v.x * s}px, ${H / 2 - v.y * s}px) scale(${s})` }}>
              {CELLS.map((c) => <polygon key={c.k} points={poly(c.a, c.b, c.c, c.d)} fill={PARK.has(c.k) ? 'color-mix(in oklab, var(--ok) 24%, var(--s1))' : 'var(--s2)'} />)}
              <g style={{ opacity: v.z > 15 ? 1 : 0, transition: 'opacity 260ms' }}>{HOMES.map((p, i) => <polygon key={i} points={p} fill="var(--s3)" />)}</g>
              <path d={RIVER} fill="none" stroke="color-mix(in oklab, var(--c) 30%, var(--s1))" strokeWidth="34" />
              {[430, 610, 780].map((x) => <line key={x} x1={at(x, 540)[0]} y1={at(x, 540)[1]} x2={at(x, 680)[0]} y2={at(x, 680)[1]} stroke="var(--s1)" strokeWidth="8" />)}
              <path d={`M${at(520, 20)} L${at(520, 740)} M${at(40, 400)} L${at(1010, 400)}`} stroke="color-mix(in oklab, #f5b83d 55%, var(--s1))" strokeWidth="7" fill="none" />
              <path d={`M${at(250, 20)} L${at(250, 470)} L${at(690, 470)} L${at(690, 280)} L${at(870, 280)}`} fill="none" stroke="var(--ok)" strokeWidth="2.6" strokeDasharray="6 4" strokeLinejoin="round" style={{ opacity: bikes ? 1 : 0, transition: 'opacity 240ms' }} />
              <circle data-w="geofence" data-at="tr" cx={FENCE[0]} cy={FENCE[1]} r={R} fill="var(--c)" fillOpacity={inside ? 0.13 : 0.05} stroke="var(--c)" style={{ strokeWidth: 2 / s, strokeDasharray: `${7 / s} ${6 / s}`, transition: 'fill-opacity 240ms' }} />
              {here && <circle data-w="accuracy" data-at="bl" cx={at(...YOU)[0]} cy={at(...YOU)[1]} r="17" fill="var(--c)" fillOpacity=".2" stroke="var(--c)" strokeOpacity=".5" strokeWidth={1.5 / s} />}
              {line.length > 0 && <polyline data-w="routeline" data-at="b" points={line.map((p) => at(...p).join()).join(' ')} fill="none" stroke="var(--c)" strokeWidth={6 / s} strokeLinejoin="round" strokeLinecap="round" />}
            </svg>
            {([['Mill Road', 480, 500], ['Alder Park', 565, 312], ['High Street', 466, 412], ['Harbor Lane', 340, 280]] as const).map(([n, x, y]) => <div key={n} className="mp-o" style={put(at(x, y))}><span style={{ display: 'block', translate: '-50% -50%', fontSize: 13, fontWeight: 550, color: 'var(--ink2)', whiteSpace: 'nowrap', pointerEvents: 'none' }}>{n}</span></div>)}
            {tiles && <div key={v.z} className="fadein" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', animationName: 'fade' }}>{squares.map((q) => <div key={q.join()} className="mp-o" data-w={q.join() === whole ? 'tile' : undefined} data-at="br" style={{ width: 256, height: 256, border: '1.5px dashed var(--ink2)', padding: 7, ...put([(q[0] * 256) / s, (q[1] * 256) / s]) }}><Tx mono s={13} style={{ padding: '2px 5px', borderRadius: 5, background: 'var(--s1)', position: 'absolute', right: 6, bottom: 6 }}>{v.z}/{6820 * s + q[0]}/{5780 * s + q[1]}</Tx></div>)}</div>}
            {here && <div className="mp-o" style={put(at(...YOU))}><i style={{ display: 'block', width: 18, height: 18, translate: '-50% -50%', borderRadius: 99, background: 'var(--c)', border: '3px solid #fff', boxShadow: '0 1px 5px rgba(0,0,0,.4)' }} /></div>}
            {dot && <div className="mp-o" style={put(dot)}><i style={{ display: 'block', width: 14, height: 14, translate: '-50% -50%', borderRadius: 99, border: '3px solid var(--ink)', background: 'var(--s1)' }} /></div>}
            {found && found[1] > 0 && <div className="mp-o" style={{ ...put(at(found[1], found[2])), zIndex: 1 }}><span className="fadein" style={{ display: 'block', translate: '-50% -140%', padding: '4px 10px', borderRadius: 8, background: 'var(--ink)', color: 'var(--bg)', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{found[0]}<i style={{ position: 'absolute', left: '50%', bottom: -4, width: 9, height: 9, marginLeft: -4.5, rotate: '45deg', background: 'var(--ink)' }} /></span></div>}
            {groups.map((g) => {
              const p = g.map((i) => at(SHOPS[i].x, SHOPS[i].y)).reduce<Pt>((a, b) => [a[0] + b[0] / g.length, a[1] + b[1] / g.length], [0, 0])
              return g.length > 1 ? (
                <div key={'g' + g[0]} className="mp-o" style={put(p)}><button type="button" data-w="cluster" data-at="tl" className="fadein" aria-label={`${g.length} soup shops, zoom in`} onClick={() => (setOpen(null), fly(p[0], p[1], 16))} style={{ display: 'grid', placeItems: 'center', width: 42, height: 42, margin: '-21px 0 0 -21px', borderRadius: 99, background: 'var(--c)', color: 'var(--ci)', fontSize: 17, fontWeight: 700, boxShadow: '0 0 0 6px color-mix(in oklab, var(--c) 30%, transparent)' }}>{g.length}</button></div>
              ) : (
                <div key={g[0]} className="mp-o" style={{ ...put(p), zIndex: open === g[0] ? 2 : 1 }}><button type="button" className="mp-p" data-w={g[0] === 5 ? 'marker' : undefined} data-at="r" aria-label={SHOPS[g[0]].n} aria-pressed={open === g[0]} onClick={() => see(g[0])}><svg width="30" height="38" viewBox="0 0 30 38" aria-hidden style={{ display: 'block' }}><path d="M15 37 C15 37 28 23 28 14.5 A13 13 0 0 0 2 14.5 C2 23 15 37 15 37Z" fill="var(--c)" stroke="#fff" strokeWidth="2" /><circle cx="15" cy="14.5" r="5" fill="#fff" /></svg></button></div>
              )
            })}
            {open !== null && <div className="mp-o" style={{ ...put(at(SHOPS[open].x, SHOPS[open].y)), zIndex: 3 }}><div style={{ position: 'absolute', left: -96, bottom: 54, width: 192 }}><Bx key={open} data-w="popup" data-at="tr" className="fadein" p={12} g={7} style={{ boxShadow: '0 0 0 1px var(--line2), 0 16px 32px -12px rgba(0,0,0,.45)' }}><Row j="space-between"><Tx b s={16}>{SHOPS[open].n}</Tx><button type="button" aria-label="Close" onClick={() => setOpen(null)} style={{ display: 'grid', placeItems: 'center', width: 26, height: 26 }}><X size={16} /></button></Row><Tx s={14} style={{ color: 'var(--ok)', fontWeight: 600, marginTop: -5 }}>Open until {SHOPS[open].till}</Tx><Btn v="main" onClick={() => lead(open)} style={{ minHeight: 34, fontSize: 14 }}><Navigation size={15} /> Directions</Btn></Bx></div></div>}
          </>
        )}
        <form data-w="geocoding" data-at="bl" onSubmit={(e) => (e.preventDefault(), go())} className="fieldbox" style={{ position: 'absolute', zIndex: 4, left: 10, top: 10, width: 208, minHeight: 38, padding: '0 4px 0 11px', boxShadow: `inset 0 0 0 1.5px ${found && found[1] < 0 ? 'var(--bad)' : 'var(--line2)'}, 0 6px 16px -8px rgba(0,0,0,.35)` }}><input aria-label="Find an address" placeholder="3 Harbor Lane" value={text} onChange={(e) => (setText(e.target.value), setFound(null))} style={{ fontSize: 14.5 }} /><button type="submit" aria-label="Find this address" className="mp-b" style={{ width: 32, height: 30, borderRadius: 7 }}><Search size={17} /></button></form>
        {found && found[1] < 0 && <Tx s={13.5} role="status" style={{ position: 'absolute', zIndex: 4, left: 10, top: 54, padding: '4px 10px', borderRadius: 8, background: 'var(--s1)', color: 'var(--bad)', fontWeight: 600 }}>No such street. Try 12 Mill Road.</Tx>}
        <Col g={8} style={{ position: 'absolute', zIndex: 4, right: 10, top: 10 }}>
          <Col g={0} className="bx" data-w="zoomlevel" data-at="l" style={{ borderRadius: 10, overflow: 'hidden' }}><button type="button" className="mp-b" aria-label="Zoom in" disabled={v.z > 16} onClick={() => fly(v.x, v.y, v.z + 1)}><Plus size={18} /></button><b style={{ textAlign: 'center', fontSize: 14, lineHeight: '22px', fontVariantNumeric: 'tabular-nums' }}>{v.z}</b><button type="button" className="mp-b" aria-label="Zoom out" disabled={v.z < 15} onClick={() => fly(v.x, v.y, v.z - 1)}><Minus size={18} /></button></Col>
          <button type="button" data-w="geoloc" data-at="l" className="bx mp-b" aria-label="Find me" onClick={() => (here ? spot() : setAsking(!asking))} style={{ borderRadius: 10, color: here ? 'var(--ct)' : undefined }}><LocateFixed size={18} /></button>
        </Col>
        {asking && <Bx className="fadein" p={12} g={9} style={{ position: 'absolute', zIndex: 5, right: 58, top: 72, width: 214, boxShadow: '0 0 0 1px var(--line2), 0 16px 32px -12px rgba(0,0,0,.45)' }}><Tx b>This map wants to know where you are</Tx><Row g={7} j="flex-end"><Btn onClick={() => setAsking(false)} style={{ minHeight: 34, fontSize: 14 }}>Block</Btn><Btn v="main" onClick={spot} style={{ minHeight: 34, fontSize: 14 }}>Allow</Btn></Row></Bx>}
        <div data-w="scalebar" data-at="t" style={{ position: 'absolute', zIndex: 1, left: 12, bottom: 10, width: (ruler / METERS) * s, borderBottom: '2.5px solid var(--ink)', borderInline: '2.5px solid var(--ink)', height: 9, pointerEvents: 'none' }}><Tx s={13} style={{ position: 'absolute', left: 0, bottom: 8, fontWeight: 650, whiteSpace: 'nowrap' }}>{ruler} m</Tx></div>
        <span data-w="attribution" data-at="t" style={{ position: 'absolute', zIndex: 1, right: 0, bottom: 0, padding: '1px 8px 2px', borderRadius: '7px 0 0 0', background: 'var(--s1)', fontSize: 13, color: 'var(--ink2)' }}>Map data: Port Alder town hall</span>
      </div>
      <Row wrap g="8px 18px" j="space-between" style={{ minHeight: 40 }}>
        <Col g={0} style={{ width: 226 }}><span data-w="coords" data-at="r" style={{ alignSelf: 'flex-start', font: '500 14px/1.4 var(--mono)' }}>{degrees(point)}</span><Tx s={14} role="status" style={{ color: 'var(--ink2)', whiteSpace: 'nowrap' }}>{shop && !dot ? `${minutes} minutes on foot to ${shop.n}` : here && !dot ? 'You are inside the delivery area' : `${inside ? 'Inside' : 'Outside'} the delivery area`}</Tx></Col>
        <Row g={14}><Tick data-w="layer" data-at="t" on={bikes} set={setBikes}>Bike paths</Tick><Tick on={tiles} set={setTiles}>Tiles</Tick><Btn data-w="bounds" data-at="t" onClick={() => (setOpen(null), fit())} style={{ minHeight: 36, padding: '0 13px', fontSize: 14.5 }}>Fit all</Btn></Row>
      </Row>
    </Col>
  )
}
