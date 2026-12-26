import { useState, type CSSProperties } from 'react'
import { Cable, Gauge, HardDrive, Image, Monitor, Thermometer, Video } from 'lucide-react'
import { Dial, Col, Flow, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** What each app asks for: gigabytes to load, sums for the processor, pictures for the graphics card. */
const APPS = [
  { t: 'Photos', n: 'photos', gb: 2, sums: 4, draw: 1, k: 78 },
  { t: 'The video', n: 'a video', gb: 1, sums: 60, draw: 2, k: 56 },
  { t: 'The game', n: 'a game', gb: 3, sums: 6, draw: 30, k: 36 },
  { t: '40 web pages', n: '40 web pages', gb: 4, sums: 8, draw: 1, k: 20 },
]
const ROOM = 8
const shade = (k: number) => `color-mix(in oklab, var(--c) ${k}%, var(--s1))`
const box: CSSProperties = { alignItems: 'stretch', textAlign: 'left', padding: '9px 10px', gap: 6, minWidth: 0, minHeight: 124, borderRadius: 11, justifyContent: 'flex-start' }

export default function Computer({ sel }: SceneProps) {
  const [open, setOpen] = useState<number[]>([])
  const [last, setLast] = useState<number | null>(null)
  const [ghz, setGhz] = useState(4)
  const [run, setRun] = useState(0)
  const [at, setAt] = useState(9)
  const [parked, setParked] = useState(false)
  const blocks = open.flatMap((i) => Array.from({ length: APPS[i].gb }, () => APPS[i].k))
  const over = Math.max(0, blocks.length + 1 - ROOM)
  const app = last === null ? APPS[0] : APPS[last]
  const hot = app.sums > 20 && last !== null && ghz > 3.5
  const speed = hot ? 3.5 : ghz
  const press = (i: number) => {
    if (open.includes(i)) return (setOpen(open.filter((x) => x !== i)), setLast(null), setAt(9))
    const full = blocks.length + 1 + APPS[i].gb > ROOM
    setParked(full)
    setOpen([...open, i])
    setLast(i)
    setRun(run + 1)
  }
  useWhen(sel, { swap: () => over || (setOpen([0, 2, 3]), setLast(3), setParked(true)), bottleneck: () => last !== null || (setOpen([0]), setLast(0)) })
  const trip = [...(parked ? ['ram>ssd'] : []), 'ssd>ram', 'ram>cpu', 'cpu>gpu', 'gpu>scr']
  const step = at < trip.length ? trip[at] : ''
  const time = { disk: app.gb / 2.5 + (parked ? over * 0.8 : 0), chip: app.sums / (speed * 4), draw: app.draw / 20 }
  const total = time.disk + time.chip + time.draw
  const [slow] = (Object.keys(time) as (keyof typeof time)[]).sort((a, b) => time[b] - time[a])
  const NAME = { disk: 'the disk', chip: 'the processor', draw: 'the graphics card' }
  const tell: Record<string, string> = {
    'ram>ssd': 'The desk is full. Older things get parked on the disk.', 'ssd>ram': `${app.t}: ${app.gb} GB comes from the disk to the desk.`, 'ram>cpu': 'The processor takes what it needs, bit by bit.', 'cpu>gpu': 'It tells the graphics card what to draw.', 'gpu>scr': 'Every dot goes to the screen.',
    '': last === null ? 'Open an app and follow the square.' : `${total.toFixed(1)} seconds. It mostly waited for ${NAME[slow]}.`,
  }
  const lit = (n: string) => (step.endsWith(n) || step.startsWith(n + '>') ? '' : undefined)
  const head = (t: string, r?: string) => <Row j="space-between" g={4}><b style={{ fontSize: 14 }}>{t}</b><Tx m s={13}>{r}</Tx></Row>
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={7} role="group" aria-label="Apps">
        {APPS.map((a, i) => <button key={a.t} type="button" className={'b ' + (open.includes(i) ? 'main' : 'quiet')} aria-pressed={open.includes(i)} onClick={() => press(i)} style={{ flex: '1 1 130px', padding: '0 8px' }}>{open.includes(i) ? 'Close' : i === 1 ? 'Save' : 'Open'} {a.n}</button>)}
      </Row>
      <Row data-w="os" data-at="tr" j="space-between" p="0 13px" style={{ height: 36, borderRadius: 10, background: 'var(--ink)', color: 'var(--bg)', fontSize: 14 }}>
        <span role="status">{tell[step]}</span><span className="hide-s" style={{ opacity: 0.7, fontSize: 13 }}>{open.length ? `shared by ${open.length + 1} programs` : 'all quiet'}</span>
      </Row>
      <Flow data-w="motherboard" data-at="bl" links={[['ssd', 'ram'], ['ram', 'cpu'], ['cpu', 'gpu'], ['gpu', 'scr']]} trip={trip} run={run} onStep={setAt} speed={650} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '24px clamp(14px, 6cqw, 44px)', alignItems: 'stretch', padding: 'clamp(9px, 3cqw, 18px)', borderRadius: 16, background: 'color-mix(in oklab, var(--c) 24%, var(--s1))' }}>
        <div className="node" data-n="ssd" data-w="ssd" data-at="tl" data-on={lit('ssd')} style={box}>
          {head('Disk')}
          <HardDrive size={24} />
          <Tx m s={13}>keeps files</Tx>
          <Row data-w="swap" data-at="b" g={3} style={{ marginTop: 'auto', height: 22 }}>{[0, 1, 2].map((i) => <i key={i} style={{ flex: 1, height: 16, borderRadius: 4, background: i < over ? shade(20) : 'var(--s2)', boxShadow: `inset 0 0 0 1.5px ${i < over ? 'var(--bad)' : 'var(--line)'}`, transition: 'background 240ms' }} />)}</Row>
        </div>
        <div className="node" data-n="ram" data-w="ram" data-at="t" data-on={lit('ram')} style={box}>
          {head('Desk', `${Math.min(ROOM, blocks.length + 1)}/8`)}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>{Array.from({ length: ROOM }, (_, i) => { const k = i ? blocks[i - 1 + over] : -1; return <i key={i} style={{ borderRadius: 4, background: k === -1 ? 'var(--ink3)' : k ? shade(k) : 'var(--s2)', transition: 'background 240ms' }} /> })}</div>
        </div>
        <div className="node" data-n="cpu" data-w="cpu" data-at="tr" data-on={lit('cpu')} style={box}>
          {head('Brain')}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>{[0, 1, 2, 3].map((i) => <i key={i} data-w={i ? undefined : 'core'} data-at="l" style={{ borderRadius: 5, background: step.includes('cpu') && (i < 1 || app.sums > 20) ? 'var(--c)' : 'var(--s3)', transition: 'background 160ms' }} />)}</div>
          <i data-w="cpucache" data-at="r" style={{ height: 13, borderRadius: 4, background: step.includes('cpu') ? shade(60) : shade(22), transition: 'background 160ms' }} />
          <Row data-w="throttling" data-at="b" g={3} style={{ fontSize: 13, color: hot ? 'var(--bad)' : 'var(--ink2)', whiteSpace: 'nowrap' }}><Thermometer size={14} color="currentColor" />{hot ? '95° slowed' : Math.round(34 + ghz * 5 + (last !== null ? app.sums / 4 : 0)) + '°'}</Row>
        </div>
        <div className="node" data-w="psu" data-at="bl" style={{ ...box, minHeight: 92 }}>
          {head('Power')}<Cable size={24} /><Tx m s={13} style={{ marginTop: 'auto' }}>{Math.round(40 + ghz * 12 + (last === null ? 0 : app.sums + app.draw * 5))} watts</Tx>
        </div>
        <div className="node" data-n="scr" style={{ ...box, minHeight: 92 }}>
          {head('Screen')}<div style={{ flex: 1, display: 'grid', placeItems: 'center', borderRadius: 6, background: 'var(--s2)', color: 'var(--ct)' }}>{last === null || step ? <Monitor size={24} /> : last === 0 ? <Image size={28} /> : last === 1 ? <Video size={28} /> : last === 2 ? <Gauge size={28} /> : <Tx s={13}>40 pages</Tx>}</div>
        </div>
        <div className="node" data-n="gpu" data-w="gpu" data-at="r" data-on={lit('gpu')} style={{ ...box, minHeight: 92 }}>
          {head('Pictures')}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 2, minHeight: 20 }}>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ borderRadius: 2, background: step.includes('gpu') ? 'var(--c)' : 'var(--s3)', transition: 'background 160ms' }} />)}</div>
          <span><Tx m s={13} data-w="driver" data-at="b">driver 27.1</Tx></span>
        </div>
      </Flow>
      <Row wrap g="6px 22px" a="flex-end">
        <Row f="1 1 190px"><Dial w="clockspeed" at="tr" t="Ticks a second" unit=" billion" v={ghz} set={setGhz} min={2} max={5} step={0.5} /></Row>
        <Col f="1.3 1 262px" g={3}>
          <Tx s={13} m>Where the time went</Tx>
          <div style={{ display: 'flex', gap: 3, height: 25 }}>
            {(['disk', 'chip', 'draw'] as const).map((k) => <div key={k} data-w={last !== null && k === slow ? 'bottleneck' : undefined} data-at="t" style={{ flex: `${last === null ? 1 : Math.max(0.09, time[k] / total)} 1 0`, minWidth: 0, borderRadius: 6, overflow: 'hidden', whiteSpace: 'nowrap', padding: '0 8px', fontSize: 13, lineHeight: '25px', fontWeight: 600, background: last !== null && k === slow ? 'var(--c)' : 'var(--s3)', color: last !== null && k === slow ? 'var(--ci)' : 'var(--ink2)' }}>{last === null ? { disk: 'disk', chip: 'brain', draw: 'pictures' }[k] : k === slow ? `${{ disk: 'disk', chip: 'brain', draw: 'pictures' }[k]} ${time[k].toFixed(1)} s` : ''}</div>)}
          </div>
        </Col>
      </Row>
    </Col>
  )
}
