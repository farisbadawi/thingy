import { Suspense, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { words, type Dict, type Word } from '../data'
import { FIELDS } from '../data/fields'
import { terms } from '../data/search'
import { calm, store, tick, useStore } from '../lib'
import { fetchScenes, sceneOf } from '../scenes'
import { Stage } from '../ui/stage'
import { grade, shuffle } from './board'

const ROUND = 10
type Kind = 'name' | 'point' | 'means'
type Card = { w: Word; kind: Kind; options: Word[] }

/** Words you missed or met long ago come first, then words you have seen, then new ones. */
function deal(d: Dict, field: string): Card[] {
  const { box, seen } = store.get()
  const pool = d.all.filter((w) => !field || w.board.field.id === field)
  const rank = (w: Word) => (w.key in box ? (box[w.key] >= 4 ? 3 : box[w.key] * 0.4) : seen[w.key] ? 0.6 : 2)
  const list = pool.map((w) => ({ w, r: rank(w) + Math.random() * 1.4 })).sort((a, b) => a.r - b.r)
  const out: Word[] = []
  const used: Record<string, number> = {}
  for (const { w } of list) {
    if (out.length === ROUND) break
    if ((used[w.board.id] ?? 0) >= 2) continue
    used[w.board.id] = (used[w.board.id] ?? 0) + 1
    out.push(w)
  }
  const kinds: Kind[] = ['name', 'means', 'point', 'name', 'means', 'point', 'name', 'means', 'point', 'name']
  return shuffle(out).map((w, i) => {
    const alike = (d.mix[w.key] ?? []).map(([o]) => o)
    const near = shuffle(d.on[w.board.id].filter((o) => o !== w && !alike.includes(o)))
    const others = [...new Map([...alike, ...near].filter((o) => o.name !== w.name).map((o) => [o.name, o])).values()].slice(0, 3)
    return { w, kind: kinds[i % kinds.length], options: shuffle([w, ...others]) }
  })
}

/** Everyday words for it that do not contain the answer. */
const hint = (w: Word) => {
  const own = terms(w.name)
  return w.aka.find((a) => a.split(' ').length > 1 && !terms(a).some((t) => own.includes(t)))
}
const flat = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `

const ready = (b: HTMLButtonElement | null) => {
  if (!b) return
  window.scrollTo(0, 0)
  b.focus({ preventScroll: true })
}

export default function Practice() {
  const d = use(words())
  const [field, setField] = useState('')
  const [cards, setCards] = useState(() => deal(d, ''))
  const [i, setI] = useState(0)
  const [log, setLog] = useState<{ w: Word; ok: boolean }[]>([])
  const best = useStore((s) => s.best ?? 0)
  const learned = useStore((s) => Object.values(s.box).filter((n) => n >= 3).length)
  const start = (f = field) => (setField(f), setCards(deal(d, f)), setI(0), setLog([]))
  const card = cards[i]
  // Fetch this round's pictures up front, so Next never shows a gap.
  useEffect(() => void new Set(cards.map((c) => c.w.board.field.id)).forEach((f) => fetchScenes(f)?.catch(() => {})), [cards])
  const good = log.filter((x) => x.ok).length
  const answered = (ok: boolean) => {
    setLog([...log, { w: card.w, ok }])
    grade(card.w.key, ok)
    tick(ok ? 'right' : 'wrong')
    if (i === cards.length - 1) (store.set({ best: Math.max(best, good + +ok) }), setTimeout(() => tick('done'), 500))
  }
  const missed = log.filter((x) => !x.ok)
  return (
    <main className="page practicepage" style={{ '--c': card?.w.board.field.color ?? '#2563eb', '--ci': card?.w.board.field.ink ?? '#fff' } as never}>
      <div className="bar">
        <h1>Practice</h1>
        <div className="pips" role="img" aria-label={`Question ${Math.min(i + 1, cards.length)} of ${cards.length}`}>
          {cards.map((c, k) => (
            <i key={c.w.key} data-s={log[k] ? (log[k].ok ? 'ok' : 'bad') : k === i ? 'now' : undefined} />
          ))}
        </div>
        <select value={field} onChange={(e) => start(e.target.value)} aria-label="What to practice">
          <option value="">Everything</option>
          {FIELDS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>
      {card ? (
        <Suspense fallback={<div className="wait" />}>
          <Question key={i + card.w.key} card={card} d={d} onAnswer={answered} onNext={() => setI(i + 1)} last={i === cards.length - 1} />
        </Suspense>
      ) : (
        <section className="finish">
          <h2>
            {good} of {log.length}
          </h2>
          <p>{good === log.length ? 'Every one right.' : good >= 7 ? 'Solid. The ones you missed come back sooner.' : 'Good. The ones you missed come back until they stick.'}</p>
          {missed.length > 0 && (
            <ul>
              {missed.map(({ w }) => (
                <li key={w.key} style={{ '--c': w.board.field.color } as never}>
                  <a href={'#/b/' + w.key}>
                    <b>{w.name}</b> <span>{w.means}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="acts">
            <button className="btn main" onClick={() => start()} ref={ready}>
              Ten more
            </button>
            <a className="btn" href="#/">
              Back to the boards
            </a>
          </div>
          <small>
            Best round: {best} of {ROUND}. Words you know well: {learned}.
          </small>
        </section>
      )}
    </main>
  )
}

function Question({ card, d, onAnswer, onNext, last }: { card: Card; d: Dict; onAnswer: (ok: boolean) => void; onNext: () => void; last: boolean }) {
  const { w, options } = card
  const [kind, setKind] = useState(card.kind)
  const [got, setGot] = useState<Word | null>(null)
  useLayoutEffect(() => void window.scrollTo(0, 0), [])
  const [tried, setTried] = useState(false)
  const Scene = sceneOf(w.board)
  const list = d.on[w.board.id]
  const names = useMemo(() => Object.fromEntries(list.map((x) => [x.id, x.id === w.id && !got && kind === 'name' ? '?' : x.name])), [list, w, got, kind])
  const ok = got === w
  const from = useRef<string[]>([])
  const box = useRef<HTMLDivElement>(null)
  const pick = useCallback(
    (o: Word) => {
      if (got) return
      setGot(o)
      setTried(true)
      onAnswer(o === w)
    },
    [got, onAnswer, w],
  )
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (/SELECT|INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return
      if (got && (e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).tagName !== 'BUTTON') (e.preventDefault(), onNext())
      else if (!got && kind !== 'point' && options[+e.key - 1]) pick(options[+e.key - 1])
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  // If the answer is written on the part itself, ask about its meaning instead.
  useLayoutEffect(() => {
    if (kind === 'means') return
    const text = [...(box.current?.querySelectorAll(`[data-w="${w.id}"]`) ?? [])].map((e) => e.textContent).join(' ')
    if (text.length < 200 && flat(text).includes(flat(w.name.replace(/\s*\(.*\)/, '')))) setKind('means')
  }, [kind, w])
  const nick = hint(w)
  // On a phone the scene can be tall, so bring the part in question into view.
  const show = got || kind === 'name'
  useEffect(() => {
    if (!show) return
    const t = setTimeout(() => {
      const b = box.current
      const r = b?.querySelector(`[data-w="${w.id}"]`)?.getBoundingClientRect()
      if (!b || !r || b.scrollHeight <= b.clientHeight + 4) return
      const R = b.getBoundingClientRect()
      if (r.top < R.top + 50 || r.bottom > R.bottom - 20) b.scrollBy({ top: r.top + r.height / 2 - R.top - R.height / 2, behavior: calm() ? 'instant' : 'smooth' })
    }, 320)
    return () => clearTimeout(t)
  }, [show, w])
  const why = got && got !== w ? d.mix[w.key]?.find(([o]) => o.name === got.name)?.[1] : null
  return (
    <div className="quizgrid" data-kind={kind}>
      <div className="q">
        {kind === 'name' && <h2>What is this called?</h2>}
        {kind === 'means' && (
          <>
            <h2>{nick ? `Someone says “${nick}”. What is the real word?` : 'Which word fits this?'}</h2>
            {!nick && <p className="hint">{w.means}</p>}
          </>
        )}
        {kind === 'point' && (
          <h2>
            Click the <mark>{w.name.replace(/\s*\(.*\)/, '')}</mark>
          </h2>
        )}
        {kind !== 'point' && (
          <ol>
            {options.map((o, k) => (
              <li key={o.key}>
                <button type="button" disabled={!!got} onClick={() => pick(o)} data-s={got ? (o === w ? 'ok' : o === got ? 'bad' : 'off') : undefined}>
                  <kbd>{got && o === w ? <Check size={15} strokeWidth={3.5} /> : got === o ? <X size={15} strokeWidth={3.5} /> : k + 1}</kbd>
                  {o.name}
                </button>
              </li>
            ))}
          </ol>
        )}
        {kind === 'point' && !got && <p className="hint">Click the part in the picture. It has {list.length} named parts.</p>}
        {got && (
          <div className="why" role="status">
            <h3 data-s={ok ? 'ok' : 'bad'}>{ok ? 'Right.' : `That is ${kind === 'point' ? '' : 'something else. '}${kind === 'point' ? got.name + '.' : ''}`}</h3>
            <p>
              <b>{w.name}</b>: {w.means}
            </p>
            {got !== w && (
              <p>
                <b>{got.name}</b>: {got.means}
              </p>
            )}
            {why && <p>{why}</p>}
            <p className="use">“{w.say}”</p>
            <button className="btn main" onClick={onNext} autoFocus>
              {last ? 'See the result' : 'Next'} <ArrowRight size={17} aria-hidden />
            </button>
          </div>
        )}
      </div>
      <div
        className="pane"
        ref={box}
        onClickCapture={(e) => {
          const up: string[] = []
          for (let el = (e.target as Element).closest<HTMLElement>('[data-w]'); el; el = el.parentElement?.closest<HTMLElement>('[data-w]') ?? null) up.push(el.dataset.w!)
          from.current = up
        }}
      >
        <Stage
          names={names}
          sel={show ? w.id : null}
          onSel={() => {}}
          pinned
          className={show ? 'only' : ''}
          quiz={show ? undefined : { pick: (id) => kind === 'point' && pick(from.current.includes(w.id) ? w : (list.find((x) => x.id === id) ?? w)), right: null, wrong: null }}
        >
          <Scene sel={show || tried ? w.id : null} />
        </Stage>
      </div>
    </div>
  )
}
