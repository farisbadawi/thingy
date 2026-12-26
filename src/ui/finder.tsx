import { useEffect, useMemo, useRef, useState, use } from 'react'
import { CornerDownLeft, Search as Glass } from 'lucide-react'
import { words, type Dict, type Word } from '../data'
import { go } from '../lib'
import type { Hit } from '../data/search'

export const EXAMPLES = ['grey boxes while it loads', 'the dark part behind the popup', 'little red number on the bell', 'space between lines of text', 'it opens then goes a bit too far and comes back', 'undo a release', 'the AI made something up', 'two people edited the same line']

export const Row = ({ hit: { word: w, via }, on, ...r }: { hit: Hit; on?: boolean; onClick?: () => void; onPointerMove?: () => void }) => (
  <a className={'hit' + (on ? ' on' : '')} href={`#/b/${w.key}`} style={{ '--c': w.board.field.color, '--ci': w.board.field.ink } as never} {...r}>
    <b>{w.name}</b>
    <span>{w.means}</span>
    <small>{via ? <>also called “{via}”</> : w.board.title}</small>
  </a>
)

export function Finder({ onClose }: { onClose: () => void }) {
  const d = use(words())
  return <Box d={d} onClose={onClose} />
}
function Box({ d, onClose }: { d: Dict; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const ref = useRef<HTMLDialogElement>(null)
  const hits = useMemo(() => d.find(q, 8), [d, q])
  useEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
  }, [])
  const open = (w: Word) => (onClose(), go('b/' + w.key))
  return (
    <dialog
      ref={ref}
      className="finder"
      aria-label="Find a word"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      onKeyDown={(e) => {
        const n = hits.length
        if (e.key === 'ArrowDown' && n) (e.preventDefault(), setAt((at + 1) % n))
        if (e.key === 'ArrowUp' && n) (e.preventDefault(), setAt((at + n - 1) % n))
        if (e.key === 'Enter' && hits[at]) (e.preventDefault(), open(hits[at].word))
      }}
    >
      <label>
        <Glass size={22} aria-hidden />
        <input autoFocus value={q} placeholder="What does it look like, or do?" aria-label="Describe it in your own words" onChange={(e) => (setQ(e.target.value), setAt(0))} />
        <button type="button" onClick={onClose}>
          Esc
        </button>
      </label>
      {q.trim() ? (
        hits.length ? (
          <div className="hits">
            {hits.map((h, i) => (
              <Row key={h.word.key} hit={h} on={i === at} onPointerMove={() => i !== at && setAt(i)} onClick={onClose} />
            ))}
          </div>
        ) : (
          <p className="none">No match. Try saying what it looks like, where it sits, or what happens when you press it.</p>
        )
      ) : (
        <div className="tries">
          <p>Say it badly. That is the point. For example:</p>
          {EXAMPLES.map((e) => (
            <button key={e} type="button" onClick={() => setQ(e)}>
              {e}
              <CornerDownLeft size={14} aria-hidden />
            </button>
          ))}
        </div>
      )}
    </dialog>
  )
}
