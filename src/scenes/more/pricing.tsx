import { useState, type ReactNode } from 'react'
import { Col, Dial, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

// A made up booking app for cooking classes, and its three customers.
const WHO = [
  { n: 'Ana', seats: 1, use: 40 },
  { n: "Bo's Kitchen", seats: 5, use: 300 },
  { n: 'Cedar School', seats: 24, use: 2500 },
]
type Model = 'flat' | 'seat' | 'use' | 'tier' | 'free' | 'once'
const TIERS = [['School', 149, 'up to 40 teachers'], ['Team', 39, 'up to 6 teachers'], ['Solo', 9, '1 teacher']] as const
const COST: Record<Model, (seats: number, use: number) => number> = {
  flat: () => 20,
  seat: (s) => s * 8,
  use: (_, u) => 5 + Math.max(0, u - 100) * 0.05,
  tier: (s) => (s > 6 ? 149 : s > 1 ? 39 : 9),
  free: (s) => (s > 1 ? 30 : 0),
  once: () => 120,
}
const usd = (n: number) => '$' + (n % 1 ? n.toFixed(2) : n.toLocaleString('en-US'))

export default function Pricing({ sel }: SceneProps) {
  const [m, setM] = useState<Model>('tier')
  const [year, setYear] = useState(false)
  const [up, setUp] = useState(false)
  const [day, setDay] = useState(13)
  useWhen(sel, { overage: () => setM('use'), anchorprice: () => setM('tier') })
  const f = (n: number, old = false) => Math.round(n * (up && !old ? 1.25 : 1) * (year && m !== 'once' ? 10 / 12 : 1) * 100) / 100
  const pays = WHO.map((w, i) => f(COST[m](w.seats, w.use), i === 0))
  const sum = pays.reduce((a, b) => a + b, 0)
  const top = Math.max(...pays)
  const per = m === 'once' ? 'once' : 'a month'
  const tag = (p: number, t: ReactNode, big = true) => <Row g={9} wrap a="baseline"><b style={{ font: `700 ${big ? 30 : 23}px/1 var(--display)`, letterSpacing: '-.03em' }}>{usd(f(p))}</b><Tx>{t}</Tx></Row>
  const signs: Record<Model, ReactNode> = {
    flat: tag(20, 'a month. Everyone pays the same.'),
    seat: tag(8, 'a month for each teacher.'),
    use: <Col g={5}>{tag(5, 'a month, with 100 bookings included.')}<Tx data-w="overage" data-at="r" style={{ alignSelf: 'flex-start' }}>After that, {usd(f(0.05))} for every extra booking.</Tx></Col>,
    tier: (
      <Row g={8} a="stretch">
        {TIERS.map(([n, p, s], i) => (
          <Col key={n} data-w={i ? undefined : 'anchorprice'} data-at="tl" f="1 1 0" g={2} style={{ paddingLeft: i ? 12 : 0, borderLeft: i ? '1px solid var(--line2)' : undefined }}>
            <Tx b>{n}</Tx><b style={{ font: '700 23px/1.1 var(--display)', letterSpacing: '-.03em' }}>{usd(f(p))}</b><Tx m s={13}>{s}</Tx>
          </Col>
        ))}
      </Row>
    ),
    free: tag(0, <>for one teacher, forever. <b>{usd(f(30))}</b> a month for more.</>),
    once: tag(120, 'once. It is yours, and nothing after that.'),
  }
  const pick = (k: Model, w: string, t: string) => <button type="button" data-w={w} data-at="t" aria-pressed={m === k} onClick={() => setM(k)} style={{ flex: '1 0 auto', padding: '0 9px' }}>{t}</button>
  const left = 31 - day
  return (
    <Col g={10} style={{ width: 'min(100%, 600px)' }}>
      <div className="pick" role="group">
        {pick('flat', 'flatrate', 'One price')}{pick('tier', 'pricetiers', 'Three plans')}{pick('seat', 'perseat', 'Per person')}{pick('use', 'usagebased', 'Per booking')}{pick('free', 'freemium', 'Free start')}{pick('once', 'onetime', 'Pay once')}
      </div>
      <Col j="center" style={{ minHeight: 74 }}>{signs[m]}</Col>
      <Col g={0} style={{ borderTop: '1px solid var(--line2)' }}>
        {WHO.map((w, i) => (
          <div key={w.n} style={{ display: 'grid', gridTemplateColumns: 'clamp(158px, 31cqw, 190px) 1fr 64px', gap: 10, alignItems: 'center', height: 44, borderBottom: '1px solid var(--line)' }}>
            <span style={{ lineHeight: 1.25, fontSize: 14.5 }}><b>{w.n}</b><Tx m s={13} style={{ display: 'block', whiteSpace: 'nowrap' }}>{w.seats} {w.seats > 1 ? 'people' : 'person'}, {w.use.toLocaleString('en-US')} bookings</Tx></span>
            <i style={{ height: 16, borderRadius: 5, background: 'var(--s2)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', background: 'var(--c)', borderRadius: 5, transformOrigin: '0 0', transform: `scaleX(${top ? pays[i] / top : 0})`, transition: 'transform 380ms var(--out)' }} /></i>
            <b style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{pays[i] ? usd(pays[i]) : 'free'}</b>
          </div>
        ))}
        <Row wrap j="space-between" g="0 16px" style={{ minHeight: 38 }}>
          <Tx s={15}>You earn <b>{usd(Math.round(sum * 100) / 100)}</b> {per}</Tx>
          <Tx s={15} data-w="arpu" data-at="l"><b>{usd(Math.round((sum / 3) * 100) / 100)}</b> for each customer</Tx>
        </Row>
      </Col>
      <Row wrap g="4px 24px">
        <Tick on={year} set={setYear} data-w="annualdiscount" data-at="r">Pay by the year, 2 months free</Tick>
        <Tick on={up} set={setUp} data-w="grandfathering" data-at="r">Prices up 25%, not for Ana</Tick>
      </Row>
      <Col g={6}>
        <Row wrap g="2px 20px" a="flex-end">
          <div style={{ flex: '1 1 210px' }}><Dial t="Ana moves from Solo to Team on" v={day} set={setDay} min={2} max={30} unit="th" /></div>
          <Tx data-w="proration" data-at="tr" style={{ flex: '1 1 270px' }}>{left} of 30 days left, so {left} of the $30 extra: <b>{usd(left)}</b></Tx>
        </Row>
        <div style={{ display: 'flex', gap: 2, height: 24 }} role="img" aria-label="Thirty days of the month, then seven extra days">
          {Array.from({ length: 30 }, (_, i) => <i key={i} style={{ flex: 1, borderRadius: 3, background: i + 1 < day ? 'color-mix(in oklab, var(--c) 28%, var(--s1))' : 'var(--c)', transition: 'background 160ms' }} />)}
          <div data-w="graceperiod" data-at="t" style={{ flex: '7 7 12px', display: 'flex', gap: 2, marginLeft: 4 }}>{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ flex: 1, borderRadius: 3, boxShadow: 'inset 0 0 0 2px var(--bad)' }} />)}</div>
        </div>
        <Row j="space-between" style={{ fontSize: 13, color: 'var(--ink3)' }}><span>Day 1</span><span>Card fails, 7 more days</span></Row>
      </Col>
    </Col>
  )
}
