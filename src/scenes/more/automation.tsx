import { useEffect, useRef, useState } from 'react'
import { Filter, Mail, MessagesSquare, Play, Plug, RotateCcw, Split, Webhook } from 'lucide-react'
import { Btn, Col, Dial, Flow, Node, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Step = 'start' | 'gate' | 'split' | 'chat' | 'mail'
type Start = 'hook' | 'poll' | 'clock'
type Fail = 'stop' | 'retry' | 'skip'
type Form = { name: string; email: string; budget: number }
type Past = { id: number; form: Form; ok: boolean; text: string }
const FORMS: Form[] = [{ name: 'Ben', email: 'ben@postbox.net', budget: 80 }, { name: 'Ana', email: 'ana@postbox.net', budget: 900 }, { name: 'Kit', email: '', budget: 300 }]
const STARTS: Record<Start, [w: string, text: string]> = { hook: ['webhookt', 'The form app calls us the moment someone answers.'], poll: ['pollt', 'We look for new answers every 5 minutes, so there is a wait.'], clock: ['schedt', 'Runs at 08:00 every weekday, with the newest answer.'] }
const say = (f: Form) => `${f.name}, £${f.budget}`
const node = { minWidth: 0, minHeight: 68, padding: '8px 6px', cursor: 'pointer', flex: '1 1 88px', maxWidth: 124 }

export default function Automation({ sel }: SceneProps) {
  const [step, setStep] = useState<Step>('mail')
  const [start, setStart] = useState<Start>('hook')
  const [limit, setLimit] = useState(500)
  const [to, setTo] = useState<'email' | 'name'>('email')
  const [hi, setHi] = useState<'email' | 'name'>('name')
  const [fail, setFail] = useState<Fail>('stop')
  const [down, setDown] = useState(false)
  const [who, setWho] = useState(0)
  const [run, setRun] = useState(0)
  const [trip, setTrip] = useState<string[]>([])
  const [at, setAt] = useState<Step | ''>('')
  const [red, setRed] = useState<Step | ''>('')
  const [note, setNote] = useState('Pick an answer and run it.')
  const [past, setPast] = useState<Past[]>([{ id: 1, form: FORMS[1], ok: true, text: 'Told the team' }])
  const form = useRef(FORMS[0])
  const timers = useRef<number[]>([])
  const clear = () => timers.current.forEach(clearTimeout)
  useEffect(() => clear, [])
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms))
  const end = (ok: boolean, text: string) => (setAt(''), setNote(`${form.current.name}: ${text}.`), setPast((p) => [{ id: p[0].id + 1, form: form.current, ok, text }, ...p].slice(0, 3)))
  const go = (f: Form) => {
    clear()
    form.current = f
    setRed('')
    setAt('start')
    setTrip(!f.email ? ['start>gate'] : ['start>gate', 'gate>split', f.budget >= limit ? 'split>chat' : 'split>mail'])
    setNote(start === 'poll' ? 'Waiting for the next look (sped up)' : 'Running')
    later(start === 'poll' ? 1300 : 0, () => (setNote('Running'), setRun((r) => r + 1)))
  }
  const finish = () => {
    const f = form.current
    if (!f.email) return end(true, 'Stopped at the filter, no email')
    if (f.budget >= limit) return end(true, 'Told the team')
    if (!down && to === 'email') return end(true, `Emailed "Hi ${f[hi]}"`)
    const why = down ? 'Email app is down' : `"${f.name}" is not an address`
    setRed('mail')
    if (fail === 'skip') return end(true, 'Carried on without the email')
    if (fail === 'stop') return end(false, why)
    setNote('Try 1 of 3 failed')
    ;[2, 3].forEach((n) => later((n - 1) * 650, () => setNote(`Try ${n} of 3 failed`)))
    later(1950, () => end(false, `Failed 3 times. ${why}`))
  }
  const pick = (s: Step, more?: () => void) => () => (setStep(s), more?.())
  useWhen(sel, { webhookt: pick('start', () => setStart('hook')), pollt: pick('start', () => setStart('poll')), schedt: pick('start', () => setStart('clock')), connectorx: pick('mail'), mapping: pick('mail'), onerror: pick('mail') })
  const box = (n: Step, w: string | undefined, i: typeof Mail, t: string, sub: string, dataAt = 't') => (
    <Node n={n} w={w} at={dataAt} i={i} t={t} sub={sub} on={at ? at === n : step === n} role="button" tabIndex={0} onClick={pick(n)} onKeyDown={(e) => e.key === 'Enter' && setStep(n)} style={{ ...node, ...(red === n ? { boxShadow: '0 0 0 2.5px var(--bad)', background: 'color-mix(in oklab, var(--bad) 10%, var(--s1))' } : {}) }} />
  )
  const map = (label: string, v: 'email' | 'name', set: (v: 'email' | 'name') => void) => (
    <Row g={8} style={{ fontSize: 13.5 }}><span style={{ width: 58 }}>{label}</span><select aria-label={label} value={v} onChange={(e) => set(e.target.value as 'email')} style={{ flex: 1, minWidth: 0, height: 30, padding: '0 6px', borderRadius: 7, border: 0, background: 'var(--s2)', fontSize: 13.5 }}><option value="email">form: email</option><option value="name">form: name</option></select></Row>
  )
  const f = FORMS[who]
  return (
    <Col g={14} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g="8px 12px">
        <select aria-label="Made up answer" value={who} onChange={(e) => setWho(+e.target.value)} style={{ flex: '1 1 150px', height: 40, padding: '0 8px', borderRadius: 10, border: 0, background: 'var(--s2)', fontSize: 14.5 }}>{FORMS.map((x, i) => <option key={x.name} value={i}>{say(x)}{x.email ? '' : ', no email'}</option>)}</select>
        <Btn v="main" data-w="testrun" data-at="t" onClick={() => go(f)}><Play size={15} /> Test run</Btn>
        <Tick on={down} set={setDown}>Break the email app</Tick>
      </Row>
      <Flow data-w="workflowx" data-at="bl" links={[['start', 'gate'], ['gate', 'split'], ['split', 'chat', undefined, 'yes'], ['split', 'mail', undefined, 'no']]} trip={trip} run={run} speed={380} onStep={(i) => i < trip.length && setAt(trip[i].split('>')[1] as Step)} onDone={finish} style={{ gap: '26px 20px', justifyContent: 'space-between', padding: 14, borderRadius: 14, background: 'var(--s2)' }}>
        {box('start', 'triggerx', Webhook, 'New answer', { hook: 'at once', poll: 'every 5 min', clock: 'at 08:00' }[start])}
        {box('gate', 'filterx', Filter, 'Has email?', 'or stop')}
        {box('split', 'branchp', Split, `£${limit} up?`, 'yes or no')}
        <Row wrap g={14} j="center" style={{ flex: '1 1 124px' }}>
          {box('chat', 'actionx', MessagesSquare, 'Tell the team', 'yes', 'tr')}
          {box('mail', undefined, Mail, 'Send a reply', 'no')}
        </Row>
      </Flow>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
        <Col g={8} p="12px 14px" style={{ height: 168, borderRadius: 13, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line), var(--lift)' }}>
          {step === 'start' && <><Tx b s={14.5}>New answer</Tx><Pick v={start} set={setStart} of={{ hook: 'Webhook', poll: 'Polling', clock: 'Clock' }} style={{ alignSelf: 'flex-start' }} /><Tx s={14} data-w={STARTS[start][0]} data-at="b" style={{ color: 'var(--ink2)' }}>{STARTS[start][1]}</Tx></>}
          {step === 'gate' && <><Tx b s={14.5}>Has email?</Tx><Tx s={14} style={{ color: 'var(--ink2)' }}>Only answers with an email address go on. Run Kit, who left it empty, and watch it stop here.</Tx></>}
          {step === 'split' && <><Tx b s={14.5}>£{limit} or more?</Tx><Dial t="Goes to the team from" v={limit} set={setLimit} min={50} max={1000} step={50} /><Tx s={14} style={{ color: 'var(--ink2)' }}>Everyone below that gets a reply by email.</Tx></>}
          {step === 'chat' && <><Tx b s={14.5}>Tell the team</Tx><Tx s={14} style={{ padding: '9px 12px', borderRadius: 9, background: 'var(--s2)' }}>New big job: {say(f)}</Tx><Tx s={14} style={{ color: 'var(--ink2)' }}>Posts one message in the team chat.</Tx></>}
          {step === 'mail' && <>
            <Row g={7} j="space-between"><Tx b s={14.5}>Send a reply</Tx><Row g={5} data-w="connectorx" data-at="r" style={{ fontSize: 13, color: down ? 'var(--bad)' : 'var(--ok)', fontWeight: 600 }}><Plug size={14} /> {down ? 'Email app is down' : 'Email app linked'}</Row></Row>
            <Col data-w="mapping" data-at="l" g={5}>{map('To', to, setTo)}{map('Greeting', hi, setHi)}</Col>
            <Row g={7} data-w="onerror" data-at="b" style={{ fontSize: 13.5, marginTop: 'auto' }}><span style={{ whiteSpace: 'nowrap' }}>If it fails</span><Pick v={fail} set={setFail} of={{ stop: 'Stop', retry: 'Retry', skip: 'Skip' }} style={{ flexWrap: 'nowrap' }} /></Row>
          </>}
        </Col>
        <Col g={0} style={{ height: 136 }}>
          <Tx s={14} role="status" style={{ height: 26, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{note}</Tx>
          <div data-w="historya" data-at="tr">
            {past.map((p, i) => <Row key={p.id} g={8} style={{ height: 36, borderTop: '1px solid var(--line)', fontSize: 13.5 }}><span style={{ flex: 'none', width: 9, height: 9, borderRadius: 3, background: p.ok ? 'var(--ok)' : 'var(--bad)' }} /><b style={{ flex: 'none' }}>{p.form.name}</b><span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--ink2)' }}>{p.text}</span><Btn v="icon" data-w={i ? undefined : 'replay'} data-at="r" aria-label={`Replay ${p.form.name}`} onClick={() => go(p.form)} style={{ flex: 'none', width: 28, height: 28 }}><RotateCcw size={14} /></Btn></Row>)}
          </div>
        </Col>
      </div>
    </Col>
  )
}
