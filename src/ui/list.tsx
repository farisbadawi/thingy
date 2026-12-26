import { use, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { words, type Word } from '../data'
import { store, useStore } from '../lib'
import { CopyBtn, Say } from './card'

/** The sentences you collected, ready to go to an agent as one message. */
export function MyList({ onClose }: { onClose: () => void }) {
  const d = use(words())
  const box = useRef<HTMLDialogElement>(null)
  const kept = useStore((s) => s.kept)
  const list = kept.map((k) => d.by[k]).filter(Boolean) as Word[]
  useEffect(() => box.current!.showModal(), [])
  useEffect(() => {
    if (!list.length) box.current?.close()
  }, [list.length])
  const text = list.length === 1 ? list[0].say : `Please do these ${list.length} things, one at a time, and change nothing else:\n${list.map((w, i) => `${i + 1}. ${w.say}`).join('\n')}`
  return (
    <dialog ref={box} className="drawer" onClose={onClose} onClick={(e) => e.target === box.current && box.current.close()} aria-label="My list">
      <header>
        <h2>My list</h2>
        <button className="icon" aria-label="Close" onClick={() => box.current!.close()}>
          <X size={20} />
        </button>
      </header>
      <p>Everything you added. Copy it all as one message for your agent.</p>
      <ul>
        {list.map((w) => (
          <li key={w.key} style={{ '--c': w.board.field.color, '--ci': w.board.field.ink } as never}>
            <a href={'#/b/' + w.key} onClick={() => box.current!.close()}>
              {w.name}
            </a>
            <p>
              <Say w={w} />
            </p>
            <button className="icon" aria-label={`Remove ${w.name}`} onClick={() => store.set({ kept: kept.filter((k) => k !== w.key) })}>
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
      <div className="acts">
        <CopyBtn text={text} label="Copy all" />
        <button className="btn" onClick={() => store.set({ kept: [] })}>
          Empty the list
        </button>
      </div>
    </dialog>
  )
}
