import { useEffect, useState } from 'react'
import { Bookmark, BookmarkCheck, Check, Copy } from 'lucide-react'
import type { Dict, Word } from '../data'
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
export function KeepBtn({ w }: { w: Word }) {
  const on = useStore((s) => s.kept.includes(w.key))
  return (
    <button type="button" className="btn" aria-pressed={on} onClick={() => (tick(), store.set({ kept: on ? store.get().kept.filter((k) => k !== w.key) : [...store.get().kept, w.key] }))}>
      {on ? <BookmarkCheck size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}
      {on ? 'Saved' : 'Save'}
    </button>
  )
}
export function WordCard({ w, d, onOpen }: { w: Word; d: Dict; onOpen: (w: Word) => void }) {
  const mix = d.mix[w.key]
  return (
    <article className="card" key={w.key}>
      <h2>{w.name}</h2>
      <p className="means">{w.means}</p>
      <div className="say">
        <h3>Tell your agent</h3>
        <blockquote>
          <Say w={w} />
        </blockquote>
        <div className="acts">
          <CopyBtn text={w.say} k="c" />
          <KeepBtn w={w} />
        </div>
      </div>
      {w.aka.length > 0 && (
        <div className="aka">
          <h3>What people call it</h3>
          <p>{w.aka.slice(0, 5).join(', ')}</p>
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
    </article>
  )
}
