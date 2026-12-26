import { use, useDeferredValue, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { words, type Word } from '../data'
import { FIELDS } from '../data/fields'
import { useStore } from '../lib'

export default function Words() {
  const d = use(words())
  const [q, setQ] = useState('')
  const [field, setField] = useState('')
  const [mine, setMine] = useState(false)
  const kept = useStore((s) => s.kept)
  const slow = useDeferredValue(q)
  const groups = useMemo(() => {
    let list: Word[] = slow.trim() ? d.find(slow, 60).map((h) => h.word) : [...d.all].sort((a, b) => a.name.localeCompare(b.name, 'en', { ignorePunctuation: true }))
    if (field) list = list.filter((w) => w.board.field.id === field)
    if (mine) list = list.filter((w) => kept.includes(w.key))
    if (slow.trim()) return list.length ? [['', list] as const] : []
    const by = new Map<string, Word[]>()
    for (const w of list) {
      const c = w.name.replace(/^[^a-z0-9]+/i, '')[0].toUpperCase()
      const k = /[A-Z]/.test(c) ? c : '#'
      by.set(k, [...(by.get(k) ?? []), w])
    }
    return [...by]
  }, [d, slow, field, mine, kept])
  const count = groups.reduce((n, g) => n + g[1].length, 0)
  return (
    <main className="page wordspage">
      <header>
        <h1>All words</h1>
        <p>
          {d.names.toLocaleString('en')} words in plain English, A to Z.
        </p>
      </header>
      <div className="filters">
        <label className="filter">
          <Search size={17} aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="A word, or what it looks like" aria-label="Filter the words" />
        </label>
        <select value={field} onChange={(e) => setField(e.target.value)} aria-label="Subject">
          <option value="">Every subject</option>
          {FIELDS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <button type="button" className="btn" aria-pressed={mine} onClick={() => setMine(!mine)}>
          My list{kept.length ? ` (${kept.length})` : ''}
        </button>
        <span role="status">{count} shown</span>
      </div>
      {!slow.trim() && groups.length > 3 && (
        <nav className="letters" aria-label="Jump to a letter">
          {groups.map(([k]) => (
            <button key={k} type="button" onClick={() => document.getElementById('L' + k)?.scrollIntoView({ block: 'start' })}>
              {k}
            </button>
          ))}
        </nav>
      )}
      {groups.map(([k, list]) => (
        <section key={k} id={'L' + k} className="letter" style={{ containIntrinsicSize: `auto ${list.length * 62}px` }}>
          {k && <h2>{k}</h2>}
          <ul>
            {list.map((w) => (
              <li key={w.key} style={{ '--c': w.board.field.color, '--ci': w.board.field.ink } as never}>
                <a href={'#/b/' + w.key}>
                  <b>{w.name}</b>
                  <span>{w.means}</span>
                  <small>{w.board.title}</small>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!count && <p className="nothing">{mine && !kept.length ? 'Your list is empty. Press “Add to my list” on any word and it shows up here.' : 'No match. Try describing what it looks like or what it does.'}</p>}
    </main>
  )
}
