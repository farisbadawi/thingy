import { useState, type CSSProperties } from 'react'
import { Check, Circle, ServerCrash, Siren, X } from 'lucide-react'
import { Av, Btn, Bx, Col, Pick, Row, Tick, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'

/** The worst hour, one press at a time: clock, minutes down, what the button says next, what the public page says. */
const STEPS = [
  { at: '10:40', down: 0, next: 'Start the outage', post: 'Everything works.' },
  { at: '10:42', down: 0, next: 'Call for help', post: 'Nothing posted yet. Customers are guessing.' },
  { at: '10:47', down: 5, next: 'Open the instructions', post: '10:47 Paying is broken. We are looking into it. Next news at 11:00.' },
  { at: '10:53', down: 11, next: 'Move to the backup', post: '10:53 We found it: a full disk. We are switching to a backup. Next news at 11:10.' },
  { at: '11:08', down: 26, next: 'Write it up', post: '11:08 Paying works again. Sorry. We will explain what happened.' },
  { at: 'next day', down: 26, next: 'Start over', post: 'The full story is on our blog, with what we are changing.' },
]
const PROMISE = { '99': 99, '99.9': 99.9, '99.99': 99.99 }
const LEVEL = { '1': 'Wake people up now', '2': 'Fix it today', '3': 'Fix it this week' }
const BEFORE = [41, 18, 55, 15]
const big: CSSProperties = { font: '700 34px/1 var(--display)', letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }

export default function Incident({ sel }: SceneProps) {
  const [n, setN] = useState(0)
  const [alone, setAlone] = useState(false)
  const [sev, setSev] = useState<keyof typeof LEVEL>('1')
  const [goal, setGoal] = useState<keyof typeof PROMISE>('99.9')
  const s = STEPS[n]
  const broken = n > 0 && n < 4
  const at = (ok: boolean, k: number) => () => void (ok || setN(k))
  useWhen(sel, { outage: at(broken, 1), blast: at(broken, 1), incidentx: at(n > 0, 1), escalation: at(n > 1, 2), commander: at(n > 1, 2), statusupdate: at(n > 1, 2), runbook: at(n < 5, 3), mitigation: at(n < 5, 4), postmortemx: at(n === 5, 5), mttr: at(n > 3, 4) })
  const hit = broken ? (alone ? 1 : 3) : 0
  const parts = ['Paying', 'Orders', 'Photos', 'Browsing']
  const row = (p: string, i: number) => (
    <Row key={p} j="space-between" style={{ height: 27, fontSize: 14, fontWeight: 550 }}>
      {p}
      <Row g={5} style={{ color: i < hit ? 'var(--bad)' : 'var(--ok)', fontSize: 13 }}>{i < hit ? 'down' : 'works'} {i < hit ? <X size={16} strokeWidth={3} /> : <Check size={16} strokeWidth={3} />}</Row>
    </Row>
  )
  const allowed = 30 * 24 * 60 * (1 - PROMISE[goal] / 100)
  const over = s.down > allowed
  const min = (m: number) => (m < 10 ? m.toFixed(1) : Math.round(m)) + ' min'
  const mean = Math.round([...BEFORE, 26].reduce((a, b) => a + b) / 5)
  const todo = (t: string, done: boolean, w?: string) => (
    <Row key={t} g={8} style={{ height: 27, fontSize: 14 }}>
      {done ? <Check size={16} strokeWidth={3} color="var(--ok)" /> : <Circle size={14} color="var(--ink3)" />}<span data-w={w} data-at="r">{t}</span>
    </Row>
  )
  const who = (t: string, name: string, does: string, on: boolean, w?: string) => (
    <Row data-w={w} data-at="t" g={7} f={1} style={{ opacity: on ? 1 : 0.4, transition: 'opacity 240ms', fontSize: 13, lineHeight: 1.25 }}>
      <Av t={t} s={27} /><span><b>{name}</b><br />{does}</span>
    </Row>
  )
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap j="space-between" g="8px 14px">
        <Row g={16}>
          <div style={{ ...big, minWidth: 128 }}>{s.at}</div>
          <Row data-w={broken ? 'outage' : undefined} data-at="t" g={7} role="status" style={{ height: 34, padding: '0 11px', borderRadius: 9, fontSize: 14, fontWeight: 650, minWidth: 128, background: broken ? 'var(--bad)' : 'var(--s2)', color: broken ? '#fff' : 'var(--ink2)', transition: 'background 200ms' }}>
            {broken && <ServerCrash size={16} />}{broken ? `Down ${s.down} min` : n > 3 ? 'Back up' : 'All good'}
          </Row>
        </Row>
        <Btn v="main" onClick={() => setN((n + 1) % 6)} style={{ width: 208 }}>{s.next}</Btn>
      </Row>
      <Row wrap g={12} a="stretch">
        <Win data-w="statuspage" data-at="tl" url="status.fern.shop" style={{ flex: '1 1 268px' }}>
          <Col g={8} p="9px 14px 11px">
            <div>
              <div data-w={hit ? 'blast' : undefined} data-at="l" style={{ margin: '0 -8px', padding: '0 8px', borderRadius: 8, background: hit ? 'color-mix(in oklab, var(--bad) 11%, transparent)' : undefined }}>{parts.slice(0, hit).map(row)}</div>
              {parts.slice(hit).map((p, i) => row(p, i + hit))}
            </div>
            <div data-w={n > 1 ? 'statusupdate' : undefined} data-at="br" style={{ height: 70, padding: '7px 10px', borderRadius: 8, background: 'var(--s2)', fontSize: 13.5, lineHeight: 1.38 }}><span key={n} className="fadein" style={{ display: 'block' }}>{s.post}</span></div>
            <Tick on={alone} set={setAlone}>Parts can fail alone</Tick>
          </Col>
        </Win>
        <Bx f="1 1 290px" p="11px 14px" g={9}>
          <Row j="space-between" style={{ height: 24 }}>
            <Row data-w={n ? 'incidentx' : undefined} data-at="t" g={7} style={{ fontWeight: 650 }}><Siren size={17} color={broken ? 'var(--bad)' : 'var(--ink3)'} />{n > 3 ? 'Paying broke, now fixed' : n ? 'Paying is broken' : 'Nothing going on'}</Row>
          </Row>
          <Row g={9}>
            <Pick v={sev} set={setSev} of={{ '1': 'SEV1', '2': '2', '3': '3' }} data-w="severity" data-at="t" />
            <Tx s={13} m>{LEVEL[sev]}</Tx>
          </Row>
          <Row g={6} style={{ height: 40 }}>
            {who('N', 'Noor', n > 1 ? 'silent' : 'on duty', n < 2)}
            {who('S', 'Sam', n > 1 ? 'answers' : 'backup', n > 1, n > 1 ? 'escalation' : undefined)}
            {who('A', 'Ana', n > 1 ? 'leads' : 'lead', n > 1, n > 1 ? 'commander' : undefined)}
          </Row>
          <div data-w={n === 5 ? 'postmortemx' : 'runbook'} data-at="tr" style={{ height: 124, padding: '7px 11px', borderRadius: 9, boxShadow: 'inset 0 0 0 1px var(--line2)' }}>
            {n === 5 ? (
              <div className="fadein" style={{ fontSize: 13.5, lineHeight: 1.5 }}><b>What we learned</b><br />The disk filled up overnight.<br />No alert told us it was filling.<br />Now one warns us at 80% full.<br />Nobody is to blame.</div>
            ) : (
              <><b style={{ fontSize: 14, lineHeight: '26px' }}>If paying breaks</b>{todo('Is the database full?', n > 2)}{todo('Move to the backup', n > 3, 'mitigation')}{todo('Buy something to test it', n > 3)}</>
            )}
          </div>
        </Bx>
      </Row>
      <Bx p="10px 14px" g={8}>
        <Row wrap j="space-between" g="6px 12px">
          <Row g={8}><Tx s={13} m>Promise</Tx>
            <div className="pick" role="group">{(Object.keys(PROMISE) as (keyof typeof PROMISE)[]).map((k) => <button key={k} type="button" data-w={k === '99.9' ? 'nines' : undefined} data-at="t" aria-pressed={goal === k} onClick={() => setGoal(k)}>{k}%</button>)}</div>
          </Row>
          <Tx s={13} data-w="mttr" data-at="t">{n > 3 ? `Back in 26 min. Usually ${mean}.` : `Usually back in ${Math.round(BEFORE.reduce((a, b) => a + b) / 4)} min`}</Tx>
        </Row>
        <div data-w="errorbudget" data-at="r" style={{ position: 'relative', height: 26, borderRadius: 7, overflow: 'hidden', background: 'var(--s2)' }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: 'left', transform: `scaleX(${Math.min(1, s.down / allowed)})`, background: over ? 'color-mix(in oklab, var(--bad) 55%, var(--s1))' : 'var(--c)', transition: 'transform 380ms var(--out)' }} />
          <span style={{ position: 'absolute', left: 10, fontSize: 13, lineHeight: '26px', fontWeight: 600 }}>{over ? `Promise broken: ${s.down} down, ${min(allowed)} allowed` : `${s.down} of ${min(allowed)} a month used up`}</span>
        </div>
      </Bx>
    </Col>
  )
}
