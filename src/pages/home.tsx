import { Suspense, startTransition, use, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, Search as Glass } from 'lucide-react'
import { words, type Dict } from '../data'
import { BOARDS, FIELDS, PATHS, boardOf, type Board } from '../data/fields'
import { store, useStore } from '../lib'
import { fetchScene, sceneOf } from '../scenes'
import { Stage } from '../ui/stage'
import { CopyBtn, Say } from '../ui/card'
import { Shop, SHOP } from '../ui/shop'
import { EXAMPLES } from '../ui/finder'

export function Home({ onFind }: { onFind: (q?: string) => void }) {
  return (
    <main className="home">
      <section className="hero">
        <div className="pitch">
          <h1>Stop calling it “the thingy”.</h1>
          <p>Every part of every kind of software has a real name. Learn it, say it, and your AI agent builds what you meant.</p>
          <button className="bigfind" onClick={() => onFind()}>
            <Glass size={21} aria-hidden />
            <span>What is that thing called?</span>
          </button>
          <p className="eg">
            Try{' '}
            {EXAMPLES.slice(0, 3).map((e) => (
              <button key={e} onClick={() => onFind(e)}>
                {e}
              </button>
            ))}
          </p>
        </div>
        <Demo />
      </section>
      <Doors />
      <Wall />
      <footer className="foot">
        <p>
          Free. Nothing you type leaves this page. <a href="#/words">All words, A to Z</a> <a href="#/agents">Give these words to your agent</a> <a href="https://github.com/farisbadawi/thingy">Code on GitHub</a>
        </p>
        <Sound />
      </footer>
    </main>
  )
}
function Sound() {
  const on = useStore((s) => !!s.sound)
  return (
    <button aria-pressed={on} onClick={() => store.set({ sound: !on })}>
      {on ? 'Click sounds are on' : 'Click sounds are off'}
    </button>
  )
}

function Demo() {
  const d = use(words())
  const names = useMemo(() => Object.fromEntries(Object.entries(SHOP).map(([id, key]) => [id, d.by[key]?.name ?? id])), [d])
  const [sel, setSel] = useState('badge')
  const w = d.by[SHOP[sel]]
  return (
    <div className="demo" style={{ '--c': '#2563eb', '--ci': '#fff' } as never}>
      <Stage names={names} sel={sel} onSel={setSel}>
        <Shop />
      </Stage>
      <div className="line">
        <div key={w.key}>
          <p>{w.means}</p>
          <blockquote>
            <Say w={w} />
          </blockquote>
        </div>
        <CopyBtn text={w.say} />
      </div>
    </div>
  )
}

const DOORS = [
  ['ask', 'I know what I want, but not how to ask for it', 'Pick what you are building, tap the options, copy a prompt that works.'],
  ['broken', 'Something broke', 'Paste the error, or describe it. Get it in plain English, with what to say next.'],
  ['choose', 'I do not know which one to pick', 'Popup or panel? React or plain HTML? Short answers, with a safe default.'],
  ['practice', 'I want it to stick', 'Ten quick questions. The ones you miss come back.'],
]
const Doors = () => (
  <section className="doors" aria-label="What do you need?">
    {DOORS.map(([to, t, s]) => (
      <a key={to} href={'#/' + to}>
        <h2>{t}</h2>
        <p>{s}</p>
        <ArrowRight size={24} aria-hidden />
      </a>
    ))}
  </section>
)

function Wall() {
  const d = use(words())
  const [path, setPath] = useState<string | null>(null)
  const route = PATHS.find((p) => p.id === path)
  const seen = useStore((s) => s.seen)
  const last = Object.keys(seen).at(-1)?.split('/')[0]
  const n = Object.keys(seen).filter((k) => d.by[k]).length
  const [at, setAt] = useState(FIELDS[0].id)
  // Light up the subject you are reading.
  useEffect(() => {
    if (route) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(e.target.id)), { rootMargin: '-20% 0px -70% 0px' })
    document.querySelectorAll('.shelf[id]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [route])
  return (
    <>
      <section className="making">
        <h2>What are you making?</h2>
        <div role="group" aria-label="What are you making?">
          <button aria-pressed={!path} onClick={() => setPath(null)}>
            Everything
          </button>
          {PATHS.map((p) => (
            <button key={p.id} aria-pressed={path === p.id} onClick={() => setPath(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
        <p>
          {route ? `${route.boards.length} boards, in the order that helps most.` : `${d.names.toLocaleString('en')} words on ${BOARDS.length} working boards.`}
          {n > 1 && ` You have seen ${n}.`}
          {last && boardOf[last] && (
            <a href={'#/b/' + last}>
              Continue with {boardOf[last].title} <ArrowRight size={14} aria-hidden />
            </a>
          )}
        </p>
      </section>
      {route ? (
        <section className="shelf route" key={route.id}>
          <div className="wall">
            {route.boards.map((b, i) => (
              <Thumb key={b} b={boardOf[b]!} d={d} n={i + 1} />
            ))}
          </div>
        </section>
      ) : (
        <div className="shelves">
          <nav aria-label="Subjects">
            {FIELDS.map((f) => (
              <button key={f.id} aria-current={f.id === at ? 'true' : undefined} style={{ '--c': f.color } as never} onClick={() => document.getElementById(f.id)?.scrollIntoView({ behavior: 'instant' })}>
                {f.name}
              </button>
            ))}
          </nav>
          <div>
            {FIELDS.map((f) => (
              <section className="shelf" key={f.id} id={f.id} style={{ '--c': f.color, '--ci': f.ink } as never}>
                <h2>
                  <span>{f.name}</span>
                </h2>
                <div className="wall">
                  {f.boards.map((b) => (
                    <Thumb key={b.id} b={b} d={d} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

/**
 * The pictures are real scenes. Each one is built once, kept for a moment until it has settled, and then swapped for a still copy.
 * Still copies cost nothing while you scroll, never move by themselves, and are there at once when you come back to this page.
 * The building happens one at a time in the quiet moments between frames, the closest to the screen first.
 */
const stills = new Map<string, HTMLElement>()
const line = new Map<Element, { b: Board; build: () => void }>()
let going = 0
const idle = typeof requestIdleCallback === 'function' ? (f: () => void) => void requestIdleCallback(f, { timeout: 120 }) : (f: () => void) => void requestAnimationFrame(() => setTimeout(f))
const next = () => {
  clearTimeout(going)
  // Below the screen counts as closer than above it, because that is where people scroll.
  const far = (e: Element) => {
    const r = e.getBoundingClientRect()
    return r.bottom < 0 ? -r.bottom * 3 : Math.max(0, r.top - window.innerHeight)
  }
  const near = [...line].map(([e, x]) => ({ e, ...x, far: far(e) })).sort((a, b) => a.far - b.far)
  if (!near[0]) return void (going = 0)
  // Files come over the internet, so ask for the next dozen now and not when it is their turn.
  near.slice(0, 12).forEach((x) => fetchScene(x.b).catch(() => {}))
  line.delete(near[0].e)
  near[0].build()
  going = window.setTimeout(next, 400)
}
/** A copy looks the same only if it also gets what is not written in the HTML: typed text, ticks, drawings and scroll positions. */
const copy = (from: HTMLElement) => {
  const to = from.cloneNode(true) as HTMLElement
  const [a, b] = [from.querySelectorAll('*'), to.querySelectorAll('*')]
  const later: (() => void)[] = []
  a.forEach((x, i) => {
    const y = b[i]
    if (x instanceof HTMLInputElement) ((y as HTMLInputElement).value = x.value), ((y as HTMLInputElement).checked = x.checked)
    else if (x instanceof HTMLTextAreaElement || x instanceof HTMLSelectElement) (y as HTMLSelectElement).value = x.value
    else if (x instanceof HTMLCanvasElement && x.width && x.height) (y as HTMLCanvasElement).getContext('2d')?.drawImage(x, 0, 0)
    if (x.scrollTop || x.scrollLeft) {
      const [top, left] = [x.scrollTop, x.scrollLeft]
      later.push(() => y.scrollTo({ top, left, behavior: 'instant' }))
    }
  })
  return [to, () => later.forEach((f) => f())] as const
}

function Thumb({ b, d, n }: { b: Board; d: Dict; n?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  useLayoutEffect(() => {
    const el = frame.current!
    const old = stills.get(b.id)
    if (old) return void el.replaceChildren(old)
    // The file first, then the picture: React holds back anything that still loads while it is being shown.
    // A transition is built in small slices that give way to scrolling.
    line.set(el, { b, build: () => void fetchScene(b).then(() => startTransition(() => setLive(true)), () => {}) })
    if (!going) ((going = 1), idle(next))
    return () => void line.delete(el)
  }, [b])
  // The scene is on the page. Give it a moment to settle, then keep a still copy.
  const built = () => {
    if (going) idle(next)
    const t = setTimeout(() => {
      const from = box.current?.querySelector<HTMLElement>('.scene')
      if (!from || !frame.current) return
      const [to, after] = copy(from)
      stills.set(b.id, to)
      frame.current.replaceChildren(to)
      from.style.display = 'none'
      after()
      setLive(false)
    }, 700)
    return () => clearTimeout(t)
  }
  const list = d.on[b.id] ?? []
  const seen = useStore((s) => list.filter((w) => s.seen[w.key]).length)
  return (
    <a className="thumb" href={'#/b/' + b.id} style={{ '--c': b.field.color, '--ci': b.field.ink } as never} onPointerEnter={() => fetchScene(b).catch(() => {})}>
      <div className="mini" inert aria-hidden="true" ref={box}>
        {live && <Live b={b} then={built} />}
        <div ref={frame} />
      </div>
      <h3>
        {n && <small>{n}</small>}
        {b.title}
        {seen > 0 && seen === list.length && <Check size={17} strokeWidth={3} aria-label="All words seen" />}
      </h3>
      <p>{b.about}</p>
    </a>
  )
}
function Live({ b, then }: { b: Board; then: () => () => void }) {
  const Scene = sceneOf(b)
  const el = useRef<HTMLDivElement>(null)
  // Shrink a tall scene so all of it shows. If that would make it tiny, show its top instead of its middle.
  useLayoutEffect(() => {
    const [h, room] = [el.current!.offsetHeight, 212]
    const z = Math.min(0.49, Math.max(0.36, room / h))
    el.current!.style.scale = String(z)
    if (h * z > room + 2) el.current!.style.top = '0'
  }, [])
  useEffect(then, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Suspense>
      <div className="scene" ref={el}>
        <Scene sel={null} />
      </div>
    </Suspense>
  )
}
