import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Archive, HardDrive, Hammer, Play, Upload } from 'lucide-react'
import { calm } from '../../lib'
import { Av, Btn, Bx, Col, Pick, Row, Src, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 13 }
const FILES = {
  Dockerfile: `<<baseimage@r|FROM node:24-slim>>
COPY package.json ./
RUN npm ci
COPY . .
CMD ["node", "shop.js"]`,
  'compose.yaml': `services:
  shop:
    image: fern/shop:14
    ports: ["8080:3000"]
    volumes: ["orders:/data"]
  cache:
    image: redis:8`,
}
const LAYERS: [string, number][] = [['Linux and Node', 6], ['list of packages', 0.1], ['the packages', 14], ['your code', 0.4]]
type Slot = 'up' | 'down' | 'off'
type Dirt = 'none' | 'code' | 'package'

/** Opens the right state when a word is picked from the list, but never undoes what a press inside the scene just did. */
function usePicked(sel: string | null, map: Record<string, () => void>) {
  const mine = useRef(-1e9)
  const now = () => void (mine.current = performance.now())
  useWhen(sel, Object.fromEntries(Object.entries(map).map(([k, f]) => [k, () => performance.now() - mine.current > 300 && f()])))
  return { onPointerUpCapture: now, onClickCapture: now }
}

export default function Containers({ sel }: SceneProps) {
  const [tab, setTab] = useState<keyof typeof FILES>('Dockerfile')
  const [dirt, setDirt] = useState<Dirt>('code')
  const [built, setBuilt] = useState({ tag: 14, from: 3, n: 4 })
  const [slots, setSlots] = useState<Slot[]>(['up', 'off', 'off'])
  const [keep, setKeep] = useState(false)
  const [shelf, setShelf] = useState(13)
  const [orders, setOrders] = useState(12)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => void timers.current.push(window.setTimeout(f, calm() ? 0 : ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const all = (n: number) => setSlots([0, 1, 2].map((i) => (i < n ? 'up' : 'off')) as Slot[])
  const build = () => {
    const from = { none: 4, package: 1, code: 3 }[dirt]
    const tag = built.tag + +(dirt !== 'none')
    setBuilt({ tag, from, n: from })
    for (let i = from; i < 4; i++) later(() => setBuilt({ tag, from, n: i + 1 }), 420 * (i - from + 1))
    setDirt('none')
  }
  const crash = (i: number) => {
    const to = slots[i] === 'up' ? 'down' : 'up'
    setSlots(slots.map((s, k) => (k === i ? to : s)))
    if (keep && to === 'down') later(() => setSlots((s) => s.map((x, k) => (k === i ? 'up' : x))), 900)
  }
  const swarm = (on: boolean) => (setKeep(on), on && all(3))
  const own = usePicked(sel, {
    dockerfile: () => setTab('Dockerfile'), baseimage: () => setTab('Dockerfile'), compose: () => setTab('compose.yaml'),
    pod: () => keep || swarm(true), replica: () => slots[1] !== 'off' || all(3), containerc: () => slots[0] !== 'off' || all(1),
    layercache: () => built.from > 2 || setBuilt({ ...built, from: 3 }),
  })
  const done = built.n === 4
  return (
    <Col {...own} g={9} style={{ width: 'min(100%, 610px)' }}>
      <Row wrap g={8}>
        <Btn v="main" onClick={build} disabled={!done}><Hammer size={16} /> Build</Btn>
        <Btn onClick={() => (setKeep(false), all(1))} disabled={!done}><Play size={15} /> Run</Btn>
        <Btn onClick={() => all(3)} disabled={!done}>Run three</Btn>
        <Tick on={keep} set={swarm} data-w="orchestrator" data-at="r" style={{ marginLeft: 6 }}>Keep three alive</Tick>
      </Row>
      <Row wrap g={12} a="stretch">
        <Col f="1 1 290px" g={8}>
          <Row j="space-between"><Pick v={tab} set={setTab} of={{ Dockerfile: 'Recipe', 'compose.yaml': 'Start list' }} /><Tx mono m s={13}>{tab}</Tx></Row>
          <Src key={tab} t={FILES[tab]} plain data-w={tab === 'Dockerfile' ? 'dockerfile' : 'compose'} data-at="br" style={{ height: 154, padding: '10px 15px', fontSize: 13, lineHeight: '19px' }} />
        </Col>
        <Col f="1 1 270px" g={8}>
          <Row g={4} style={{ height: 38 }}>
            <Tx m s={13} style={{ marginRight: 4 }}>What changed?</Tx>
            {(['code', 'package'] as Dirt[]).map((d) => (
              <button key={d} type="button" className="chip" aria-pressed={dirt === d} onClick={() => setDirt(dirt === d ? 'none' : d)}>{d === 'code' ? 'My code' : 'A package'}</button>
            ))}
          </Row>
          <Col data-w="imagec" data-at="tl" g={3} p={9} style={{ height: 154, borderRadius: 13, border: '2.5px solid color-mix(in oklab, var(--c) 78%, var(--ink))', background: 'color-mix(in oklab, var(--c) 9%, var(--s1))' }}>
            <div style={{ ...mono, fontWeight: 650, height: 22, paddingLeft: 8 }}>fern/shop<span data-w="tagc" data-at="r">:{built.tag}</span></div>
            {[3, 2, 1, 0].map((i) => (
              <Row key={i} data-w={i === 3 ? 'layer' : i === 2 && built.from > 2 ? 'layercache' : undefined} data-at="r" j="space-between" p="0 14px 0 10px" style={{ flex: 1, borderRadius: 6, fontSize: 13, background: `color-mix(in oklab, var(--c) ${58 - i * 11}%, var(--s1))`, opacity: i < built.n ? 1 : 0, transform: i < built.n ? 'none' : 'translateY(-14px)', transition: i < built.n ? 'opacity 260ms, transform 300ms var(--out)' : 'none' }}>
                {LAYERS[i][0]}
                <span>{i < built.from ? 'reused' : `built in ${LAYERS[i][1]} s`}</span>
              </Row>
            ))}
          </Col>
        </Col>
      </Row>
      <Bx p={10} g={8}>
        <Row g={8} a="stretch">
          {slots.map((s, i) => (
            <Col key={i} f={1} g={4} p={5} data-w={keep && i === 0 ? 'pod' : undefined} data-at="tl" style={{ borderRadius: 13, border: '2px dashed ' + (keep ? 'var(--ct)' : 'var(--line)'), transition: 'border-color 200ms' }}>
              <button type="button" onClick={() => crash(i)} disabled={s === 'off'} data-w={s !== 'off' ? (i === 0 ? 'containerc' : i === 1 ? 'replica' : undefined) : undefined} data-at="tr" style={{ height: 50, borderRadius: 8, fontSize: 13, lineHeight: 1.3, color: s === 'up' ? 'var(--ci)' : s === 'down' ? 'var(--bad)' : 'var(--ink3)', background: s === 'up' ? 'var(--c)' : 'var(--s2)', opacity: s === 'off' ? 0.7 : 1, transition: 'opacity 200ms' }}>
                <b>{s === 'off' ? 'empty' : 'shop'}</b><br />{s === 'up' ? 'press to crash' : s === 'down' ? (keep ? 'replacing it' : 'press to start') : 'not running'}
              </button>
              <span style={{ textAlign: 'center' }}><Tx mono s={13} m={s !== 'up'} data-w={i === 0 ? 'portmap' : undefined} data-at="b"><span className="hide-s">door </span>{8080 + i} : 3000</Tx></span>
            </Col>
          ))}
        </Row>
        <Row j="space-between" g={10}>
          <Row data-w="volume" data-at="r" g={7} style={{ fontSize: 14 }}><HardDrive size={17} color="var(--ct)" /> <span><b>{orders}</b> orders, kept outside</span></Row>
          <Btn disabled={!slots.includes('up')} onClick={() => setOrders(orders + 1)} style={{ minHeight: 30, padding: '0 11px', fontSize: 14 }}>Sell a fern</Btn>
        </Row>
      </Bx>
      <Row wrap g="8px 14px" j="space-between">
        <Row g={8}>
          <Row data-w="registry" data-at="t" g={5} style={{ ...mono, height: 34 }}>
            <Archive size={17} color="var(--ct)" />
            {[2, 1, 0].map((k) => <span key={k} style={{ padding: '3px 7px', borderRadius: 5, background: 'var(--s3)' }}>:{shelf - k}</span>)}
          </Row>
          <Btn onClick={() => setShelf(built.tag)} disabled={!done || shelf === built.tag} aria-label="Send the image to the shelf" style={{ minHeight: 34, padding: '0 11px', fontSize: 14 }}><Upload size={14} /> Share :{built.tag}</Btn>
        </Row>
        <Row data-w="mymachine" data-at="t" g={8} style={{ flex: '1 1 250px', maxWidth: 296, height: 40, fontSize: 13.5, lineHeight: 1.3 }}>
          <Av t="M" s={30} /> <span role="status">{shelf === built.tag ? `I got shop:${built.tag}. It runs here too!` : 'Your code crashes for me. I have an older Node.'}</span>
        </Row>
      </Row>
    </Col>
  )
}
