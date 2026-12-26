import { useRef, useState, type CSSProperties } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Btn, Col, Pick, Row, Tx, Win, useWhen, type SceneProps } from '../../ui/kit'

type Text = { bad: string; good: string; de: string; w?: [bad?: string, good?: string] }
const TEXT = {
  title: { bad: 'Online Repair Request Form', good: 'Book a bike repair', de: 'Fahrradreparatur buchen', w: ['titlecase', 'sentencecase'] },
  intro: { bad: 'Our solution facilitates end to end drivetrain servicing.', good: 'Drop your bike off before 10. Ride it home the same day.', de: 'Bring dein Rad vor 10 Uhr. Am selben Tag fährst du damit heim.', w: ['jargon', 'tone'] },
  error: { bad: 'Invalid input.', good: '3 digits are missing. Try 555 010 4477.', de: 'Es fehlen 3 Ziffern, z. B. 555 010 4477.', w: ['errorcopy', 'errorcopy'] },
  button: { bad: 'Submit', good: 'Book my repair', de: 'Reparatur jetzt buchen', w: ['buttonlabel', 'buttonlabel'] },
  micro: { bad: 'Terms and conditions apply.', good: 'Free to cancel until 6 pm the day before.', de: 'Bis 18 Uhr am Vortag kostenlos stornieren.', w: ['microcopy', 'microcopy'] },
  about: { bad: 'Lorem ipsum dolor sit amet, consectetur elit.', good: 'Mia fixes gears. Tom fixes wheels. The dog helps.', de: 'Mia repariert Gänge. Tom repariert Räder. Der Hund hilft.', w: ['lorem'] },
  link: { bad: 'Click here', good: 'See our prices', de: 'Preise ansehen', w: ['linktext', 'linktext'] },
  empty: { bad: 'No data.', good: 'No repairs yet. Your first one will show up here.', de: 'Noch keine Reparaturen. Deine erste erscheint hier.', w: ['emptycopy', 'emptycopy'] },
} satisfies Record<string, Text>
type Id = keyof typeof TEXT | 'count'
const IDS = [...Object.keys(TEXT), 'count'] as Id[]
const CSS = `
.wo { display: inline-grid; justify-items: start; text-align: left; border-radius: 5px; }
.wo > span { grid-area: 1 / 1; transition: opacity 200ms; }
.wo > span[aria-hidden=true] { opacity: 0; visibility: hidden; pointer-events: none; }
.wo-bad { text-decoration: underline wavy var(--bad) 1.5px; text-underline-offset: 4px; text-decoration-skip-ink: none; cursor: pointer; }
.b .wo { justify-items: center; }
.b .wo-bad { text-decoration-color: currentColor; }`

export default function Wording({ sel }: SceneProps) {
  const [ok, setOk] = useState<Partial<Record<Id, boolean>>>({})
  const [de, setDe] = useState(false)
  const [n, setN] = useState(1)
  const all = (v: boolean) => (setDe(false), setOk(Object.fromEntries(IDS.map((k) => [k, v]))))
  const one = (k: Id, v?: boolean) => (setDe(false), setOk((o) => ({ ...o, [k]: v ?? !o[k] })))
  // A word picked from the list switches its line to the right version. A press on the line does its own job.
  const pressed = useRef(0)
  const mark = () => void (pressed.current = performance.now())
  const see = (k: Id, v: boolean) => () => performance.now() - pressed.current > 700 && !(de && v) && one(k, v)
  useWhen(sel, { titlecase: see('title', false), sentencecase: see('title', true), jargon: see('intro', false), tone: see('intro', true), lorem: see('about', false), expansion: () => setDe(true) })
  const good = IDS.filter((k) => ok[k]).length
  /** Every version sits in the same cell, so the page never changes size. */
  const T = (k: keyof typeof TEXT, style?: CSSProperties) => {
    const t: Text = TEXT[k]
    const now = de ? 'de' : ok[k] ? 'good' : 'bad'
    const cells = (['bad', 'good', 'de'] as const).map((v) => (
      <span key={v} aria-hidden={v !== now} data-w={v === now ? (v === 'de' ? (k === 'button' ? 'expansion' : t.w?.[1]) : t.w?.[v === 'bad' ? 0 : 1]) : undefined} data-at={k === 'title' || k === 'button' ? 'tr' : 'r'} className={v === 'bad' ? 'wo-bad' : ''}>
        {t[v]}
      </span>
    ))
    return k === 'button' ? <span className="wo">{cells}</span> : <button type="button" className="wo" onClick={() => one(k)} style={style}>{cells}</button>
  }
  const bikes = de ? (n === 1 ? '1 Fahrrad' : `${n} Fahrräder`) : ok.count ? (n === 1 ? '1 bike' : `${n} bikes`) : `${n} bike(s)`
  return (
    <Col g={12} onPointerDownCapture={mark} onClickCapture={mark} style={{ width: 'min(100%, 600px)' }}>
      <style>{CSS}</style>
      <Row wrap g="6px 14px">
        <Pick v={de ? '' : good === IDS.length ? 'clear' : good === 0 ? 'vague' : ''} set={(v) => all(v === 'clear')} of={{ vague: 'All vague', clear: 'All clear' } as Record<string, string>} />
        <Tx s={14} style={{ flex: '1 1 210px', color: 'var(--ink2)' }}>{de ? 'The clear version, in German' : good === IDS.length ? 'All 9 lines are clear now' : `Press a bad line to fix it. ${good} of 9 done`}</Tx>
      </Row>
      <Win url="spokebikes.com/book">
        <Row j="space-between" p="10px 18px" style={{ borderBottom: '1px solid var(--line)' }}>
          <b>Spoke Bikes</b>
          <Pick data-w="localize" data-at="l" v={de ? 'de' : 'en'} set={(v) => setDe(v === 'de')} of={{ en: 'English', de: 'Deutsch' }} style={{ fontSize: 13 }} />
        </Row>
        <Row wrap a="flex-start" g="16px 26px" p="16px 18px 18px">
          <Col g={11} a="flex-start" style={{ flex: '3 1 270px' }}>
            {T('title', { font: '700 20px/1.2 var(--display)', letterSpacing: '-.02em' })}
            {T('intro', { fontSize: 15, color: 'var(--ink2)' })}
            <Col g={5} style={{ width: '100%' }}>
              <Tx s={14} b>{de ? 'Telefon' : 'Phone'}</Tx>
              <div className="fieldbox bad">
                <input defaultValue="555 010 4" aria-label="Phone" />
              </div>
              {T('error', { fontSize: 14, color: 'var(--bad)' })}
            </Col>
            <Row wrap g="8px 14px">
              <Btn v="main" onClick={() => (de ? undefined : one('button'))}>{T('button')}</Btn>
              {T('micro', { flex: '1 1 130px', fontSize: 13.5, color: 'var(--ink2)' })}
            </Row>
          </Col>
          <Col g={13} a="flex-start" style={{ flex: '2 1 180px' }}>
            <Row g={10}>
              <Row className="stepper" g={0}>
                <button type="button" aria-label="One bike less" onClick={() => setN(Math.max(1, n - 1))}><Minus size={15} /></button>
                <button type="button" aria-label="One bike more" onClick={() => setN(Math.min(9, n + 1))}><Plus size={15} /></button>
              </Row>
              <button type="button" data-w="plural" data-at="r" className={!de && !ok.count ? 'wo-bad' : ''} onClick={() => one('count')} style={{ minWidth: 84, textAlign: 'left', fontWeight: 600 }}>{bikes}</button>
            </Row>
            {T('about', { fontSize: 14.5 })}
            {T('link', { fontSize: 15, color: 'var(--ct)', fontWeight: 600 })}
            <Col g={5} p="11px 13px" style={{ width: '100%', borderRadius: 10, background: 'var(--s2)' }}>
              <Tx s={14} b>{de ? 'Deine Reparaturen' : 'Your repairs'}</Tx>
              {T('empty', { fontSize: 14, color: 'var(--ink2)' })}
            </Col>
          </Col>
        </Row>
      </Win>
    </Col>
  )
}
