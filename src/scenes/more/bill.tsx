import { useState, type CSSProperties, type ReactNode } from 'react'
import { Bell, Power, Truck } from 'lucide-react'
import { Btn, Bx, Col, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** Made-up round prices: what each person uses in a month, how much is free, and the price of one unit after that. */
const LINES = {
  calls: { t: 'Code runs', each: 0.0003, free: 1, price: 2, unit: 'million' },
  files: { t: 'Photos kept', each: 0.02, free: 5, price: 0.1, unit: 'GB' },
  out: { t: 'Photos sent out', each: 0.2, free: 100, price: 0.1, unit: 'GB' },
}
type Key = keyof typeof LINES
const FITS = 20000
const cash = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const amount = (n: number) => (n < 10 ? +n.toFixed(n < 1 ? 2 : 1) : Math.round(n)).toLocaleString('en-US')
const rule: CSSProperties = { borderTop: '1.5px dashed var(--line2)' }

export default function Bill({ sel }: SceneProps) {
  const [pos, setPos] = useState(3.5)
  const [small, setSmall] = useState(false)
  const [year, setYear] = useState(false)
  const [alarm, setAlarm] = useState<'50' | '200' | '1000'>('50')
  const [cap, setCap] = useState(false)
  const [move, setMove] = useState(false)
  const raw = 10 ** pos
  const people = +raw.toPrecision(2)
  useWhen(sel, { overage: () => use('out') > LINES.out.free || (setSmall(false), setPos(3.5)) })
  const use = (k: Key) => people * LINES[k].each * (k === 'out' && small ? 0.2 : 1)
  const cost = (k: Key) => Math.max(0, use(k) - LINES[k].free) * LINES[k].price
  const servers = Math.ceil(people / FITS)
  const rent = servers * 730 * (year ? 0.06 : 0.1)
  const idle = 1 - people / (servers * FITS)
  const full = rent + cost('calls') + cost('files') + cost('out')
  const off = cap && full > 200
  const total = off ? 200 : full
  const rang = full > +alarm
  const line = (k: Key, w: string) => {
    const L = LINES[k]
    const u = use(k)
    const free = u <= L.free ? u / L.free : L.free / u
    return (
      <div style={{ padding: '8px 0', ...rule }}>
        <Row j="space-between" style={{ fontSize: 14.5 }}>
          <span data-w={w} data-at="r"><b>{L.t}</b> <Tx m s={13}>{amount(u)} {L.unit}</Tx></span>
          <b style={{ fontVariantNumeric: 'tabular-nums' }}>{cost(k) ? cash(cost(k)) : 'free'}</b>
        </Row>
        <div style={{ position: 'relative', display: 'flex', height: 14, marginTop: 5, borderRadius: 4, overflow: 'hidden', background: 'var(--s3)' }}>
          <i data-w={k === 'calls' ? 'freetier' : undefined} data-at="b" style={{ width: `${free * 100}%`, background: 'color-mix(in oklab, var(--ok) 55%, var(--s1))' }} />
          {u > L.free && <i data-w={k === 'out' ? 'overage' : undefined} data-at="b" style={{ flex: 1, background: 'var(--c)' }} />}
        </div>
      </div>
    )
  }
  const note = (I: typeof Bell, w: string, on: boolean, text: ReactNode, ctl: ReactNode) => (
    <Col g={5}>
      <div data-w={w} data-at="tl" style={{ paddingTop: 2 }}>{ctl}</div>
      <Row g={7} a="flex-start" style={{ height: 38, fontSize: 13.5, lineHeight: 1.35, color: on ? 'var(--bad)' : 'var(--ink3)' }}><I size={16} style={{ flex: 'none', marginTop: 1 }} /><span>{text}</span></Row>
    </Col>
  )
  return (
    <Col g={14} style={{ width: 'min(100%, 600px)' }}>
      <label className="dial">
        <span>People using the app each month <b>{people.toLocaleString('en-US')}</b></span>
        <input type="range" min={1} max={5.3} step={0.05} value={pos} style={{ '--f': `${((pos - 1) / 4.3) * 100}%` } as CSSProperties} onChange={(e) => setPos(+e.target.value)} />
      </label>
      <Row wrap g={18} a="stretch">
        <Bx f="1.35 1 300px" p="14px 18px 12px" g={0} style={{ borderRadius: 6 }}>
          <Row j="space-between" a="flex-end" style={{ paddingBottom: 10 }}>
            <Col data-w="usage" data-at="tr" g={2} style={{ paddingRight: 14 }}><Tx m s={13}>This month</Tx><b style={{ font: '700 34px/1 var(--display)', letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{cash(total)}</b></Col>
            <Col data-w="costperuser" data-at="t" g={2} a="flex-end"><Tx m s={13}>each person</Tx><b style={{ fontSize: 17, fontVariantNumeric: 'tabular-nums' }}>{total / people < 0.01 ? 'under $0.01' : cash(total / people)}</b></Col>
          </Row>
          {line('calls', 'invocation')}
          {line('files', 'storagecost')}
          {line('out', 'egress')}
          <div style={{ padding: '8px 0', ...rule }}>
            <Row j="space-between" style={{ fontSize: 14.5 }}><span><b>{servers === 1 ? '1 server' : servers + ' servers'}</b> <Tx m s={13} data-w={year ? undefined : 'ondemand'} data-at="r">{year ? '$0.06' : '$0.10'} an hour</Tx></span><b style={{ fontVariantNumeric: 'tabular-nums' }}>{cash(rent)}</b></Row>
            <div data-w="idle" data-at="r" style={{ position: 'relative', height: 20, marginTop: 5, borderRadius: 4, overflow: 'hidden', background: 'var(--s2)', fontSize: 13, lineHeight: '20px', textAlign: 'right', paddingRight: 14, color: 'var(--ink2)' }}><i style={{ position: 'absolute', inset: 0, background: 'var(--c)', transformOrigin: 'left', transform: `scaleX(${1 - idle})` }} /><span style={{ position: 'relative', background: 'var(--s2)', padding: '0 5px', borderRadius: 4 }}>{cash(rent * idle)} for waiting</span></div>
          </div>
          <Tx m s={13} style={{ paddingTop: 8, ...rule }}>Example prices, made up and round.</Tx>
        </Bx>
        <Col f="1 1 215px" g={10}>
          <Tick on={year} set={setYear} data-w="reserved" data-at="r">Promise a whole year</Tick>
          <Tick on={small} set={setSmall}>Send smaller photos</Tick>
          {note(Bell, 'budgetalert', rang, rang ? `Email sent: you passed $${alarm}. It keeps running.` : `Quiet. You are below $${alarm}.`, <Row g={8}><Tx s={14}>Warn at</Tx><Pick v={alarm} set={setAlarm} of={{ '50': '$50', '200': '$200', '1000': '$1000' }} /></Row>)}
          {note(Power, 'spendcap', off, off ? 'The app is switched off until next month.' : cap ? 'Still on. It stops at $200.' : 'No limit. The bill can grow and grow.', <Tick on={cap} set={setCap}>Never go over $200</Tick>)}
          <Btn data-w="lockin" data-at="tr" onClick={() => setMove(!move)} style={{ marginTop: 'auto' }}><Truck size={16} /> Move somewhere else</Btn>
          <Tx s={13.5} role="status" style={{ height: 56 }}>{move ? `${cash(use('files') * 0.1)} to copy the photos out. Login and queue only work here: about 3 weeks to rebuild.` : 'How hard would it be to leave? Press to find out.'}</Tx>
        </Col>
      </Row>
    </Col>
  )
}
