import { useEffect, useReducer, useState } from 'react'
import { Clock, Image, Images, Moon, RotateCcw } from 'lucide-react'
import { Btn, Col, Pick, Row, Tx, type SceneProps } from '../../ui/kit'

type Kind = 'fine' | 'fails' | 'hangs' | 'batch' | 'tidy'
type Job = { id: number; n: string; kind: Kind; at: 'queue' | 'work' | 'wait' | 'dead' | 'done'; t: number; tries: number; bay: number }
type S = { jobs: Job[]; next: number; ids: number; at: number; sent: number; note: string }
type Act = { do: 'add'; kind: Kind; n?: string } | { do: 'tick' } | { do: 'limit'; v: number } | { do: 'redo' }
const STEP = 100
const LIMIT = 2000
const WAITS = [1000, 2000, 4000]
const NEED: Record<Kind, number> = { fine: 1200, fails: 700, hangs: Infinity, batch: 1900, tidy: 800 }
const done = (n: number): Job => ({ id: -n, n: String(n), kind: 'fine', at: 'done', t: 0, tries: 1, bay: 0 })
const START: S = { jobs: [done(1), done(2), done(3)], next: 4, ids: 1, at: 2, sent: 1, note: 'Add a job. The page never has to wait for it.' }

function step(s: S, a: Act): S {
  if (a.do === 'limit') return { ...s, at: a.v }
  if (a.do === 'redo') return { ...s, note: 'Fixed by a person and sent back to the queue.', jobs: s.jobs.map((j) => (j.at === 'dead' ? { ...j, at: 'queue', kind: 'fine', tries: 0, t: 0 } : j)) }
  if (a.do === 'add') {
    const n = a.n ?? (a.kind === 'batch' ? `${s.next} to ${s.next + 3}` : String(s.next))
    return { ...s, ids: s.ids + 1, next: a.n ? s.next : s.next + (a.kind === 'batch' ? 4 : 1), sent: a.n === '1' ? s.sent + 1 : s.sent, note: a.kind === 'tidy' ? 'It is 02:00. The clock added a job.' : `In the queue: photo ${n}.`, jobs: [...s.jobs, { id: s.ids, n, kind: a.kind, at: 'queue', t: 0, tries: 0, bay: 0 }] }
  }
  let note = s.note
  const jobs = s.jobs.map((j): Job => {
    if (j.at === 'wait') return j.t <= STEP ? { ...j, at: 'queue', t: 0 } : { ...j, t: j.t - STEP }
    if (j.at !== 'work') return j
    const t = j.t + STEP
    if (j.kind === 'fails' || j.kind === 'hangs') {
      if (t < Math.min(NEED[j.kind], LIMIT)) return { ...j, t }
      const tries = j.tries + 1
      note = `Photo ${j.n} ${j.kind === 'hangs' ? 'hung and was stopped after 2 s' : 'jammed the printer'}. ${tries > WAITS.length ? 'That was try 4, so it is set aside for a person.' : `Next try in ${WAITS[tries - 1] / 1000} s.`}`
      return tries > WAITS.length ? { ...j, at: 'dead', tries } : { ...j, at: 'wait', tries, t: WAITS[tries - 1] }
    }
    if (t < NEED[j.kind]) return { ...j, t }
    note = j.kind === 'tidy' ? 'Old photos cleaned up.' : j.n === '1' ? 'Photo 1 was already printed, so nothing was printed again.' : `Photo ${j.n} is printed.`
    return { ...j, at: 'done' }
  })
  for (let b = 0; b < s.at; b++) {
    const free = !jobs.some((j) => j.at === 'work' && j.bay === b)
    const i = jobs.findIndex((j) => j.at === 'queue')
    if (free && i >= 0) jobs[i] = { ...jobs[i], at: 'work', bay: b, t: 0 }
  }
  return { ...s, note, jobs: jobs.filter((j) => j.at !== 'done' || (j.kind !== 'tidy' && !(j.id > 0 && j.n === '1'))) }
}
const Tile = ({ j, ...r }: { j: { n: string; kind: Kind }; 'data-w'?: string; 'data-at'?: string }) => {
  const I = j.kind === 'batch' ? Images : j.kind === 'tidy' ? Moon : Image
  return (
    <span {...r} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, flex: 'none', minWidth: 40, height: 30, padding: '0 6px', borderRadius: 7, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line2)', fontSize: 13, fontWeight: 650, whiteSpace: 'nowrap' }}>
      <I size={14} color={j.kind === 'fails' || j.kind === 'hangs' ? 'var(--bad)' : 'var(--ct)'} aria-hidden />
      {j.kind === 'tidy' ? '' : j.n}
    </span>
  )
}
const lane = { height: 46, padding: 8, borderRadius: 11, background: 'var(--s2)', overflow: 'hidden' } as const

export default function Jobs(_: SceneProps) {
  const [s, go] = useReducer(step, START)
  const [kind, setKind] = useState<'fine' | 'fails' | 'hangs'>('fine')
  const of = (at: Job['at']) => s.jobs.filter((j) => j.at === at)
  const busy = s.jobs.some((j) => j.at === 'queue' || j.at === 'work' || j.at === 'wait')
  const dead = of('dead')
  useEffect(() => {
    if (!busy) return
    const t = setInterval(() => go({ do: 'tick' }), STEP)
    return () => clearInterval(t)
  }, [busy])
  return (
    <Col g={13} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={10} j="space-between">
        <Row g={10}>
          <Tile j={{ n: String(s.next), kind }} data-w="job" data-at="b" />
          <Pick v={kind} set={setKind} of={{ fine: 'Fine', fails: 'Fails', hangs: 'Hangs' }} />
        </Row>
        <Row g={8} f="1 1 230px" j="flex-end">
          <Btn data-w="batchj" data-at="t" onClick={() => go({ do: 'add', kind: 'batch' })}>4 as one job</Btn>
          <Btn v="main" data-w="enqueue" data-at="t" onClick={() => go({ do: 'add', kind })}>Add job</Btn>
        </Row>
      </Row>
      <Col g={5}>
        <Row j="space-between">
          <Tx b s={14}>Queue</Tx>
          <Tx s={13.5} data-w="depth" data-at="l" style={{ color: 'var(--ink2)' }}>{of('queue').length} waiting</Tx>
        </Row>
        <Row data-w="queue" data-at="l" g={6} style={lane}>{of('queue').length ? of('queue').map((j) => <Tile key={j.id} j={j} />) : <Tx s={13.5} m>Nothing is waiting</Tx>}</Row>
      </Col>
      <Col g={5}>
        <Row j="space-between">
          <Tx b s={14}>Print workers</Tx>
          <Row g={8} data-w="concurrency" data-at="l">
            <Tx s={13.5} style={{ color: 'var(--ink2)' }}>At the same time</Tx>
            <Pick v={String(s.at)} set={(v) => go({ do: 'limit', v: +v })} of={['1', '2', '3']} />
          </Row>
        </Row>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {[0, 1, 2].map((b) => {
            const j = of('work').find((x) => x.bay === b)
            return (
              <Col key={b} g={7} p={9} data-w={b === 0 ? 'workerj' : undefined} data-at="tl" style={{ height: 84, borderRadius: 11, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)', opacity: b < s.at || j ? 1 : 0.4, transition: 'opacity 200ms' }}>
                <Row style={{ height: 30 }}>{j ? <Tile j={j} /> : <Tx s={13.5} m>{b < s.at ? 'Free' : 'Off'}</Tx>}</Row>
                <div style={{ flex: 'none', height: 6, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}>
                  <div style={{ height: 6, background: j?.kind === 'fails' || j?.kind === 'hangs' ? 'var(--bad)' : 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${j ? Math.min(1, j.t / LIMIT) : 0})`, transition: j?.t ? `transform ${STEP}ms linear` : 'none' }} />
                </div>
                <Tx s={13} m data-w={b === 1 ? 'timeoutj' : undefined} data-at="b" style={{ alignSelf: 'flex-end', lineHeight: 1.2 }}>limit 2 s</Tx>
              </Col>
            )
          })}
        </div>
      </Col>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr) minmax(0, 1.1fr)', gap: 10 }}>
        <Col g={5}>
          <Tx b s={13.5} data-w="retryj" data-at="t" style={{ alignSelf: 'flex-start' }}>Trying again</Tx>
          <Row data-w="backoff" data-at="l" g={4} style={{ height: 46 }}>
            {WAITS.map((w, i) => {
              const j = of('wait').find((x) => x.tries === i + 1)
              return (
                <Col key={w} f="1 1 0" a="center" j="center" g={0} style={{ height: 46, borderRadius: 9, background: j ? 'color-mix(in oklab, var(--bad) 14%, var(--s1))' : 'var(--s2)', fontSize: 13, fontWeight: 600 }}>
                  <span style={{ color: 'var(--ink3)' }}>{w / 1000} s</span>
                  <span style={{ height: 18, fontVariantNumeric: 'tabular-nums' }}>{j ? (j.t / 1000).toFixed(1) : ''}</span>
                </Col>
              )
            })}
          </Row>
          <Tx s={13} m data-w="maxtries" data-at="b" style={{ alignSelf: 'flex-start' }}>4 tries at most</Tx>
        </Col>
        <Col g={5} data-w="deadletter" data-at="tr">
          <Tx b s={13.5}>Gave up</Tx>
          <Row g="20px 5px" wrap a="flex-start" style={lane}>{dead.map((j) => <Tile key={j.id} j={j} />)}</Row>
          <button type="button" disabled={!dead.length} onClick={() => go({ do: 'redo' })} style={{ alignSelf: 'flex-start', fontSize: 13, fontWeight: 600, color: dead.length ? 'var(--ct)' : 'var(--ink3)' }}>Fix and rerun</button>
        </Col>
        <Col g={5}>
          <Tx b s={13.5}>Printed</Tx>
          <Row g="20px 5px" wrap a="flex-start" style={lane}>{of('done').slice(-4).reverse().map((j) => <Tile key={j.id} j={j} />)}</Row>
          <Tx s={13} data-w="idem" data-at="b" style={{ color: 'var(--ink2)' }}>Photo 1: sent {s.sent}, printed 1</Tx>
        </Col>
      </div>
      <Row g={8} wrap>
        <Tx s={14} role="status" style={{ flex: '1 1 210px', height: 38, color: 'var(--ink2)' }}>{s.note}</Tx>
        <Btn data-w="cronj" data-at="t" onClick={() => go({ do: 'add', kind: 'tidy', n: 'tidy' })} style={{ padding: '0 12px', fontSize: 14, flex: '1 0 auto' }}><Clock size={15} /> Skip to 02:00</Btn>
        <Btn onClick={() => go({ do: 'add', kind: 'fine', n: '1' })} style={{ padding: '0 12px', fontSize: 14, flex: '1 0 auto' }}><RotateCcw size={15} /> Send photo 1 again</Btn>
      </Row>
    </Col>
  )
}
