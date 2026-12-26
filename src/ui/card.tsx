import { useEffect, useState } from 'react'
import { Check, Copy, Plus } from 'lucide-react'
import { HOMONYMS, bare, type Dict, type Word } from '../data'
import { copy, store, tick, useStore } from '../lib'

/** Bolds the word inside its own example sentence. */
export function Say({ w }: { w: Word }) {
  const base = w.name.replace(/\s*\(.*\)/, '').split(' ')[0].toLowerCase().slice(0, Math.max(4, w.name.split(' ')[0].length - 2))
  const full = w.name.replace(/\s*\(.*\)/, '').toLowerCase()
  const low = w.say.toLowerCase()
  let i = low.indexOf(full)
  let n = full.length
  if (i < 0) ((i = low.indexOf(base)), (n = 0))
  if (i < 0) return <>{w.say}</>
  while (/[\w-]/.test(w.say[i + n] ?? '')) n++
  return (
    <>
      {w.say.slice(0, i)}
      <mark>{w.say.slice(i, i + n)}</mark>
      {w.say.slice(i + n)}
    </>
  )
}
export function CopyBtn({ text, label = 'Copy', k }: { text: string; label?: string; k?: string }) {
  const [done, setDone] = useState(false)
  const run = () => {
    void copy(text)
    tick('right')
    setDone(true)
  }
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1500)
    return () => clearTimeout(t)
  }, [done])
  useEffect(() => setDone(false), [text])
  useEffect(() => {
    if (!k) return
    const key = (e: KeyboardEvent) => e.key === k && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName) && run()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <button type="button" className={'btn main copy' + (done ? ' done' : '')} onClick={run}>
      {done ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      <span aria-live="polite">{done ? 'Copied' : label}</span>
    </button>
  )
}
/** Collects sentences, so several requests can go to an agent in one message. */
export function KeepBtn({ w }: { w: Word }) {
  const on = useStore((s) => s.kept.includes(w.key))
  return (
    <button type="button" className="btn keep" aria-pressed={on} onClick={() => (tick(), store.set({ kept: on ? store.get().kept.filter((k) => k !== w.key) : [...store.get().kept, w.key] }))}>
      {on ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
      {on ? 'In my list' : 'Add to my list'}
    </button>
  )
}
/** The name and the outline look the same here as on the part itself, so you can see at once what the card is about. */
export const Tape = ({ w, look }: { w: Word; look?: string }) => (
  <div className="tape">
    <h2>{w.name}</h2>
    {look && <p>{look.replace('~', '')}</p>}
  </div>
)
export function WordCard({ w, d, look, onOpen }: { w: Word; d: Dict; look?: string; onOpen: (w: Word) => void }) {
  const mix = d.mix[w.key]
  const twins = d.twins(w)
  return (
    <article className="card" key={w.key}>
      <Tape w={w} look={look} />
      <p className="means">{w.means}</p>
      <div className="say">
        <h3>Say this to your agent</h3>
        <blockquote>
          <Say w={w} />
        </blockquote>
        <div className="acts">
          <CopyBtn text={w.say} k="c" />
          <KeepBtn w={w} />
        </div>
      </div>
      {w.also.length > 0 && (
        <div className="also">
          <h3>Decide these too, or it will guess</h3>
          <ul>
            {w.also.map((a) => (
              <li key={a}>{a[0].toUpperCase() + a.slice(1)}</li>
            ))}
          </ul>
        </div>
      )}
      {mix && (
        <div className="mix">
          <h3>Easy to mix up</h3>
          {mix.slice(0, 3).map(([o, why]) => (
            <p key={o.key}>
              <button type="button" onClick={() => onOpen(o)}>
                {o.name}
              </button>{' '}
              {why}
            </p>
          ))}
        </div>
      )}
      {twins.length > 0 && (
        <div className="mix">
          <h3>{HOMONYMS.has(bare(w.name)) ? 'The same word means something else here' : 'You can also see it here'}</h3>
          <p>
            {twins.map((o, i) => (
              <span key={o.key}>
                {i > 0 && ', '}
                <button type="button" onClick={() => onOpen(o)}>
                  {o.board.title}
                </button>
              </span>
            ))}
          </p>
        </div>
      )}
      {w.aka.length > 0 && (
        <div className="aka">
          <h3>What people call it when they do not know</h3>
          <p>{w.aka.slice(0, 5).join(', ')}</p>
        </div>
      )}
    </article>
  )
}
