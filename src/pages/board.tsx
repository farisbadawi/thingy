import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw, Target } from 'lucide-react'
import { words, type Dict, type Word } from '../data'
import { BOARDS, FIELDS, boardOf, type Board } from '../data/fields'
import { go, mark, store, tick, useStore } from '../lib'
import { fetchScene, roomOf, sceneOf } from '../scenes'
import { Stage } from '../ui/stage'
import { WordCard } from '../ui/card'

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

function View({ b, d, word }: { b: Board; d: Dict; word?: string }) {
  const list = d.on[b.id]
  const [sel, setSel] = useState<string>(word && d.by[b.id + '/' + word] ? word : list[0].id)
  const [peek, setPeek] = useState<string | null>(null)
  const [test, setTest] = useState(false)
  const seenAll = useStore((s) => s.seen)
  const fresh = useStore((s) => !s.known)
  const names = useMemo(() => Object.fromEntries(list.map((w) => [w.id, w.name])), [list])
  const Scene = sceneOf(b)
  const w = d.by[b.id + '/' + sel]
  const i = list.indexOf(w)
  const next = BOARDS[BOARDS.indexOf(b) + 1]

  useEffect(() => {
    if (word && names[word]) setSel(word)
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
  const pick = useCallback(
    (id: string) => {
      setSel(id)
      mark(`b/${b.id}/${id}`)
      tick()
    },
    [b],
  )
  const step = (by: number) => {
    const to = list[i + by]
    if (to) pick(to.id)
    else if (by > 0 && next) go('b/' + next.id)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (test || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) || (e.target as HTMLElement).closest('[data-keys]') || document.querySelector('dialog[open]')) return
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (by && list[i + by]) (e.preventDefault(), pick(list[i + by].id))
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
  const Steps = (
    <div className="steps">
      <button className="btn" onClick={() => step(-1)} disabled={i === 0} aria-label="Previous word">
        <ArrowLeft size={18} aria-hidden />
      </button>
      <span>
        {i + 1} of {list.length}
      </span>
      <button className="btn main" onClick={() => step(1)} disabled={i === list.length - 1 && !next}>
        {i < list.length - 1 ? 'Next word' : 'Next board'} <ArrowRight size={18} aria-hidden />
      </button>
    </div>
  )

  return (
    <>
      <section className="mid">
        <div className="head">
          <div>
            <h1>{b.title}</h1>
            <p>{test ? 'Click the part you are asked for.' : b.tryit}</p>
          </div>
          <button className="btn" onClick={() => setTest(!test)}>
            {test ? <RotateCcw size={16} aria-hidden /> : <Target size={16} aria-hidden />}
            {test ? 'Stop' : 'Test me'}
          </button>
        </div>
        {test ? (
          <Test b={b} list={list} names={names} onDone={() => setTest(false)} />
        ) : (
          <div className="live">
            <Stage room={roomOf(b)} names={names} sel={sel} onSel={(x) => (pick(x), fresh && store.set({ known: 1 }))} peek={peek}>
              <Scene sel={sel} />
            </Stage>
            {fresh && (
              <p className="tip">
                <span className="mouse">Point at anything to see its name. Click it to learn it.</span>
                <span className="touch">Tap anything in the picture to learn its name.</span>
              </p>
            )}
          </div>
        )}
        <div className="chips" role="group" aria-label="Words on this board" ref={strip} onPointerLeave={() => setPeek(null)}>
          {list.map((x) => (
            <button key={x.id} aria-pressed={x === w && !test} className={seenAll[x.key] ? 'seen' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(x.id)} onClick={() => (setTest(false), setPeek(null), pick(x.id))}>
              {x.name}
            </button>
          ))}
        </div>
      </section>
      <aside className="side" aria-live="polite">
        <div className="read">{test ? <TestNote /> : <WordCard w={w} d={d} onOpen={open} />}</div>
        {!test && Steps}
      </aside>
      {!test && (
        <div className="dock">
          <button onClick={() => document.querySelector('.side')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            <b>{w.name}</b>
            <span>{w.means}</span>
          </button>
          <button className="btn main" onClick={() => step(1)} aria-label={i < list.length - 1 ? 'Next word' : 'Next board'}>
            <ArrowRight size={20} aria-hidden />
          </button>
        </div>
      )}
    </>
  )
}
const TestNote = () => (
  <div className="card">
    <h2>Test yourself</h2>
    <p className="means">You get a name. Click the part it belongs to. Two tries each, and the ones you miss come back sooner in Practice.</p>
  </div>
)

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
export const grade = (key: string, ok: boolean) => {
  const { box } = store.get()
  store.set({ box: { ...box, [key]: ok ? Math.min(5, (box[key] ?? 0) + 1) : 0 } })
}

function Test({ b, list, names, onDone }: { b: Board; list: Word[]; names: Record<string, string>; onDone: () => void }) {
  const Scene = sceneOf(b)
  const wrap = useRef<HTMLDivElement>(null)
  const [deck, setDeck] = useState<Word[]>([])
  const [i, setI] = useState(0)
  const [miss, setMiss] = useState<string | null>(null)
  const [shown, setShown] = useState<string | null>(null)
  const [good, setGood] = useState(0)
  const tries = useRef(0)
  const wait = useRef(0)
  // Only ask about parts that are on screen right now.
  const deal = useCallback(() => {
    const here = new Set([...(wrap.current?.querySelectorAll<HTMLElement>('[data-w]') ?? [])].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions)).map((e) => e.dataset.w))
    setDeck(shuffle(list.filter((w) => here.has(w.id))).slice(0, 8))
    setI(0)
    setGood(0)
    tries.current = 0
  }, [list])
  useEffect(() => {
    const t = setTimeout(deal, 60)
    return () => (clearTimeout(t), clearTimeout(wait.current))
  }, [deal])
  const ask = deck[i]
  const over = deck.length > 0 && !ask
  const answer = (ids: string[]) => {
    if (!ask || shown) return
    const ok = ids.includes(ask.id)
    if (ok || tries.current > 0) {
      if (ok && !tries.current) setGood(good + 1)
      grade(ask.key, ok && !tries.current)
      tick(ok ? 'right' : 'wrong')
      setMiss(ok ? null : ids[0])
      setShown(ask.id)
      wait.current = window.setTimeout(
        () => {
          tries.current = 0
          setShown(null)
          setMiss(null)
          setI(i + 1)
          if (i + 1 === deck.length) tick('done')
        },
        ok ? 950 : 1900,
      )
    } else {
      tries.current = 1
      tick('wrong')
      setMiss(ids[0])
    }
  }
  return (
    <div className="live testwrap" ref={wrap}>
      <Stage room={roomOf(b)} names={names} sel={null} quiz={{ pick: answer, right: shown, wrong: miss }}>
        <Scene sel={null} />
      </Stage>
      <div className="ask" role="status">
        {over ? (
          <>
            <b>
              {good} of {deck.length} first time
            </b>
            <span>{good === deck.length ? 'You know this board.' : 'Go again, or look at the ones you missed.'}</span>
            <button className="btn" onClick={deal}>
              Go again
            </button>
            <button className="btn main" onClick={onDone}>
              Done
            </button>
          </>
        ) : ask ? (
          <>
            <small>
              {i + 1} of {deck.length}
            </small>
            <span>Click the</span>
            <b key={ask.id}>{ask.name}</b>
            {miss && !shown && <em>That is the {names[miss]}. One more try.</em>}
          </>
        ) : null}
      </div>
    </div>
  )
}
