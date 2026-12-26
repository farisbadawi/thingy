import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw, Target } from 'lucide-react'
import { words, type Dict, type Word } from '../data'
import { BOARDS, FIELDS, boardOf, type Board } from '../data/fields'
import { go, mark, store, tick, useStore } from '../lib'
import { sceneOf } from '../scenes'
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
  return <View b={b} d={d} word={word} />
}

function View({ b, d, word }: { b: Board; d: Dict; word?: string }) {
  const list = d.on[b.id]
  const [sel, setSel] = useState<string | null>(word && d.by[b.id + '/' + word] ? word : null)
  const [pinned, setPinned] = useState(!!sel)
  const [test, setTest] = useState(false)
  const seenAll = useStore((s) => s.seen)
  const seen = useMemo(() => new Set(list.filter((w) => seenAll[w.key]).map((w) => w.id)), [list, seenAll])
  const names = useMemo(() => Object.fromEntries(list.map((w) => [w.id, w.name])), [list])
  const Scene = sceneOf(b)
  const w = sel ? d.by[b.id + '/' + sel] : null
  const at = BOARDS.indexOf(b)
  const [prev, next] = [BOARDS[at - 1], BOARDS[at + 1]]

  useEffect(() => {
    if (word && word !== sel && names[word]) (setSel(word), setPinned(true))
  }, [word]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    document.title = `${w ? w.name + ' · ' : ''}${b.title} · Thingy`
    return () => void (document.title = 'Thingy: find the real name for anything in software')
  }, [b, w])
  const pick = useCallback(
    (id: string) => {
      setSel(id)
      mark(`b/${b.id}/${id}`)
      const key = b.id + '/' + id
      if (!store.get().seen[key]) {
        tick()
        store.set({ seen: { ...store.get().seen, [key]: 1 } })
      }
    },
    [b],
  )
  useEffect(() => {
    if (sel && !store.get().seen[b.id + '/' + sel]) store.set({ seen: { ...store.get().seen, [b.id + '/' + sel]: 1 } })
  }, [b, sel])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (test || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) || (e.target as HTMLElement).closest('[data-keys]') || document.querySelector('dialog[open]')) return
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (e.key === 'Escape') (setPinned(false), setSel(null), mark('b/' + b.id))
      if (!step) return
      const i = list.findIndex((x) => x.id === sel)
      pick(list[(i + step + list.length) % list.length].id)
      setPinned(true)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const open = (x: Word) => (x.board === b ? (pick(x.id), setPinned(true)) : go('b/' + x.key))
  const all = seen.size === list.length

  return (
    <main className="boardpage" style={{ '--c': b.field.color, '--ci': b.field.ink } as never}>
      <Rail b={b} seen={seenAll} d={d} />
      <section className="mid">
        <div className="head">
          <div>
            <h1>{b.title}</h1>
            <p>{test ? 'Click the part you are asked for.' : b.tryit}</p>
          </div>
          <button className={'btn' + (all && !test ? ' main' : '')} onClick={() => setTest(!test)}>
            {test ? <RotateCcw size={16} aria-hidden /> : <Target size={16} aria-hidden />}
            {test ? 'Stop the test' : 'Test me'}
          </button>
        </div>
        <Suspense fallback={<div className="stage" aria-busy="true" />}>
          {test ? (
            <Test b={b} list={list} names={names} onDone={() => setTest(false)} />
          ) : (
            <Stage names={names} sel={sel} onSel={pick} pinned={pinned} onPin={(p) => setPinned(!!p)} seen={seen} className="hero-name">
              <Scene sel={sel} />
            </Stage>
          )}
        </Suspense>
        <div className="chips" role="group" aria-label="Words on this board">
          {list.map((x) => (
            <button key={x.id} aria-pressed={x.id === sel} onClick={() => (setTest(false), pick(x.id), setPinned(true))}>
              {seen.has(x.id) && <Check size={13} aria-hidden />}
              {x.name}
            </button>
          ))}
        </div>
      </section>
      <aside className="side" aria-live="polite">
        {w && !test ? (
          <WordCard w={w} d={d} onOpen={open} />
        ) : (
          <div className="card intro">
            <h2>{b.about}</h2>
            <p className="means">
              Point at any ring to get its real name. Click to hold it still. {list.length} words here, {seen.size} seen.
            </p>
          </div>
        )}
        <div className="nextup">
          {prev && (
            <a href={'#/b/' + prev.id}>
              <ArrowLeft size={16} aria-hidden />
              {prev.title}
            </a>
          )}
          {next && (
            <a href={'#/b/' + next.id}>
              {next.title}
              <ArrowRight size={16} aria-hidden />
            </a>
          )}
        </div>
      </aside>
    </main>
  )
}

function Rail({ b, seen, d }: { b: Board; seen: Record<string, 1>; d: Dict }) {
  const [open, setOpen] = useState(b.field.id)
  return (
    <nav className="rail" aria-label="Boards">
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
                    <a href={'#/b/' + x.id} aria-current={x === b ? 'page' : undefined}>
                      {x.title}
                      {n > 0 && <i title={`${n} of ${all} words seen`} style={{ '--p': n / all } as never} />}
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
    return () => clearTimeout(t)
  }, [deal])
  const ask = deck[i]
  const over = deck.length > 0 && !ask
  const answer = (id: string, inside: string[]) => {
    if (!ask || shown) return
    const ok = id === ask.id || inside.includes(ask.id)
    if (ok || tries.current > 0) {
      if (ok && !tries.current) setGood(good + 1)
      grade(ask.key, ok && !tries.current)
      tick(ok ? 'right' : 'wrong')
      setMiss(ok ? null : id)
      setShown(ask.id)
      setTimeout(() => {
        tries.current = 0
        setShown(null)
        setMiss(null)
        setI(i + 1)
        if (i + 1 === deck.length) tick('done')
      }, ok ? 950 : 1900)
    } else {
      tries.current = 1
      tick('wrong')
      setMiss(id)
    }
  }
  const from = useRef<string[]>([])
  return (
    <div className="testwrap" ref={wrap} onClickCapture={(e) => {
      const up: string[] = []
      for (let el = (e.target as Element).closest<HTMLElement>('[data-w]'); el; el = el.parentElement?.closest<HTMLElement>('[data-w]') ?? null) up.push(el.dataset.w!)
      from.current = up
    }}>
      <Stage names={names} sel={null} onSel={() => {}} quiz={{ pick: (id) => answer(id, from.current), right: shown, wrong: miss }}>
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
