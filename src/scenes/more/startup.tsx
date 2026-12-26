import { useState } from 'react'
import { Shuffle } from 'lucide-react'
import { Btn, Bx, Col, Dial, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const MONTHS = 36
const [W, H] = [580, 100]
const k = (n: number) => (Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(n % 1000 ? 1 : 0)}M` : `$${Math.round(n)}K`)

export default function Startup({ sel }: SceneProps) {
  const [seed, setSeed] = useState(true)
  const [costs, setCosts] = useState(40)
  const [income, setIncome] = useState(6)
  const [grow, setGrow] = useState(4)
  const [turn, setTurn] = useState(false)
  const [worth, setWorth] = useState(2)
  const [worked, setWorked] = useState(18)
  const [slide, setSlide] = useState(0)
  useWhen(sel, { breakeven: () => (setGrow((g) => Math.max(g, 12)), setSeed(true)), dilution: () => setSeed(true), pmf: () => setSlide(0), moat: () => setSlide(1) })
  // All money is in thousands of dollars. A change of plan in month 6 loses most customers, then grows faster.
  const start = seed ? 560 : 60
  const cash = [start]
  const earn = [income]
  for (let m = 1; m <= MONTHS; m++) {
    earn.push(turn && m === 6 ? earn[m - 1] * 0.4 : earn[m - 1] * (1 + (grow + (turn && m > 6 ? 22 : 0)) / 100))
    cash.push(cash[m - 1] + earn[m - 1] - costs)
  }
  const out = cash.findIndex((c) => c < 0)
  const last = out < 0 ? MONTHS : out - 1 + cash[out - 1] / (cash[out - 1] - cash[out])
  const even = earn.findIndex((e) => e >= costs)
  const x = (m: number) => (m / MONTHS) * W
  const y = (c: number) => H - Math.max(0, Math.min(1, c / (start * 1.12))) * H
  const seen = cash.slice(0, out < 0 ? undefined : out)
  const top = seen.map((c, m) => `${m ? 'L' : 'M'}${x(m)} ${y(c)}`).join('') + (out < 0 ? '' : `L${x(last)} ${H}`)
  const sold = seed ? 500 / (worth * 1000 + 500) : 0
  const own = [['You', 50], ['Theo', 35], ['Team', 15]].map(([n, p]) => [n, +p * (1 - sold)] as const)
  const kept = worked < 12 ? 0 : Math.min(1, worked / 48)
  const burn = costs - income
  const cards = [
    { w: 'pmf', t: 'People would miss it', s: '44 of 100 users say they would be very sad to lose it.' },
    { w: 'moat', t: 'Why nobody can copy us', s: '40 buildings signed with us for the next 5 years.' },
    { w: undefined, t: 'What we ask for', s: seed ? `$500K for ${Math.round(sold * 100)}% of the company.` : 'Nothing. We pay our own way.' },
  ]
  const mode = (on: boolean, w: string, t: string) => <button type="button" data-w={w} data-at="t" aria-pressed={seed === on} onClick={() => setSeed(on)}>{t}</button>
  return (
    <Col g={11} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g="8px 14px" j="space-between">
        <div className="pick" role="group">{mode(false, 'bootstrapped', 'Own savings, $60K')}{mode(true, 'seedround', 'Plus investors, $500K')}</div>
        <Btn data-w="pivot" data-at="t" aria-pressed={turn} onClick={() => setTurn(!turn)} style={{ minHeight: 36, width: 172, fontSize: 14, color: turn ? 'var(--ct)' : undefined }}><Shuffle size={15} /> {turn ? 'Undo the pivot' : 'Pivot in month 6'}</Btn>
      </Row>
      <div style={{ position: 'relative' }}>
        <svg viewBox={`0 0 ${W} ${H + 30}`} role="img" aria-label="Money in the bank, month by month" style={{ display: 'block', width: '100%', overflow: 'visible' }}>
          {[12, 24, 36].map((m) => <path key={m} d={`M${x(m)} 0V${H}`} stroke="var(--line2)" strokeDasharray="2 5" />)}
          <path d={`${top}L${x(last)} ${H}L0 ${H}Z`} fill="color-mix(in oklab, var(--c) 20%, var(--s1))" />
          <path d={top} fill="none" stroke="var(--c)" strokeWidth={3} strokeLinejoin="round" />
          <path d={`M0 ${H}H${W}`} stroke="var(--ink3)" strokeWidth={1.5} />
          <rect data-w="runway" data-at="r" x={0} y={H + 9} width={Math.max(8, x(last))} height={9} rx={4.5} fill={out < 0 ? 'var(--ok)' : 'var(--c)'} />
          {even >= 0 && (out < 0 || even <= last) && <circle data-w="breakeven" data-at="t" cx={x(even)} cy={y(cash[even])} r={8} fill="var(--ok)" stroke="var(--s1)" strokeWidth={3} />}
        </svg>
        <Tx s={13} m style={{ position: 'absolute', right: 5, top: 0, background: 'var(--stage)' }}>3 years</Tx>
      </div>
      <Row wrap g="2px 22px" j="space-between" style={{ minHeight: 24, marginTop: -8 }}>
        <Tx s={16} role="status">{out < 0 ? <b>The money lasts more than 3 years.</b> : <>The money runs out in <b>month {Math.ceil(last)}</b>.</>}</Tx>
        <Tx data-w="burnrate" data-at="l">{burn > 0 ? <>Losing <b>{k(burn)}</b> a month now</> : <>Making <b>{k(-burn)}</b> a month now</>}</Tx>
      </Row>
      <Row wrap g="6px 20px">
        <Dial t="Costs a month" v={costs} set={setCosts} min={5} max={90} step={5} unit="K" />
        <Dial t="Income a month" w="mrr" at="tr" v={income} set={setIncome} min={0} max={40} step={1} unit="K" />
        <Dial t="Growth a month" v={grow} set={setGrow} min={0} max={20} unit="%" />
      </Row>
      <div data-w="captable" data-at="l" style={{ display: 'flex', height: 42, borderRadius: 9, overflow: 'hidden', fontSize: 13, lineHeight: 1.25, fontWeight: 600, whiteSpace: 'nowrap', textAlign: 'center' }}>
        {[...own, ['Investors', sold * 100] as const].map(([n, p], i) => (
          <span key={n} data-w={i === 0 ? 'equity' : i === 3 && sold ? 'dilution' : undefined} data-at={i ? 'r' : 't'} style={{ flex: `${p} 1 0`, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: i === 3 ? 'var(--ink)' : `color-mix(in oklab, var(--c) ${[100, 62, 34][i]}%, var(--s1))`, color: i === 3 ? 'var(--bg)' : i === 2 ? 'var(--ink)' : 'var(--ci)' }}>
            {n}<br />{Math.round(p)}%
          </span>
        ))}
      </div>
      <Row wrap g="10px 22px" a="stretch">
        <Col f="1 1 270px" g={5}>
          <Dial t="Company worth before the deal" w="valuation" at="tr" v={worth} set={(v) => (setWorth(v), setSeed(true))} min={1} max={10} step={0.5} unit="M" />
          <Dial t="You have worked" w="vesting" at="tr" v={worked} set={setWorked} min={0} max={48} unit=" months" />
          <Tx s={13.5} style={{ minHeight: 19 }}>{kept ? <>Leave today and you keep <b>{Math.round(own[0][1] * kept)}%</b> of the company.</> : 'Leave in the first year and you keep nothing.'}</Tx>
        </Col>
        <button type="button" data-w="pitchdeck" data-at="tr" onClick={() => setSlide((slide + 1) % 3)} style={{ flex: '1 1 230px', textAlign: 'left', display: 'flex' }}>
          <Bx p="12px 15px" g={4} style={{ width: '100%', minHeight: 116, boxShadow: '0 0 0 1px var(--line), 5px 5px 0 -1px var(--s2), 5px 5px 0 0 var(--line), 10px 10px 0 -1px var(--s2), 10px 10px 0 0 var(--line)', marginRight: 10 }}>
            <span data-w={cards[slide].w} data-at="l" style={{ font: '700 17px/1.2 var(--display)' }}>{cards[slide].t}</span>
            <Tx style={{ color: 'var(--ink2)' }}>{cards[slide].s}</Tx>
            <Tx m s={13} style={{ marginTop: 'auto' }}>Slide {slide + 1} of 3. Press for the next.</Tx>
          </Bx>
        </button>
      </Row>
    </Col>
  )
}
