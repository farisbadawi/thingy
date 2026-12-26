import { use, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw, X } from 'lucide-react'
import { bare, flat, spots, words, type Dict, type Word } from '../data'
import { BOARDS, FIELDS, boardOf, type Board } from '../data/fields'
import { meantBy } from '../data/picks'
import { go, mark, store, tick, useStore } from '../lib'
import { fetchScene, roomOf, sceneOf } from '../scenes'
import { Stage, clickable } from '../ui/stage'
import { Tape, WordCard } from '../ui/card'

export default function BoardPage({ id, word }: { id: string; word?: string }) {
  const d = use(words())
  const b = boardOf[id]
  if (!b || !d.on[id])
    return (
      <main className="sorry">
        <h1>No board with that name</h1>
        <p>It may have moved. Every board is on the home page.</p>
        <a className="btn main" href="#/">
          See all boards
        </a>
      </main>
    )
  // The list of boards stays put while the board next to it changes.
  return (
    <main className="boardpage" style={{ '--c': b.field.color, '--ci': b.field.ink } as never}>
      <Rail b={b} d={d} />
      <View key={b.id} b={b} d={d} word={word} />
    </main>
  )
}

const TEST = 8
type Mode = 'learn' | 'try' | 'test'
const MODES: [Mode, string][] = [
  ['learn', 'Learn'],
  ['try', 'Try it'],
  ['test', 'Test me'],
]

/** One board, three ways: read the picture, use the real thing, or be asked about it. A click only ever does one of these. */
function View({ b, d, word }: { b: Board; d: Dict; word?: string }) {
  const list = d.on[b.id]
  const look = use(spots())[b.id] ?? {}
  const [sel, setSel] = useState<string>(word && d.by[b.id + '/' + word] ? word : list[0].id)
  // The word the scene opens itself up for. Only the list changes it, so a click in the picture never moves the picture.
  const [show, setShow] = useState(sel)
  const [peek, setPeek] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('learn')
  // Shown for a moment when a click hits something that has no word.
  const [note, setNote] = useState(0)
  const [used, setUsed] = useState<string | null>(null)
  const [run, setRun] = useState(0)
  const seenAll = useStore((s) => s.seen)
  const names = useMemo(() => Object.fromEntries(list.map((w) => [w.id, w.name])), [list])
  const Scene = sceneOf(b)
  const w = d.by[b.id + '/' + sel]
  const i = list.indexOf(w)
  const next = BOARDS[BOARDS.indexOf(b) + 1]
  const stage = useRef<HTMLDivElement>(null)
  const test = useTest(d, list, names, look, mode === 'test', stage)

  useEffect(() => {
    if (word && names[word]) (setSel(word), setShow(word))
  }, [word, names])
  useEffect(() => {
    document.title = `${w.name} · ${b.title} · Thingy`
    return () => void (document.title = 'Thingy: find the real name for anything in software')
  }, [b, w])
  useEffect(() => {
    if (!store.get().seen[w.key]) store.set({ seen: { ...store.get().seen, [w.key]: 1 } })
  }, [w])
  // Get the next board ready while you read this one.
  useEffect(() => void (next && setTimeout(() => fetchScene(next).catch(() => {}), 400)), [next])
  const to = (m: Mode) => {
    setMode(m)
    setNote(0)
    setUsed(null)
    setPeek(null)
    if (m === 'test') test.deal()
    if (window.innerWidth < 861) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const pick = useCallback(
    (id: string) => {
      setSel(id)
      setShow(id)
      setNote(0)
      setMode('learn')
      mark(`b/${b.id}/${id}`)
      tick()
    },
    [b],
  )
  const point = useCallback(
    (id: string) => {
      setSel(id)
      setNote(0)
      mark(`b/${b.id}/${id}`)
      tick()
    },
    [b],
  )
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (mode !== 'learn' || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) || document.querySelector('dialog[open]')) return
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (by && list[i + by]) (e.preventDefault(), pick(list[i + by].id))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  useEffect(() => {
    if (!test.four || test.end) return
    const key = (e: KeyboardEvent) => {
      const o = test.four?.[+e.key - 1]
      if (o && o.id !== test.miss && !e.metaKey && !e.ctrlKey && !e.altKey && !document.querySelector('dialog[open]')) test.answer([o.id])
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const open = (x: Word) => (x.board === b ? pick(x.id) : go('b/' + x.key))
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const s = strip.current
    const c = s?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (s && c && s.scrollWidth > s.clientWidth) s.scrollTo({ left: c.offsetLeft - s.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' })
  }, [sel])

  const meant = useCallback((control: Element) => meantBy(control, b.id, list), [b, list])
  const { ask, end, miss, four } = test
  const about = ask && end ? ask : null
  const onward = next ? { t: 'Next board', run: () => go('b/' + next.id) } : { t: 'All boards', run: () => go('') }
  // The big button is always in the same place and always says what comes next.
  const main = mode === 'learn' ? (i < list.length - 1 ? { t: 'Next word', run: () => pick(list[i + 1].id) } : { t: 'Now try it', run: () => to('try') }) : mode === 'try' ? { t: 'Test me', run: () => to('test') } : !ask ? onward : end ? { t: test.i + 1 < test.deck.length ? 'Next question' : 'See my score', run: test.next } : null
  const count = `Question ${test.i + 1} of ${test.deck.length}.`
  const said = !ask
    ? ''
    : end === 'right'
      ? 'Right.'
      : end === 'late'
        ? 'Right, on the second try.'
        : four
          ? end === 'lost' ? `Not “${names[miss!]}” either. It is “${ask.name}”.` : end === 'told' ? `It is “${ask.name}”.` : miss ? `Not “${names[miss]}”. Have one more try.` : `Pick the word that fits. ${count}`
          : end === 'lost' ? `That is “${names[miss!]}”. The right part is lit up in green.` : end === 'told' ? 'Here it is, lit up in green.' : miss ? `That is “${names[miss]}”. Have one more try.` : `Click it in the picture. ${count}`
  const right = test.log.filter(Boolean).length
  const score = right === test.deck.length ? 'You know this board.' : 'The ones you missed come back sooner in Practice.'
  const usedWord = used ? d.by[b.id + '/' + used] : null

  return (
    <>
      <section className="mid" data-mode={mode}>
        <div className="head">
          {mode !== 'test' ? (
            <div>
              <h1 style={{ '--n': b.title.length } as never}>{b.title}</h1>
              <p key={note}>{mode === 'try' ? 'It works like the real thing. Play with it.' : note ? 'No word on that one. Use it in Try it.' : 'Click any part to learn what it is called.'}</p>
            </div>
          ) : (
            <div role="status">
              <h1 style={{ '--n': ask && !(four && !end) ? ask.name.length + 7 : 22 } as never}>
                {ask && four ? (
                  end ? <mark key={ask.id}>{ask.name}</mark> : 'Which word means this?'
                ) : ask ? (
                  <>
                    Find <mark key={ask.id}>{ask.name}</mark>
                  </>
                ) : test.deck.length ? (
                  `${right} of ${test.deck.length} on the first try`
                ) : (
                  'Getting your questions'
                )}
              </h1>
              <p data-s={end === 'right' || end === 'late' ? 'ok' : miss ? 'bad' : undefined}>{ask ? (note && !end && !four ? 'Nothing there has a name. Try another spot.' : said) : test.deck.length ? score : ''}</p>
            </div>
          )}
          <div className="modes" role="group" aria-label="What do you want to do with this board?">
            {MODES.map(([m, t]) => (
              <button key={m + (m === 'try' ? note : '')} data-nudge={(m === 'try' && mode === 'learn' && note > 0) || undefined} aria-pressed={m === mode} onClick={() => m !== mode && to(m)}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="live" ref={stage}>
          {mode === 'test' ? (
            <Stage key={'test' + test.round} className={four && !end ? 'rest' : ''} locked={!!four} room={roomOf(b)} names={names} sel={null} onNone={() => setNote(note + 1)} quiz={{ pick: (ids) => (setNote(0), test.answer(ids)), right: end ? ask?.id : null, wrong: four ? null : miss }}>
              <Scene sel={four && end ? ask!.id : null} />
            </Stage>
          ) : (
            <Stage key={run} room={roomOf(b)} names={names} sel={sel} onSel={point} meant={meant} onMeant={pick} onNone={(control) => control && setNote(note + 1)} peek={peek} live={mode === 'try'} onUse={setUsed}>
              <Scene sel={mode === 'try' ? null : show} />
            </Stage>
          )}
          {four && !end && (
            <div className="four" key={ask!.id}>
              <p>{veiled(ask!)}</p>
              <div role="group" aria-label="Pick the word that fits">
                {four.map((o, k) => (
                  <button key={o.id} disabled={o.id === miss} onClick={() => test.answer([o.id])}>
                    <kbd>{o.id === miss ? <X size={15} strokeWidth={3.5} /> : k + 1}</kbd>
                    {o.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="chips" role="group" aria-label="Words on this board" ref={strip} onPointerLeave={() => setPeek(null)} inert={mode === 'test'}>
          {list.map((x) => (
            <button key={x.id} aria-pressed={x === w && mode === 'learn'} onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(x.id)} onClick={() => (setPeek(null), pick(x.id))}>
              {seenAll[x.key] && <Check size={13} strokeWidth={3.2} aria-label="Seen" />}
              {x.name}
            </button>
          ))}
        </div>
      </section>
      <aside className="side" aria-live="polite">
        <div className="read" key={mode === 'learn' ? w.key : mode + (ask?.id ?? '')}>
          {mode === 'learn' && <WordCard w={w} d={d} look={look[w.id]} onOpen={open} />}
          {mode === 'try' && (
            <div className="card">
              <h2>Your turn</h2>
              <p className="means">{b.tryit}</p>
              <p className="quiet">It works like the real thing, and nothing here can break.</p>
              {usedWord ? (
                <div className="used" key={usedWord.key}>
                  <h3>You just used</h3>
                  <b>{usedWord.name}</b>
                  <p>{usedWord.means}</p>
                  <button className="btn" onClick={() => pick(usedWord.id)}>
                    Read about it
                  </button>
                </div>
              ) : (
                <div className="used none">
                  <p>When you use a part that has a name, it shows up here.</p>
                </div>
              )}
            </div>
          )}
          {mode === 'test' && (ask || test.deck.length > 0) && (
            <div className="card">
              <div className="pips" role="img" aria-label={`Question ${Math.min(test.i + 1, test.deck.length)} of ${test.deck.length}`}>
                {test.deck.map((c, k) => (
                  <i key={c.id} data-s={k < test.log.length ? (test.log[k] ? 'ok' : 'bad') : k === test.i ? 'now' : undefined} />
                ))}
              </div>
              {about ? (
                <>
                  <Tape w={about} look={look[about.id]} />
                  <p className="means">{about.means}</p>
                  {miss && miss !== about.id && (
                    <div className="used">
                      <h3>{four ? 'You picked' : 'You clicked'}</h3>
                      <b>{names[miss]}</b>
                      <p>{d.by[b.id + '/' + miss].means}</p>
                    </div>
                  )}
                </>
              ) : four ? (
                <p className="means">You get a meaning. Pick the word that fits it. You have two tries.</p>
              ) : ask ? (
                test.clue ? (
                  <>
                    <h3>Your clue</h3>
                    <p className="means">{ask.means}</p>
                  </>
                ) : (
                  <>
                    <p className="means">You get a name. Click the part of the picture that it belongs to. You have two tries.</p>
                    <button className="btn" onClick={() => test.setClue(true)}>
                      Give me a clue
                    </button>
                  </>
                )
              ) : (
                <>
                  <h2>{right === test.deck.length ? 'All of them' : 'Look at these again'}</h2>
                  <ul className="again">
                    {test.deck.map((x, k) => (
                      test.log[k] ? null : (
                        <li key={x.id}>
                          <button onClick={() => pick(x.id)}>
                            <b>{x.name}</b>
                            <span>{x.means}</span>
                          </button>
                        </li>
                      )
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
        <div className="steps">
          {mode === 'learn' && (
            <>
              <button className="btn" onClick={() => pick(list[i - 1].id)} disabled={i === 0} aria-label="Previous word">
                <ArrowLeft size={18} aria-hidden />
              </button>
              <span>
                {i + 1} of {list.length}
              </span>
            </>
          )}
          {mode === 'try' && (
            <button className="btn" onClick={() => (setRun(run + 1), setUsed(null))}>
              <RotateCcw size={16} aria-hidden /> Start over
            </button>
          )}
          {mode === 'test' && !ask && (
            <button className="btn" onClick={test.deal}>
              <RotateCcw size={16} aria-hidden /> Go again
            </button>
          )}
          {mode === 'test' && ask && !end && (
            <button className="btn" onClick={test.tell}>
              Show me
            </button>
          )}
          {main && (
            <button className="btn main" key={mode + (ask?.id ?? '')} onClick={main.run} ref={mode === 'test' && end ? focus : undefined}>
              {main.t} <ArrowRight size={18} aria-hidden />
            </button>
          )}
        </div>
      </aside>
      <div className="dock">
        <button onClick={() => document.querySelector('.side')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          {mode === 'learn' && (
            <>
              <b>{w.name}</b>
              <span>{w.means}</span>
            </>
          )}
          {mode === 'try' && (
            <>
              <b>{usedWord ? usedWord.name : 'Your turn'}</b>
              <span>{usedWord ? usedWord.means : b.tryit}</span>
            </>
          )}
          {mode === 'test' && (
            <>
              <b>{ask ? (end ? ask.name : four ? 'Which word fits?' : `Find: ${ask.name}`) : `${right} of ${test.deck.length}`}</b>
              <span>{ask ? said : score}</span>
            </>
          )}
        </button>
        {main ? (
          <button className={'btn main' + (mode === 'learn' && i < list.length - 1 ? ' arrow' : '')} onClick={main.run} aria-label={main.t}>
            {mode === 'learn' && i < list.length - 1 ? <ArrowRight size={20} aria-hidden /> : main.t.replace(' question', '')}
          </button>
        ) : (
          <button className="btn" onClick={test.tell}>
            Show me
          </button>
        )}
      </div>
    </>
  )
}
const focus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true })

/**
 * First the parts you can click in the picture, then "which word means this" for everything else:
 * parts that only show up later, ideas without a part of their own, and parts with their name written on them.
 * Two tries each, and nothing moves on until you say so.
 */
function useTest(d: Dict, list: Word[], names: Record<string, string>, look: Record<string, string>, on: boolean, stage: RefObject<HTMLDivElement | null>) {
  const [deck, setDeck] = useState<(Word & { four?: Word[] })[]>([])
  const [round, setRound] = useState(0)
  const [i, setI] = useState(0)
  const [miss, setMiss] = useState<string | null>(null)
  const [end, setEnd] = useState<'right' | 'late' | 'lost' | 'told' | null>(null)
  const [log, setLog] = useState<boolean[]>([])
  const [clue, setClue] = useState(false)
  const fresh = () => (setMiss(null), setEnd(null), setClue(false))
  const deal = () => (setDeck([]), setRound(round + 1), setI(0), setLog([]), fresh())
  useEffect(() => {
    if (!on || deck.length) return
    let t = 0
    const start = (tries: number) => {
      const here = clickable(stage.current, names)
      // The picture may still be on its way. Wait for it a moment, but never leave the page without a question.
      if (!here.size && tries < 8) return void (t = window.setTimeout(start, 80, tries + 1))
      const told = (w: Word) => [...(stage.current?.querySelectorAll(`.scene [data-w="${w.id}"]`) ?? [])].some((e) => e.textContent!.length < 200 && flat(e.textContent!).includes(flat(bare(w.name))))
      const find = shuffle(list.filter((w) => here.has(w.id) && !look[w.id]?.startsWith('~') && !told(w)))
      const which = shuffle(list.filter((w) => !find.includes(w)))
      const n = Math.min(find.length, Math.max(5, TEST - which.length))
      setDeck([...find.slice(0, n), ...which.slice(0, TEST - n).map((w) => ({ ...w, four: choices(d, w, true) }))])
    }
    start(0)
    return () => clearTimeout(t)
  }, [on, deck, d, list, names, look, stage])
  const ask: (Word & { four?: Word[] }) | undefined = deck[i]
  const close = (how: NonNullable<typeof end>) => {
    grade(ask.key, how === 'right')
    setLog([...log, how === 'right'])
    setEnd(how)
  }
  const answer = (ids: string[]) => {
    if (!ask || end) return
    const ok = ids.includes(ask.id)
    tick(ok ? 'right' : 'wrong')
    if (ok) return (setMiss(null), close(miss ? 'late' : 'right'))
    setMiss(ids[0])
    if (miss) close('lost')
  }
  const next = () => {
    fresh()
    setI(i + 1)
    if (i + 1 === deck.length) tick('done')
  }
  return { deck, round, i, ask, four: ask?.four, miss, end, log, clue, setClue, deal, answer, next, tell: () => ask && !end && (setMiss(null), close('told')) }
}

function Rail({ b, d }: { b: Board; d: Dict }) {
  const seen = useStore((s) => s.seen)
  const [open, setOpen] = useState(b.field.id)
  const box = useRef<HTMLElement>(null)
  useEffect(() => setOpen(b.field.id), [b])
  useEffect(() => {
    const t = setTimeout(() => {
      const [a, n] = [box.current?.querySelector<HTMLElement>('[aria-current]'), box.current]
      if (!a || !n) return
      const [r, R] = [a.getBoundingClientRect(), n.getBoundingClientRect()]
      if (r.top < R.top + 40 || r.bottom > R.bottom - 40) n.scrollBy({ top: r.top - R.top - R.height / 3, behavior: 'smooth' })
    }, 320)
    return () => clearTimeout(t)
  }, [b])
  return (
    <nav className="rail" aria-label="Boards" ref={box}>
      {FIELDS.map((f) => (
        <div key={f.id} className={f.id === open ? 'open' : ''} style={{ '--c': f.color, '--ci': f.ink } as never}>
          <button aria-expanded={f.id === open} onClick={() => setOpen(f.id === open ? '' : f.id)}>
            {f.name}
            <ChevronDown size={15} aria-hidden />
          </button>
          <div className="fold" inert={f.id !== open}>
            <ul>
              {f.boards.map((x) => {
                const n = d.on[x.id]?.filter((w) => seen[w.key]).length ?? 0
                const all = d.on[x.id]?.length ?? 1
                return (
                  <li key={x.id}>
                    <a href={'#/b/' + x.id} aria-current={x === b ? 'page' : undefined} onPointerEnter={() => fetchScene(x).catch(() => {})}>
                      {x.title}
                      {n === all ? <Check size={15} strokeWidth={3} aria-label="All words seen" /> : null}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      ))}
    </nav>
  )
}

export const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
/** The right word and three others, first the ones it is easily mixed up with. */
export function choices(d: Dict, w: Word, here = false): Word[] {
  const alike = (d.mix[w.key] ?? []).map(([o]) => o).filter((o) => !here || o.board === w.board)
  const near = shuffle(d.on[w.board.id].filter((o) => o.id !== w.id && !alike.includes(o)))
  const others = [...new Map([...alike, ...near].filter((o) => bare(o.name) !== bare(w.name)).map((o) => [bare(o.name), o])).values()]
  return shuffle([w, ...others.slice(0, 3)])
}
/** The meaning, with the word itself blanked out where it would give the answer away. */
export const veiled = (w: Word) => w.means.replace(new RegExp(`\\b${bare(w.name).replace(/[^\w ]/g, '.')}\\b`, 'gi'), '____')
export const grade = (key: string, ok: boolean) => {
  const { box } = store.get()
  store.set({ box: { ...box, [key]: ok ? Math.min(5, (box[key] ?? 0) + 1) : 0 } })
}
