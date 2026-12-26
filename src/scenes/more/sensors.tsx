import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from 'react'
import { Check, Navigation, Nfc, ScanFace, Vibrate } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** A real QR code for FERN.SHOP/7, one number per row of 21 squares. */
const QR = [2087295, 1067329, 1529181, 1528413, 1530973, 1065025, 2086271, 3072, 1987741, 460226, 447809, 1258901, 847393, 7332, 2081995, 1066986, 1527411, 1527950, 1529528, 1069900, 2085642]
const CODE = QR.flatMap((r, y) => Array.from({ length: 21 }, (_, x) => ((r >> (20 - x)) & 1 ? `M${x} ${y}h1v1h-1z` : ''))).join('')
type Mode = 'tilt' | 'scan' | 'pay' | 'walk'
const DIRS = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west']
const clamp = (n: number) => Math.max(-38, Math.min(38, n))
const num: CSSProperties = { fontVariantNumeric: 'tabular-nums', fontWeight: 650 }

/** Opens the right state when a word is picked from the list, but never undoes what a press inside the scene just did. */
function usePicked(sel: string | null, map: Record<string, () => void>) {
  const mine = useRef(-1e9)
  const now = () => void (mine.current = performance.now())
  useWhen(sel, Object.fromEntries(Object.entries(map).map(([k, f]) => [k, () => performance.now() - mine.current > 300 && f()])))
  return { onPointerUpCapture: now, onClickCapture: now }
}

export default function Sensors({ sel }: SceneProps) {
  const [mode, setMode] = useState<Mode>('tilt')
  const [r, setR] = useState({ x: 12, y: -16 })
  const [spin, setSpin] = useState(0)
  const [turn, setTurn] = useState(0)
  const [cam, setCam] = useState<'off' | 'ask' | 'yes' | 'no'>('off')
  const [read, setRead] = useState(false)
  const [pay, setPay] = useState(0)
  const [inside, setInside] = useState(false)
  const [floor, setFloor] = useState(0)
  const [light, setLight] = useState(2.6)
  const [ear, setEar] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const last = useRef<{ x: number; y: number; t: number } | null>(null)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => void timers.current.push(window.setTimeout(f, calm() ? 0 : ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const to = (m: Mode, f?: () => void) => () => (mode !== m && setMode(m), f?.())
  const own = usePicked(sel, {
    accelerometer: to('tilt'), gyroscope: to('tilt'), magnetometer: to('tilt'),
    permissionask: () => (cam === 'ask' && mode === 'scan') || to('scan', () => setCam('ask'))(), viewfinder: to('scan', () => setCam('yes')), qrcode: to('scan', () => setCam('yes')),
    biometrics: to('pay'), nfc: to('pay'), hapticx: to('pay'),
    gpsx: to('walk', () => setEar(false)), precise: to('walk', () => setEar(false)), barometer: to('walk'), ambient: to('walk'), proximity: to('walk'),
  })
  const buzz = (n: number) => {
    navigator.vibrate?.(n * 15)
    if (!calm()) body.current?.animate([0, -2, 2, -2, 2, -1, 0].map((x) => ({ translate: x * n + 'px 0' })), { duration: 260 })
  }
  const tilt = (dx: number, dy: number, ms: number) => {
    setR((o) => ({ x: clamp(o.x - dy), y: clamp(o.y + dx) }))
    setSpin(Math.min(720, Math.round((Math.hypot(dx, dy) / Math.max(8, ms)) * 1000)))
    timers.current.forEach(clearTimeout)
    timers.current = [window.setTimeout(() => setSpin(0), 160)]
  }
  const drag = {
    onPointerDown: (e: PE) => ((e.target as Element).closest('button') ? undefined : ((last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }), e.currentTarget.setPointerCapture(e.pointerId)), undefined),
    onPointerMove: (e: PE) => {
      const a = last.current
      if (!a) return
      tilt((e.clientX - a.x) * 0.4, (e.clientY - a.y) * 0.4, e.timeStamp - a.t)
      last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }
    },
    onPointerUp: () => void (last.current = null), onPointerCancel: () => void (last.current = null),
  }
  const start = () => (setPay(1), later(() => setPay(2), 1000))
  const touch = () => (setPay(3), later(() => (setPay(4), buzz(1.5)), 700))
  const [ax, ay] = [Math.sin((r.y * Math.PI) / 180), Math.sin((r.x * Math.PI) / 180)]
  const az = Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay))
  const flat = Math.abs(r.x) < 3 && Math.abs(r.y) < 3
  const lux = Math.round(10 ** light)
  const press = 1013.25 * (1 - 2.25577e-5 * floor * 3) ** 5.25588
  const near = inside ? 40 : 5
  const mid: CSSProperties = { display: 'grid', placeItems: 'center', alignContent: 'center', gap: 12, height: '100%', padding: 14, textAlign: 'center' }
  const face: Record<Mode, ReactNode> = {
    tilt: <div style={mid}><div style={{ position: 'relative', width: 132, height: 132, borderRadius: '50%', background: 'var(--s2)', boxShadow: 'inset 0 0 0 2px var(--line2)' }}><i style={{ position: 'absolute', inset: 44, borderRadius: '50%', border: '2px solid var(--ink3)' }} /><i style={{ position: 'absolute', left: 48, top: 48, width: 36, height: 36, borderRadius: '50%', background: flat ? 'var(--ok)' : 'var(--c)', transform: `translate(${-r.y * 1.2}px, ${r.x * 1.2}px)` }} /></div><b>{flat ? 'Flat!' : 'Drag me flat'}</b><Navigation size={26} color="var(--ct)" fill="var(--ct)" aria-label="points north" style={{ transform: `rotate(${-45 - turn}deg)` }} /></div>,
    scan: cam === 'yes' ? (
      <div data-w="viewfinder" data-at="t" style={{ ...mid, background: 'color-mix(in oklab, var(--c) 24%, #22262c)', padding: 0 }}>
        <svg viewBox="0 0 180 300" style={{ width: '100%', height: '100%' }}><path d="M0 214H180V300H0Z" fill="#6b5a48" /><path d="M34 98H146L132 236H48Z" fill="#c7663c" /><rect x="28" y="84" width="124" height="20" rx="4" fill="#d97b4f" /><path d="M90 84C88 40 60 30 52 22M90 84C92 44 118 40 128 26M90 84V18" stroke="#3f9a55" strokeWidth="7" strokeLinecap="round" fill="none" /><g data-w="qrcode" data-at="r"><rect x="60" y="124" width="62" height="62" rx="4" fill="#fff" /><path d={CODE} transform="translate(65 129) scale(2.476)" fill="#111" /></g><path d="M52 132V116H68M114 116H130V132M130 178V194H114M68 194H52V178" stroke={read ? '#4ade80' : '#fff'} strokeWidth="4" fill="none" /></svg>
        <button type="button" onClick={() => setRead(true)} style={{ position: 'absolute', left: 10, right: 10, bottom: 14, minHeight: 38, borderRadius: 10, background: 'var(--s1)', fontSize: 14, fontWeight: 650 }}>{read ? 'fern.shop/7' : 'Read the square'}</button>
      </div>
    ) : (
      <div style={mid}><b style={{ fontSize: 17 }}>Desk fern?</b><Tx m s={13.5}>{cam === 'no' ? 'The camera is off for this app. Only the phone settings can turn it on.' : 'Scan the square on the pot to find out.'}</Tx><Btn v="main" onClick={() => setCam('ask')} disabled={cam !== 'off'}>Scan</Btn>
        {cam === 'ask' && <Col data-w="permissionask" data-at="tr" className="fadein" g={0} style={{ position: 'absolute', left: 9, right: 9, top: 96, borderRadius: 16, background: 'var(--s2)', boxShadow: '0 0 0 1px var(--line2), 0 20px 40px -10px rgba(0,0,0,.45)', overflow: 'hidden' }}><span style={{ padding: 13, fontSize: 13.5, lineHeight: 1.35 }}><b>Fern wants to use the camera</b><br />To read the square on your pot.</span><Row g={0} style={{ borderTop: '1px solid var(--line2)' }}>{['No', 'Allow'].map((t, i) => <button key={t} type="button" onClick={() => (setCam(i ? 'yes' : 'no'), setRead(false))} style={{ flex: 1, height: 40, color: 'var(--ct)', fontWeight: i ? 700 : 500, borderLeft: i ? '1px solid var(--line2)' : 0 }}>{t}</button>)}</Row></Col>}
      </div>
    ),
    pay: <div style={mid}><Tx m s={13.5}>Fern Shop</Tx><b style={{ font: '700 32px/1 var(--display)' }}>$14.00</b><div data-w="biometrics" data-at="r" style={{ display: 'grid', placeItems: 'center', width: 84, height: 84, borderRadius: 22, background: pay > 1 ? 'color-mix(in oklab, var(--ok) 18%, var(--s1))' : 'var(--s2)', color: pay > 1 ? 'var(--ok)' : pay ? 'var(--ct)' : 'var(--ink3)', transition: 'background 220ms' }}>{pay === 4 ? <Check size={46} strokeWidth={3} /> : <ScanFace size={50} strokeWidth={1.7} />}</div><Tx s={14} b role="status" style={{ height: 20 }}>{['', 'Checking your face', 'It is you', 'Talking to the reader', 'Paid'][pay]}</Tx></div>,
    walk: <div style={{ position: 'relative', height: '100%' }}><svg viewBox="0 0 180 316" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%', background: 'var(--s2)' }}><path d="M-5 96L185 60M-5 238L185 214M52 -5V320M134 -5L122 320" stroke="var(--s1)" strokeWidth="13" /><path d="M62 104L116 94L112 158L62 166Z" fill="color-mix(in oklab, var(--ok) 26%, var(--s2))" /><g style={{ transform: `translate(${inside ? 98 : 88}px, ${inside ? 176 : 188}px)`, transition: 'transform 400ms var(--out)' }}><circle data-w={ear ? undefined : 'precise'} data-at="tr" r="62" fill="var(--c)" opacity=".22" style={{ transform: `scale(${inside ? 1 : 0.32})`, transition: 'transform 400ms var(--out)' }} /><g data-w={ear ? undefined : 'gpsx'} data-at="b"><circle r="10" fill="#fff" /><circle r="7" fill="var(--c)" /></g></g></svg></div>,
  }
  const read3 = (w: string, t: string, v: ReactNode, sub: string) => <Col data-w={w} data-at="tr" g={2} style={{ padding: '9px 0', borderBottom: '1px solid var(--line)' }}><Row j="space-between"><b style={{ fontSize: 14.5 }}>{t}</b><span style={num}>{v}</span></Row><Tx m s={13}>{sub}</Tx></Col>
  const side: Record<Mode, ReactNode> = {
    tilt: <>{read3('accelerometer', 'Which way is down', `${ax.toFixed(2)} side, ${ay.toFixed(2)} up, ${az.toFixed(2)} back`, 'The pull it feels on each side. Lying flat it is 0, 0, 1.')}{read3('gyroscope', 'How fast it turns', `${spin}° a second`, 'Only shows a number while you are turning it.')}{read3('magnetometer', 'Which way it faces', DIRS[Math.round(turn / 45) % 8], 'The arrow on the screen keeps pointing north.')}<Dial t="Turn yourself around" v={turn} set={setTurn} min={0} max={359} unit="°" /></>,
    scan: <><Tx s={14.5}>The app may not simply look. It asks first, says why, and you decide.</Tx><Btn onClick={() => (setCam('off'), setRead(false))} disabled={cam === 'off'} style={{ alignSelf: 'flex-start' }}>Start again</Btn><Tx s={14.5} role="status">{cam === 'yes' ? (read ? 'The square was just a link, written as dots.' : 'Now the camera is on. Read the square.') : cam === 'no' ? 'That was a no. The app cannot ask a second time.' : 'Press Scan on the phone.'}</Tx></>,
    pay: <><Btn v="main" onClick={start} disabled={pay === 1 || pay > 1}>1. Show your face</Btn><Btn v="main" onClick={touch} disabled={pay !== 2}>2. Hold it to the reader</Btn><Row data-w="hapticx" data-at="r" g={8} style={{ paddingTop: 6 }}><Btn onClick={() => buzz(1)}><Vibrate size={16} /> Light</Btn><Btn onClick={() => buzz(2.4)}>Strong</Btn></Row><Tx m s={13.5}>The shop never sees your face. It only hears yes. The reader works a finger away, not across the room.</Tx><Btn onClick={() => setPay(0)} disabled={pay !== 4} style={{ alignSelf: 'flex-start' }}>Pay again</Btn></>,
    walk: <><Tick on={inside} set={setInside}>Walk into a building</Tick><Tx s={14}>You are here, give or take <b>{near} metres</b>.</Tx><Dial w="barometer" at="tr" t="Floor" v={floor} set={setFloor} min={0} max={30} /><Tx m s={13}>{press.toFixed(1)} hectopascals of air. Less higher up.</Tx><label className="dial" data-w="ambient" data-at="tr"><span>Light around you <b>{lux.toLocaleString('en-US')} lux</b></span><input type="range" min={0.3} max={4} step={0.1} value={light} style={{ '--f': `${((light - 0.3) / 3.7) * 100}%` } as CSSProperties} onChange={(e) => setLight(+e.target.value)} /></label><Tx m s={13}>{lux < 20 ? 'A dark room' : lux < 1500 ? 'Indoors' : 'Outside'}. The screen follows.</Tx><Tick on={ear} set={setEar} data-w="proximity" data-at="r">Hold it to your ear</Tick></>,
  }
  return (
    <Col {...own} g={12} a="center" style={{ width: 'min(100%, 590px)' }}>
      <Pick v={mode} set={setMode} of={{ tilt: 'Tilt it', scan: 'Scan', pay: 'Pay', walk: 'Walk' }} />
      <Row wrap g="4px 34px" j="center" a="flex-start" style={{ width: '100%' }}>
        <div style={{ position: 'relative', width: 226, height: 398, perspective: 900 }}>
          <Row data-w={mode === 'pay' ? 'nfc' : undefined} data-at="tl" j="center" g={8} style={{ position: 'absolute', left: 33, right: 33, top: 0, height: 44, borderRadius: 11, background: '#2b2f36', color: pay === 4 ? '#4ade80' : '#fff', fontSize: 13.5, fontWeight: 600, opacity: +(mode === 'pay'), transition: 'opacity 200ms' }}><Nfc size={20} /> {pay === 4 ? 'Thank you' : 'Reader'}</Row>
          <div ref={body} role="application" aria-label="A phone. Drag it or use the arrow keys to tilt it" tabIndex={0} {...drag} onKeyDown={(e) => { const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (d) (e.preventDefault(), tilt(d[0], d[1], 40)) }} style={{ position: 'absolute', left: 19, top: 60, touchAction: 'none', cursor: 'grab', userSelect: 'none', borderRadius: 32 }}>
            <div style={{ width: 188, height: 330, padding: 7, borderRadius: 32, background: '#17191d', boxShadow: `0 0 0 1px var(--line2), ${-r.y * 0.6}px ${18 - r.x * 0.4}px 40px -18px rgba(0,0,0,.55)`, transform: `translateY(${pay === 3 && mode === 'pay' ? -20 : 0}px) rotateX(${r.x}deg) rotateY(${r.y}deg)`, transition: last.current ? 'none' : 'transform 260ms var(--out)' }}>
              <div style={{ position: 'relative', height: '100%', borderRadius: 25, overflow: 'hidden', background: 'var(--s1)' }}>
                {face[mode]}
                <i style={{ position: 'absolute', inset: 0, background: '#000', pointerEvents: 'none', opacity: mode === 'walk' ? (ear ? 1 : Math.max(0, 0.62 - light * 0.19)) : 0, transition: 'opacity 240ms' }} />
              </div>
            </div>
          </div>
        </div>
        <Col f="1 1 260px" g={9} style={{ minHeight: 330, paddingTop: 8, maxWidth: 330 }}>{side[mode]}</Col>
      </Row>
    </Col>
  )
}
