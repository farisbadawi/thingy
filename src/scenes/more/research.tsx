import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, Eye, X } from 'lucide-react'
import { calm } from '../../lib'
import { Av, Btn, Bx, Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Part = 'ask' | 'sort' | 'find' | 'test'
const ASK: [string, string, string, string[]][] = [
  ['leadingquestion', 'Would you love an app that plans your meals?', 'Um, sure. Sounds nice.', []],
  ['openquestion', 'Tell me about the last dinner you cooked.', 'I found a recipe at six, then saw I had no onions. We ordered pizza.', ['No onions at 6 pm', 'Ordered pizza instead']],
  ['', 'What was hard about last week?', 'Shopping. I buy things twice, because I forget what is at home.', ['Buys things twice', 'Forgets what is at home']],
]
const NOTES: [string, number][] = [['No onions at 6 pm', 0], ['Ordered pizza instead', 1], ['Buys things twice', 0], ['Forgets what is at home', 0], ['Toast on busy Mondays', 1], ['Phone goes dark, wet hands', 2], ['Loses the step, scrolls back', 2]]
const THEMES = ['They never know what is at home', 'When it gets hard they give up', 'Phones and cooking do not mix']
const MIXED = [0, 0, 1, 2, 1, 0, 2]
const STEPS: [string, number][] = [['Pick a dish', 62], ['Shop', 14], ['Cook', 44], ['Eat', 84], ['Clean up', 34]]
const SURVEY: [string, number][] = [['Food missing', 20], ['No time', 12], ['No ideas', 8]]
const CARDS = ['Eggs and rice', 'Popular today', 'In my fridge', 'New this week']
const note: CSSProperties = { padding: '7px 10px', borderRadius: 4, background: 'color-mix(in oklab, var(--c) 17%, var(--s1))', fontSize: 13.5, lineHeight: 1.25, textAlign: 'left' }

export default function Research({ sel }: SceneProps) {
  const [part, setPart] = useState<Part>('ask')
  const [q, setQ] = useState(1)
  const [done, setDone] = useState<number[]>([1])
  const [cols, setCols] = useState(MIXED)
  const [label, setLabel] = useState<'Explore' | 'My kitchen'>('Explore')
  const [n, setN] = useState(0)
  const [pile, setPile] = useState([0, 1, 1, 0])
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const to = (p: Part) => () => setPart(p)
  useWhen(sel, { interview: to('ask'), participant: to('ask'), leadingquestion: to('ask'), openquestion: to('ask'), affinitymap: to('sort'), insight: () => (setPart('sort'), part === 'sort' && cols.some((c, i) => c !== NOTES[i][1]) && setCols(NOTES.map((x) => x[1])), part !== 'sort' && setCols(NOTES.map((x) => x[1]))), journeymap: to('find'), painpoint: to('find'), survey: to('find'), persona: to('find'), jobtobedone: to('find'), usabilitytest: to('test'), cardsorting: to('test') })
  const watch = () => {
    clearInterval(timer.current)
    if (calm()) return setN(5)
    setN(0)
    let k = 0
    timer.current = window.setInterval(() => (setN(++k), k >= 5 && clearInterval(timer.current)), 420)
  }
  const works = label === 'Explore' ? [false, true, false, false, true] : [true, true, true, false, true]
  const total = SURVEY.reduce((a, s) => a + s[1], 0)
  const title = (c: number) => { const mine = NOTES.filter((_, i) => cols[i] === c); const same = mine.length > 1 && mine.every((x) => x[1] === mine[0][1]); return same ? THEMES[mine[0][1]] : '' }
  const firstDone = [0, 1, 2].find((c) => title(c))
  // All four parts share one cell, so switching between them never changes the size.
  const pane = (p: Part, kids: ReactNode) => <div style={{ gridArea: '1 / 1', minWidth: 0, visibility: part === p ? 'visible' : 'hidden', opacity: part === p ? 1 : 0, transition: 'opacity 180ms' }}>{kids}</div>
  const px = (i: number) => 8 + i * 21
  return (
    <Col g={14} style={{ width: 'min(100%, 600px)' }}>
      <Pick v={part} set={setPart} of={{ ask: '1. Ask', sort: '2. Sort', find: '3. Find', test: '4. Test' }} />
      <div style={{ display: 'grid' }}>
        {pane('ask', (
          <Row wrap g={16} a="stretch">
            <Bx data-w="interview" data-at="tl" f="1 1 320px" p={14} g={10}>
              <Row g={9}><Av t="N" s={36} data-w="participant" data-at="r" /><span style={{ lineHeight: 1.25 }}><b>Noor</b><Tx m s={13} style={{ display: 'block' }}>cooks for three, paid $20 to talk</Tx></span></Row>
              <Col g={8} style={{ minHeight: 140 }}>
                <div style={{ alignSelf: 'flex-end', maxWidth: '86%', padding: '8px 12px', borderRadius: '13px 13px 4px 13px', background: 'var(--s2)' }}>{ASK[q][1]}</div>
                <div style={{ maxWidth: '86%', padding: '8px 12px', borderRadius: '13px 13px 13px 4px', background: 'color-mix(in oklab, var(--c) 15%, var(--s1))', alignSelf: 'flex-start' }}>{ASK[q][2]}</div>
              </Col>
              <Col g={6}>
                <Tx m s={13}>Ask her</Tx>
                {ASK.map(([w, t], i) => (
                  <button key={i} type="button" data-w={w || undefined} data-at="r" aria-pressed={q === i} onClick={() => (setQ(i), setDone((d) => [...new Set([...d, i])]))} style={{ minHeight: 34, padding: '5px 11px', borderRadius: 9, textAlign: 'left', fontSize: 14, lineHeight: 1.25, boxShadow: `inset 0 0 0 ${q === i ? '2px var(--c)' : '1px var(--line2)'}` }}>{t}</button>
                ))}
              </Col>
            </Bx>
            <Col f="1 1 180px" g={7}>
              <b style={{ fontSize: 14.5 }}>What you wrote down</b>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 7 }}>
                {ASK.flatMap((a, i) => a[3].map((t) => <span key={t} style={{ ...note, opacity: done.includes(i) ? 1 : 0, transform: done.includes(i) ? 'none' : 'translateY(6px)', transition: 'opacity 260ms, transform 260ms var(--out)' }}>{t}</span>))}
              </div>
              <Tx m s={13.5} style={{ minHeight: 56 }}>{q ? 'She told a story, so you learned something you did not expect.' : 'Nothing to write down. The question already told her what to say.'}</Tx>
            </Col>
          </Row>
        ))}
        {pane('sort', (
          <Col g={12}>
            <Tx>Press a note to move it to the next column, until each column is about one thing.</Tx>
            <div data-w="affinitymap" data-at="tl" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              {[0, 1, 2].map((c) => (
                <Col key={c} g={7} p={9} style={{ minHeight: 258, borderRadius: 12, background: 'var(--s2)' }}>
                  <b data-w={title(c) && c === firstDone ? 'insight' : undefined} data-at="t" style={{ minHeight: 54, fontSize: 13.5, lineHeight: 1.3, color: title(c) ? 'var(--ct)' : 'var(--ink3)', fontWeight: title(c) ? 700 : 400 }}>{title(c) || 'Not one idea yet'}</b>
                  {NOTES.map(([t], i) => cols[i] === c && <button key={t} type="button" className="fadein" onClick={() => setCols(cols.map((x, j) => (j === i ? (x + 1) % 3 : x)))} style={{ ...note, padding: '7px 8px' }}>{t}</button>)}
                </Col>
              ))}
            </div>
            <Row g={8}><Btn onClick={() => setCols(NOTES.map((x) => x[1]))}>Sort them for me</Btn><Btn v="ghost" onClick={() => setCols(MIXED)}>Mix them up</Btn></Row>
          </Col>
        ))}
        {pane('find', (
          <Col g={13}>
            <div data-w="journeymap" data-at="tl" style={{ position: 'relative', height: 142, borderRadius: 12, background: 'var(--s2)' }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: '14px 0 30px', width: '100%', height: 98 }}>
                <path d={STEPS.map(([, m], i) => `${i ? 'L' : 'M'}${px(i)} ${100 - m}`).join('')} fill="none" stroke="var(--c)" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </svg>
              {STEPS.map(([t, m], i) => (
                <span key={t}>
                  <i data-w={i === 1 ? 'painpoint' : undefined} data-at="r" style={{ position: 'absolute', left: px(i) + '%', top: 14 + (100 - m) * 0.98, width: 15, height: 15, margin: '-7.5px 0 0 -7.5px', borderRadius: 9, background: i === 1 ? 'var(--bad)' : 'var(--c)' }} />
                  <Tx s={13} style={{ position: 'absolute', left: px(i) + '%', bottom: 5, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontWeight: i === 1 ? 700 : 400 }}>{t}</Tx>
                </span>
              ))}
              <Tx m s={13} style={{ position: 'absolute', left: 9, top: 5 }}>Good mood</Tx>
            </div>
            <Row wrap g={16} a="stretch">
              <Col data-w="survey" data-at="tl" f="1 1 260px" g={7}>
                <b style={{ fontSize: 14.5 }}>{total} people: what stops you cooking?</b>
                {SURVEY.map(([t, v]) => (
                  <div key={t} style={{ display: 'grid', gridTemplateColumns: '92px 1fr 40px', gap: 8, alignItems: 'center', fontSize: 14 }}>
                    <span>{t}</span><i style={{ height: 15, borderRadius: 4, background: 'var(--c)', width: (v / SURVEY[0][1]) * 100 + '%' }} /><span style={{ textAlign: 'right' }}>{Math.round((v / total) * 100)}%</span>
                  </div>
                ))}
              </Col>
              <Bx data-w="persona" data-at="tr" f="1 1 230px" p="11px 14px" g={5}>
                <Row g={9}><Av t="B" s={32} /><span style={{ lineHeight: 1.25 }}><b>Busy Bea</b><Tx m s={13} style={{ display: 'block' }}>made up from 8 real talks</Tx></span></Row>
                <Tx s={13.5}>Two kids. Home at six. Shops once a week, cooks four nights.</Tx>
              </Bx>
            </Row>
            <Tx data-w="jobtobedone" data-at="l" s={16} style={{ padding: '2px 0 2px 14px', borderLeft: '3px solid var(--c)' }}>When I get home at six, I want to see what I can cook with what I have, so we do not order pizza again.</Tx>
          </Col>
        ))}
        {pane('test', (
          <Row wrap g={18} a="flex-start">
            <Col data-w="usabilitytest" data-at="tl" f="1 1 290px" g={11}>
              <Tx s={15}>The task: <b>find a dinner with only eggs and rice.</b></Tx>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderRadius: 11, overflow: 'hidden', boxShadow: '0 0 0 1px var(--line2)', textAlign: 'center', fontSize: 14, fontWeight: 600 }}>
                {['Home', label, 'Saved'].map((t, i) => <span key={t} style={{ padding: '12px 4px', background: i === 1 ? 'color-mix(in oklab, var(--c) 15%, var(--s1))' : 'var(--s1)' }}>{t}</span>)}
              </div>
              <Row g={8} wrap><Tx s={14}>Call the middle tab</Tx><Pick v={label} set={(v) => (clearInterval(timer.current), setLabel(v), setN(0))} of={['Explore', 'My kitchen']} /></Row>
              <Row g={8}>
                {works.map((ok, i) => <span key={i} style={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 34, background: i < n ? `color-mix(in oklab, var(${ok ? '--ok' : '--bad'}) 18%, var(--s1))` : 'var(--s2)', color: ok ? 'var(--ok)' : 'var(--bad)' }}>{i < n && (ok ? <Check size={18} aria-label="found it" /> : <X size={18} aria-label="gave up" />)}</span>)}
              </Row>
              <Row g={12} wrap><Btn v="main" onClick={watch}><Eye size={17} /> Watch five people</Btn><Tx role="status">{n === 5 ? <><b>{works.filter(Boolean).length} of 5</b> found it.</> : 'Say nothing, just watch.'}</Tx></Row>
            </Col>
            <Col data-w="cardsorting" data-at="tr" f="1 1 250px" g={8}>
              <Tx>Where would you look for these? Press a card to move it.</Tx>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {['My kitchen', 'New ideas'].map((t, c) => (
                  <Col key={t} g={7} p={9} style={{ minHeight: 206, borderRadius: 12, background: 'var(--s2)' }}>
                    <b style={{ fontSize: 14 }}>{t}</b>
                    {CARDS.map((x, i) => pile[i] === c && <button key={x} type="button" className="fadein" onClick={() => setPile(pile.map((p, j) => (j === i ? 1 - p : p)))} style={{ ...note, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)' }}>{x}</button>)}
                  </Col>
                ))}
              </div>
            </Col>
          </Row>
        ))}
      </div>
    </Col>
  )
}
