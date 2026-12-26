import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Building2, Check, FileCode, FileText, Globe, Headphones, Laptop, Lock, Play, Printer, Router, Server, ShieldCheck, Smartphone, Table2, Wallet, X } from 'lucide-react'
import { calm } from '../lib'
import { Btn, Col, Dial, Flow, Node, Row, Tick, Tx, useFlash, useWhen, type SceneProps } from '../ui/kit'
import { sha256 } from './sha256'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 13 }

function Circuit() {
  const [on, setOn] = useState(false)
  const [pwm, setPwm] = useState(80)
  const [wet, setWet] = useState(42)
  const [load, setLoad] = useState(100)
  const [log, setLog] = useState(['ready'])
  const t = useRef(0)
  useEffect(() => () => clearInterval(t.current), [])
  const say = (x: string) => setLog((l) => [...l.slice(-3), x])
  const live = load === 100
  const press = () => {
    if (!live) return
    setOn(!on)
    say(on ? 'lamp off' : 'lamp on, ' + pwm + '%')
  }
  const flash = () => {
    clearInterval(t.current)
    setLoad(0)
    setOn(false)
    let k = 0
    t.current = window.setInterval(() => {
      k += calm() ? 100 : 7
      setLoad(Math.min(100, k))
      if (k >= 100) (clearInterval(t.current), say('new program running'))
    }, 60)
  }
  const glow = on && live ? pwm / 100 : 0
  const raw = Math.round((wet / 100) * 1023)
  const PIN = (y: number) => 34 + y * 24
  const label = (x: number, y: number, s: string, a: 'start' | 'end' = 'start') => (
    <text x={x} y={y} fontSize="12" fill="#dff5ee" textAnchor={a} fontFamily="var(--mono)">
      {s}
    </text>
  )
  return (
    <Col g={14} style={wide(610)}>
      <svg viewBox="0 0 580 236" style={{ width: '100%', overflow: 'visible' }} role="img" aria-label={`A board wired to a button, a sensor and a lamp. The lamp is ${on ? 'on' : 'off'}.`}>
        <defs>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#ffdf6b" stopOpacity=".95" />
            <stop offset="1" stopColor="#ffb400" stopOpacity="0" />
          </radialGradient>
          <pattern id="holes" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.9" fill="var(--ink3)" opacity=".5" />
          </pattern>
        </defs>
        <g data-w="board" data-at="tl">
          <rect x="6" y="10" width="196" height="200" rx="14" fill="#0f5f58" />
          <rect x="-4" y="38" width="42" height="40" rx="4" fill="#a9b1ba" />
          <rect data-w="firmware" data-at="b" x="70" y="84" width="68" height="68" rx="6" fill="#17191d" />
          <text x="104" y="115" fontSize="11.5" fill="#9fb3b0" textAnchor="middle" fontFamily="var(--mono)">
            {live ? 'lamp.ino' : load + '%'}
          </text>
          <rect x="82" y="126" width="44" height="5" rx="3" fill="#33403f" />
          <rect x="82" y="126" width={0.44 * load} height="5" rx="3" fill="#5eead4" />
          {['GND', '9', '7', '4', 'A0', '5V'].map((p, i) => (
            <g key={p}>
              {label(178, PIN(i) + 16, p, 'end')}
              <rect data-w={i === 2 ? 'pin' : undefined} data-at="tl" x="184" y={PIN(i) + 5} width="13" height="13" rx="2" fill="#17191d" stroke="#d9b45b" strokeWidth="2" />
            </g>
          ))}
        </g>
        <rect data-w="breadboard" data-at="tr" x="286" y="10" width="288" height="200" rx="12" fill="var(--s1)" stroke="var(--line2)" strokeWidth="1.5" />
        <rect x="292" y="16" width="276" height="188" fill="url(#holes)" />
        <rect x="292" y="104" width="276" height="9" fill="var(--s2)" />
        <g fill="none" strokeWidth="4" strokeLinecap="round">
          <path data-w="ground" data-at="c" d={`M197 ${PIN(0) + 11}C260 ${PIN(0) + 8} 380 20 520 34V62`} stroke="#25282e" />
          <path data-w="output" data-at="c" d={`M197 ${PIN(1) + 11}C240 ${PIN(1) + 11} 260 76 318 76`} stroke={glow ? '#f0a500' : '#e07a1f'} />
          <path data-w="input" data-at="c" d={`M197 ${PIN(3) + 11}C250 ${PIN(3) + 11} 280 150 330 150`} stroke="#2f7de1" />
          <path data-w="analog" data-at="c" d={`M197 ${PIN(4) + 11}C260 ${PIN(4) + 16} 380 196 462 184`} stroke="#8a4fd3" />
        </g>
        <g data-w="resistor" data-at="b">
          <path d="M318 76H336M384 76H424" stroke="#a9b1ba" strokeWidth="3" />
          <rect x="334" y="66" width="52" height="20" rx="9" fill="#d9b98c" />
          {['#c0392b', '#c0392b', '#6b3a1e', '#d4a017'].map((c, i) => (
            <rect key={i} x={343 + i * 10} y="66" width="4.5" height="20" fill={c} />
          ))}
        </g>
        <circle cx="478" cy="58" r="66" fill="url(#glow)" opacity={glow} style={{ transition: 'opacity 180ms' }} />
        <g data-w="led" data-at="r">
          <path d="M424 76H468V66M488 66V78H520V62" stroke="#a9b1ba" strokeWidth="3" fill="none" />
          <path d="M462 66V48a16 16 0 0 1 32 0V66Z" fill={`color-mix(in oklab, #ffd84a ${20 + glow * 80}%, #c9442f)`} style={{ transition: 'fill 180ms' }} />
          <rect x="458" y="64" width="40" height="6" rx="2" fill="#a33524" />
        </g>
        <g onClick={press} role="button" tabIndex={0} aria-label="Press the button" onKeyDown={(e) => e.key === 'Enter' && press()} style={{ cursor: 'pointer' }}>
          <rect x="322" y="130" width="46" height="46" rx="6" fill="#3a3f47" />
          <circle cx="345" cy="153" r={on ? 12.5 : 15} fill={on ? 'var(--c)' : '#d3d8de'} style={{ transition: 'all 120ms' }} />
        </g>
        <g data-w="sensor" data-at="r">
          <rect x="452" y="136" width="58" height="26" rx="4" fill="#0f5f58" />
          <path d="M464 162V200L470 206L476 200V162M488 162V200L494 206L500 200V162" fill="#c9a24a" />
        </g>
      </svg>
      <Row wrap g={18} a="stretch">
        <Col f="1.3 1 270px" g={5}>
          <Row g={8}>
            <Btn v="main" onClick={press} disabled={!live}>
              {on ? 'Press again' : 'Press the button'}
            </Btn>
            <Btn data-w="flash" data-at="tr" onClick={flash} disabled={!live}>
              {live ? 'Send the program' : 'Sending'}
            </Btn>
          </Row>
          <Dial t="Lamp strength" w="pwm" at="tr" v={pwm} set={setPwm} min={5} max={100} step={5} unit="%" />
          <Dial t="Water in the soil" v={wet} set={(v) => (setWet(v), say('soil ' + Math.round((v / 100) * 1023)))} min={0} max={100} unit="%" />
        </Col>
        <div data-w="serial" data-at="tr" className="tm" style={{ flex: '1 1 230px', width: 'auto', fontSize: 13, minHeight: 104 }}>
          <span className="d">soil = {raw} of 1023</span>
          {'\n'}
          {log.map((l, i) => (
            <span key={i + l} className="g">
              {l + '\n'}
            </span>
          ))}
        </div>
      </Row>
    </Col>
  )
}

function Network({ sel }: SceneProps) {
  const [run, setRun] = useState(0)
  const [trip, setTrip] = useState<string[]>([])
  const [msg, setMsg] = useState('Everything at home goes through the router.')
  const [after, setAfter] = useState('')
  const [open, setOpen] = useState(false)
  const [tun, setTun] = useState(false)
  useWhen(sel, { tunnel: () => setTun(true), portforward: () => setOpen(true) })
  const go = (t: string[], a: string, b: string) => (setTrip(t), setMsg(a), setAfter(b), setRun((r) => r + 1))
  const knock = () => (open ? go(['world>r', 'r>lap', 'lap>r', 'r>world'], 'Somebody outside is knocking...', 'The open port let them in. Your laptop answered.') : go(['world>r'], 'Somebody outside is knocking...', 'The firewall said no. Nobody inside asked for this.'))
  return (
    <Col g={16} style={wide(610)}>
      <Flow
        links={[['ph', 'r', 'wifi'], ['lap', 'r', 'packet'], ['pr', 'r'], ['r', 'world', 'bandwidth'], ['ear', 'ph', 'bluetooth', undefined, true], ...(tun ? [['lap', 'friend', 'tunnel', undefined, true] as [string, string, string, undefined, boolean]] : [])]}
        trip={trip}
        run={run}
        onDone={() => after && setMsg(after)}
        speed={480}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '26px clamp(16px, 5cqw, 30px)' }}
      >
        <Node n="ear" i={Headphones} t="Earbuds" style={{ gridArea: '1 / 1', minWidth: 0 }} />
        <Node n="ph" i={Smartphone} t="Phone" sub="1.21" style={{ gridArea: '1 / 2', minWidth: 0 }} />
        <Node n="lap" i={Laptop} t="Laptop" sub={<span data-w="localip" data-at="b"><span className="hide-s">192.168.</span>1.20</span>} style={{ gridArea: '2 / 1', minWidth: 0, padding: '12px 4px' }} />
        <Node n="pr" i={Printer} t="Printer" sub="1.40" style={{ gridArea: '3 / 2', minWidth: 0 }} />
        <Node n="r" w="router" at="t" i={Router} t="Router" sub={<span data-w="nat" data-at="b">one address for all</span>} style={{ gridArea: '2 / 3', minWidth: 0, padding: '12px 4px' }} />
        <Node n="world" i={Globe} t="Internet" sub={<span data-w="publicip" data-at="b"><span className="hide-s">203.0.</span>113.7</span>} style={{ gridArea: '2 / 4', minWidth: 0, padding: '12px 4px' }} />
        {tun && <Node n="friend" className="fadein" i={Laptop} t="Your client" style={{ gridArea: '3 / 4', minWidth: 0 }} />}
        <Node n="fw" w="firewall" at="r" i={ShieldCheck} t={open ? 'One door open' : 'Doors shut'} style={{ gridArea: '1 / 4', minWidth: 0, minHeight: 56, background: open ? 'color-mix(in oklab, var(--bad) 12%, var(--s1))' : undefined }} />
      </Flow>
      <Tx s={16} role="status" style={{ textAlign: 'center', minHeight: 24 }}>
        {msg}
      </Tx>
      <Row wrap j="center" g={8}>
        <Btn v="main" data-w="ping" data-at="t" onClick={() => go(['lap>r', 'r>pr', 'pr>r', 'r>lap'], 'Printer, are you there?', 'Yes. The answer took 4 ms.')}>
          Ping the printer
        </Btn>
        <Btn onClick={() => go(['lap>r', 'r>world', 'world>r', 'r>lap'], 'Asking a website for a page...', 'The page came back. The site saw 203.0.113.7, not your laptop.')}>Open a website</Btn>
        <Btn onClick={knock}>Knock from outside</Btn>
      </Row>
      <Row wrap j="center" g="2px 22px">
        <Tick on={open} set={setOpen} data-w="portforward" data-at="l">
          Open a door to the laptop
        </Tick>
        <Tick on={tun} set={setTun}>
          Share my local site
        </Tick>
        <Row g={7} data-w="vpn" data-at="r" style={{ fontSize: 14.5, paddingRight: 10 }}>
          <Lock size={15} /> private line to <Building2 size={15} /> work
        </Row>
      </Row>
    </Col>
  )
}

const LEAF = 'M50 8C78 14 90 40 82 64C76 82 58 92 40 88C20 84 10 64 16 44C21 27 34 13 50 8Z'
const Mark = ({ ink = '#fff', body = '#0f766e' }: { ink?: string; body?: string }) => (
  <>
    <path d={LEAF} fill={body} />
    <path d="M30 78C40 58 52 42 70 26M41 60L28 54M52 46L40 36M50 50L66 54M41 62L56 70" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
  </>
)
function Formats() {
  const [z, setZ] = useState(1)
  const [n, setN] = useState(28)
  const cv = useRef<HTMLCanvasElement>(null)
  const cj = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    for (const [c, white] of [[cv.current, false], [cj.current, true]] as const) {
      const g = c?.getContext('2d')
      if (!g) continue
      c!.width = c!.height = n
      if (white) ((g.fillStyle = '#fff'), g.fillRect(0, 0, n, n))
      g.scale(n / 100, n / 100)
      g.fillStyle = '#0f766e'
      g.fill(new Path2D(LEAF))
      g.strokeStyle = '#fff'
      g.lineWidth = 4.5
      g.lineCap = 'round'
      g.stroke(new Path2D('M30 78C40 58 52 42 70 26M41 60L28 54M52 46L40 36M50 50L66 54M41 62L56 70'))
      if (white) {
        // Squeeze the colors in blocks, the way a heavily saved photo file does.
        const d = g.getImageData(0, 0, n, n)
        for (let i = 0; i < d.data.length; i += 4) for (let j = 0; j < 3; j++) d.data[i + j] = Math.min(255, Math.round(d.data[i + j] / 34) * 34 + (((i / 4) % 7) - 3) * 3)
        g.putImageData(d, 0, 0)
      }
    }
  }, [n])
  const grid = 'repeating-conic-gradient(var(--s3) 0 25%, var(--s1) 0 50%) 0 0 / 18px 18px'
  const at: CSSProperties = { position: 'absolute', inset: 0, margin: 'auto', width: 112, height: 112, transform: `scale(${z})`, transformOrigin: '62% 42%', transition: 'transform 200ms var(--out)' }
  const tile = (w: string, name: string, sub: ReactNode, body: ReactNode, back = grid) => (
    <Col g={6}>
      <div data-w={w} data-at="tl" style={{ position: 'relative', height: 152, borderRadius: 12, overflow: 'hidden', background: back, boxShadow: '0 0 0 1px var(--line2)' }}>
        {body}
      </div>
      <b style={{ fontSize: 15, textAlign: 'center' }}>{name}</b>
      <Tx s={13.5} m style={{ textAlign: 'center' }}>
        {sub}
      </Tx>
    </Col>
  )
  const file = (w: string, name: string, body: ReactNode) => (
    <Col g={5} a="center">
      <div data-w={w} data-at="tr" style={{ width: '100%', height: 62, borderRadius: 9, background: 'var(--s1)', boxShadow: 'inset 0 0 0 1px var(--line2)', overflow: 'hidden', padding: '7px 8px', fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.45, whiteSpace: 'pre', textAlign: 'left' }}>
        {body}
      </div>
      <Tx s={13}>{name}</Tx>
    </Col>
  )
  const mid: CSSProperties = { display: 'grid', placeItems: 'center', height: '100%' }
  return (
    <Col g={14} style={wide(610)}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
        {tile('svg', 'logo.svg', <span data-w="vectorx" data-at="b">made of lines</span>, <svg viewBox="0 0 100 100" style={at}><Mark /></svg>)}
        {tile('png', 'logo.png', <span data-w="raster" data-at="b">made of {n * n} dots</span>, <canvas ref={cv} style={{ ...at, imageRendering: 'pixelated' }} />)}
        {tile('jpg', 'logo.jpg', <span data-w="transparency" data-at="b">stuck in a white box</span>, <canvas ref={cj} style={{ ...at, imageRendering: 'pixelated' }} />)}
      </div>
      <Row g={24} wrap>
        <Dial t="Zoom in" v={z} set={setZ} min={1} max={8} step={0.1} unit="x" />
        <Dial t="Dots across" w="resolution" at="r" v={n} set={setN} min={12} max={160} step={4} />
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(76px, 1fr))', gap: 9, marginTop: 4 }}>
        {file('webp', 'photo.webp', <div style={{ ...mid, fontFamily: 'var(--sans)', textAlign: 'center', lineHeight: 1.2 }}>{'30 kB\nnot 90'}</div>)}
        {file('gif', 'wave.gif', <div style={mid}><i style={{ width: 20, height: 20, borderRadius: 6, background: 'var(--c)', animation: 'beat 700ms steps(3) infinite' }} /></div>)}
        {file('mp4', 'tour.mp4', <div style={mid}><Play size={22} fill="var(--ink)" /></div>)}
        {file('csv', 'orders.csv', 'name,$\nfern,12\npalm,40')}
        {file('jsonf', 'fern.json', '{\n "$": 12\n}')}
        {file('markdown', 'guide.md', '# Care\n- water\n- **light**')}
        {file('pdf', 'bill.pdf', <div style={mid}><FileText size={26} strokeWidth={1.6} /></div>)}
      </div>
    </Col>
  )
}

type Blk = { from: string; to: string; amt: number; nonce: number }
const EASY = '00'
const line = (b: Blk) => `${b.from}>${b.to}:${b.amt}`
const seal = (i: number, b: Blk, prev: string) => sha256(`${i}|${line(b)}|${prev}|${b.nonce}`)
const mined = (i: number, b: Blk, prev: string): Blk => {
  let nonce = 0
  while (!seal(i, { ...b, nonce }, prev).startsWith(EASY)) nonce++
  return { ...b, nonce }
}
const ORIGINAL = (() => {
  const raw: [string, string, number][] = [['Mina', 'Noor', 12], ['Noor', 'Tom', 5], ['Tom', 'Mina', 3]]
  let prev = '0'.repeat(64)
  return raw.map(([from, to, amt], i) => {
    const b = mined(i, { from, to, amt, nonce: 0 }, prev)
    prev = seal(i, b, prev)
    return b
  })
})()
function Chain() {
  const [bs, setBs] = useState(ORIGINAL)
  const [busy, setBusy] = useState(-1)
  const [tries, setTries] = useState(0)
  const raf = useRef(0)
  const [peek, show] = useFlash(1400)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const view = useMemo(() => {
    let prev = '0'.repeat(64)
    let ok = true
    return bs.map((b, i) => {
      const hash = seal(i, b, prev)
      const was = prev
      ok &&= hash.startsWith(EASY)
      prev = hash
      return { hash, prev: was, ok }
    })
  }, [bs])
  const same = JSON.stringify(bs.map(line)) === JSON.stringify(ORIGINAL.map(line))
  const mine = (i: number) => {
    let nonce = 0
    setBusy(i)
    const go = () => {
      for (let k = 0; k < (calm() ? 1e5 : 9); k++, nonce++) {
        if (seal(i, { ...bs[i], nonce }, view[i].prev).startsWith(EASY)) {
          setBs(bs.map((b, j) => (j === i ? { ...b, nonce } : b)))
          setTries(nonce + 1)
          return setBusy(-1)
        }
      }
      setTries(nonce)
      raf.current = requestAnimationFrame(go)
    }
    raf.current = requestAnimationFrame(go)
  }
  const bad = view.findIndex((v) => !v.ok)
  const cut = (h: string) => h.slice(0, 10)
  return (
    <Col g={16} style={wide(610)}>
      <Row data-w="chainx" data-at="tl" g={0} wrap a="stretch" j="center" style={{ gap: '10px 0' }}>
        {bs.map((b, i) => {
          const v = view[i]
          return (
            <Row key={i} g={0} f="1 1 176px" style={{ maxWidth: 250 }}>
              {i > 0 && <i className="hide-s" style={{ width: 16, height: 5, background: v.ok ? 'var(--c)' : 'var(--bad)', flex: 'none', transition: 'background 260ms' }} />}
              <Col data-w={i === 0 ? 'blockx' : undefined} data-at="tr" p="12px 13px" g={7} f={1} style={{ borderRadius: 13, background: v.ok ? 'var(--s1)' : 'color-mix(in oklab, var(--bad) 9%, var(--s1))', boxShadow: `0 0 0 ${v.ok ? '1px var(--line2)' : '2px var(--bad)'}, var(--lift)`, transition: 'box-shadow 260ms, background 260ms', fontSize: 14 }}>
                <b>Block {i + 1}</b>
                <Row data-w={i === 0 ? 'transaction' : undefined} data-at="l" g={5} wrap>
                  {b.from} pays {b.to}
                  <input aria-label={`Amount in block ${i + 1}`} type="number" min={0} max={999} value={b.amt} onChange={(e) => setBs(bs.map((x, j) => (j === i ? { ...x, amt: Math.max(0, Math.min(999, +e.target.value || 0)) } : x)))} style={{ width: 58, height: 32, padding: '0 6px', borderRadius: 7, border: '1.5px solid var(--line2)', background: 'var(--s1)', font: '650 15px var(--sans)' }} />
                </Row>
                <div style={{ ...mono, lineHeight: 1.6 }}>
                  <div style={{ color: 'var(--ink3)' }}>before {cut(v.prev)}</div>
                  <div data-w={i === 2 ? 'hashx' : undefined} data-at="r" style={{ color: v.ok ? 'var(--ok)' : 'var(--bad)' }}>
                    print&nbsp; {cut(v.hash)}
                  </div>
                </div>
                <Btn disabled={v.ok || busy >= 0 || (bad >= 0 && bad < i)} onClick={() => mine(i)} data-w={i === 1 ? 'mining' : undefined} data-at="b" style={{ minHeight: 32, fontSize: 14, padding: '0 8px' }}>
                  {busy === i ? 'Try ' + tries : v.ok ? 'Sealed' : 'Seal it again'}
                </Btn>
              </Col>
            </Row>
          )
        })}
      </Row>
      <Tx s={15.5} role="status" style={{ textAlign: 'center', color: bad >= 0 ? 'var(--bad)' : undefined }}>
        {busy >= 0 ? 'Guessing numbers until the print starts with 00.' : bad >= 0 ? `Block ${bad + 1} no longer matches its seal, so every block after it breaks too.` : same ? 'Change any amount and watch.' : 'Your copy holds together again. The others still have the old one.'}
      </Tx>
      <Row wrap g={18} a="stretch">
        <Col data-w="consensus" data-at="tl" f="1 1 250px" g={7} p="11px 14px" style={{ borderRadius: 12, background: 'var(--s2)' }}>
          <Row g={9}>
            {['You', 'Ana', 'Ben', 'Cy'].map((n, i) => (
              <Col key={n} g={2} a="center" f={1} style={{ fontSize: 13 }}>
                <span data-w={i === 3 ? 'node' : undefined} data-at="r" style={{ position: 'relative' }}>
                  <Server size={25} strokeWidth={1.7} />
                </span>
                {n}
                {!i && !same ? <X size={16} strokeWidth={3} color="var(--bad)" /> : <Check size={16} strokeWidth={3} color="var(--ok)" />}
              </Col>
            ))}
          </Row>
          <Tx s={13.5}>{same ? '4 of 4 have the same list.' : '3 of 4 disagree with you, so your version is ignored.'}</Tx>
        </Col>
        <Col f="1 1 250px" g={8} style={{ fontSize: 14 }}>
          <Row j="space-between">
            <Row g={7} data-w="wallet" data-at="r">
              <Wallet size={17} /> Mina's keys
            </Row>
            <button type="button" data-w="privatekey" data-at="t" onClick={show} style={{ ...mono, color: 'var(--ink2)' }}>
              {peek ? 'never show this' : '••••••••••••'}
            </button>
          </Row>
          <Row j="space-between">
            <span data-w="gas" data-at="r">Fee for this payment</span> <b>0.02</b>
          </Row>
          <Row j="space-between">
            <Row g={7} data-w="smartcontract" data-at="r">
              <FileCode size={16} /> if both agree, pay
            </Row>
          </Row>
          <Row j="space-between">
            <Row g={7} data-w="ledger" data-at="r">
              <Table2 size={16} /> The full list, 3 lines
            </Row>
            <Lock size={16} data-w="immutable" data-at="l" />
          </Row>
        </Col>
      </Row>
      {!same && (
        <Btn onClick={() => (cancelAnimationFrame(raf.current), setBusy(-1), setBs(ORIGINAL))} style={{ alignSelf: 'center' }}>
          Put it back
        </Btn>
      )}
    </Col>
  )
}
export default { circuit: Circuit, network: Network, formats: Formats, chain: Chain }
