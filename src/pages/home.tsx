import { Suspense, use, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Search as Glass } from 'lucide-react'
import { words, type Dict } from '../data'
import { BOARDS, FIELDS, PATHS, boardOf, type Board } from '../data/fields'
import { calm, store, useStore } from '../lib'
import { sceneOf } from '../scenes'
import { Stage } from '../ui/stage'
import { CopyBtn, Say } from '../ui/card'
import { Shop, SHOP } from '../ui/shop'
import { EXAMPLES } from '../ui/finder'

export function Home({ onFind }: { onFind: () => void }) {
  return (
    <main className="home">
      <section className="hero">
        <div className="pitch">
          <h1>Stop calling it “the thingy”.</h1>
          <p>Point at any part of any software. Get its real name, what it means in plain English, and the exact sentence to tell your AI agent.</p>
          <button className="bigfind" onClick={onFind}>
            <Glass size={20} aria-hidden />
            <span>Describe the thingy</span>
          </button>
          <p className="eg">
            Try{' '}
            {EXAMPLES.slice(0, 2).map((e, i) => (
              <span key={e}>
                {i > 0 && ' or '}“{e}”
              </span>
            ))}
            .
          </p>
        </div>
        <Suspense fallback={<div className="stage" />}>
          <Demo />
        </Suspense>
      </section>
      <Wall />
      <footer className="foot">
        <p>
          Free, and nothing you type leaves this page. <a href="#/agents">Give these words to your agent</a> or see the <a href="https://github.com/farisbadawi/thingy">code on GitHub</a>.
        </p>
      </footer>
    </main>
  )
}

function Demo() {
  const d = use(words())
  const names = useMemo(() => Object.fromEntries(Object.entries(SHOP).map(([id, key]) => [id, d.by[key]?.name ?? id])), [d])
  const [sel, setSel] = useState<string | null>(null)
  const [pinned, setPinned] = useState(false)
  // One short hello: the first label prints itself, then the scene is yours.
  useEffect(() => {
    const t = setTimeout(() => setSel((s) => s ?? 'badge'), calm() ? 0 : 900)
    return () => clearTimeout(t)
  }, [])
  const w = sel ? d.by[SHOP[sel]] : null
  return (
    <div className="demo" style={{ '--c': w?.board.field.color ?? '#2563eb', '--ci': w?.board.field.ink ?? '#fff' } as never}>
      <Stage names={names} sel={sel} onSel={setSel} pinned={pinned} onPin={(p) => setPinned(!!p)}>
        <Shop />
      </Stage>
      <div className="line">
        {w ? (
          <>
            <div key={w.key}>
              <p>{w.means}</p>
              <blockquote>
                <Say w={w} />
              </blockquote>
            </div>
            <CopyBtn text={w.say} />
          </>
        ) : (
          <div>
            <p>Point at any ring.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Wall() {
  const d = use(words())
  const [path, setPath] = useState<string | null>(null)
  const route = PATHS.find((p) => p.id === path)
  const seen = useStore((s) => s.seen)
  const last = Object.keys(seen).at(-1)?.split('/')[0]
  const n = Object.keys(seen).filter((k) => d.by[k]).length
  return (
    <>
      <section className="making">
        <h2>What are you making?</h2>
        <div role="group" aria-label="What are you making?">
          <button aria-pressed={!path} onClick={() => setPath(null)}>
            Show me everything
          </button>
          {PATHS.map((p) => (
            <button key={p.id} aria-pressed={path === p.id} onClick={() => setPath(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
        <p>
          {route ? `${route.boards.length} boards, in the order that helps most.` : `${d.all.length} words on ${BOARDS.length} live boards.`}
          {n > 0 && ` You have seen ${n}.`}
          {last && boardOf[last] && (
            <>
              {' '}
              <a href={'#/b/' + last}>
                Continue with {boardOf[last].title} <ArrowRight size={14} aria-hidden />
              </a>
            </>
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
        FIELDS.map((f) => (
          <section className="shelf" key={f.id} id={f.id} style={{ '--c': f.color, '--ci': f.ink } as never}>
            <h2>
              <span className="tape flat">{f.name}</span>
            </h2>
            <div className="wall">
              {f.boards.map((b) => (
                <Thumb key={b.id} b={b} d={d} />
              ))}
            </div>
          </section>
        ))
      )}
    </>
  )
}

function Thumb({ b, d, n }: { b: Board; d: Dict; n?: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: '500px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  const Scene = sceneOf(b)
  const list = d.on[b.id] ?? []
  const seen = useStore((s) => list.filter((w) => s.seen[w.key]).length)
  return (
    <a ref={ref} className="thumb" href={'#/b/' + b.id} style={{ '--c': b.field.color, '--ci': b.field.ink } as never} onClick={() => ref.current!.querySelector<HTMLElement>('.mini')?.style.setProperty('view-transition-name', 'stage')}>
      <div className="mini" inert aria-hidden="true">
        {near && (
          <Suspense>
            <div className="scene">
              <Scene sel={null} />
            </div>
          </Suspense>
        )}
      </div>
      <h3>
        {n && <small>{n}</small>}
        {b.title}
        {seen > 0 && <i style={{ '--p': seen / list.length } as never} title={`${seen} of ${list.length} words seen`} />}
      </h3>
      <p>{list.slice(0, 4).map((w) => w.name).join(', ')} and {Math.max(0, list.length - 4)} more</p>
    </a>
  )
}
export const forget = () => store.set({ seen: {}, box: {} })
