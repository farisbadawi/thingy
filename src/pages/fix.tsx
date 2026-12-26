import { use, useEffect, useMemo, useRef, useState } from 'react'
import { Check, RotateCcw, Search } from 'lucide-react'
import { words } from '../data'
import { fit, inspect, type Choice, type Part } from '../data/fix'
import { store, tick } from '../lib'
import { CopyBtn } from '../ui/card'

const TRY = [
  'Make the page look nicer and add some animations. The popup is weird on my phone.',
  'The site is slow and the menu is broken. Make it more modern.',
  'Build an app where people log in and save their data. Make it secure.',
  'Make the street look better and the jump feels floaty.',
]
const EXTRA = ['Change only what I asked for. Keep the rest as it is.', 'Tell me your plan first, then wait for my yes.', 'Check it at 390 and 1440 pixels wide and fix any console errors.', 'When you are done, list what you changed in plain words.']

/** Kept while the site is open, so looking up a word never loses your text. */
let draft: { text: string; picked: Record<string, Choice>; extra: string[] } = { text: TRY[0], picked: {}, extra: [] }

export default function Fix({ onFind }: { onFind: () => void }) {
  const d = use(words())
  const [text, setText] = useState(draft.text)
  const [picked, setPicked] = useState(draft.picked)
  const [open, setOpen] = useState<string | null>(null)
  const [extra, setExtra] = useState(draft.extra)
  const parts = useMemo(() => {
    const n: Record<string, number> = {}
    // Choices stay with their phrase while you keep typing elsewhere.
    return inspect(text, d).map((p) => ({ ...p, id: p.choices ? `${p.text.toLowerCase()}#${(n[p.text.toLowerCase()] = (n[p.text.toLowerCase()] ?? 0) + 1)}` : '' }))
  }, [text, d])
  draft = { text, picked, extra }
  const vague = parts.filter((p) => p.choices)
  const left = vague.filter((p) => !picked[p.id])
  const at = vague.find((p) => p.id === open) ?? left[0] ?? null
  const area = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const a = area.current!
    a.style.height = '0'
    a.style.height = a.scrollHeight + 'px'
  }, [text])
  const result = parts.map((p) => (picked[p.id] ? fit(picked[p.id].to, p.text) : p.text)).join('').trim() + (extra.length ? '\n\n' + extra.join('\n') : '')
  const choose = (p: Part & { id: string }, c: Choice) => {
    if (c.find) return onFind()
    tick('right')
    setPicked({ ...picked, [p.id]: c })
    if (c.word) store.set({ seen: { ...store.get().seen, [c.word.key]: 1 } })
    setOpen(vague.find((x) => x.id !== p.id && !picked[x.id])?.id ?? p.id)
  }
  const load = (t: string) => (setText(t), setPicked({}), setOpen(null))
  const done = vague.length > 0 && !left.length
  return (
    <main className="page fixpage">
      <header>
        <h1>Fix my prompt</h1>
        <p>Paste what you would tell your agent. The vague parts light up, and you choose what you really mean.</p>
      </header>
      <div className="fixgrid">
        <section>
          <label className="yours">
            <h2>What you wrote</h2>
            <textarea ref={area} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Make it look nicer and fix the thing at the top" spellCheck={false} />
          </label>
          <div className="samples">
            <span>Or try one of these</span>
            {TRY.filter((t) => t !== text).slice(0, 3).map((t) => (
              <button key={t} type="button" onClick={() => load(t)}>
                {t}
              </button>
            ))}
          </div>
        </section>
        <section className="better" style={{ '--c': at?.choices?.[0].word?.board.field.color ?? '#2563eb', '--ci': at?.choices?.[0].word?.board.field.ink ?? '#fff' } as never}>
          <div className="sheet">
            <h2>What your agent should read</h2>
            <p className="out">
              {parts.map((p, i) => {
                if (!p.choices) return <span key={i}>{p.text}</span>
                const c = picked[p.id]
                return (
                  // A span, because a button cannot wrap onto a second line.
                  <span key={p.id + (c?.to ?? '')} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(p.id))} className={c ? 'fixed' : 'fuzzy'} aria-current={p === at ? 'true' : undefined} aria-label={c ? `${c.to}, change it` : `${p.text}, vague`} onClick={() => setOpen(p.id)} style={c?.word ? ({ '--c': c.word.board.field.color, '--ci': c.word.board.field.ink } as never) : undefined}>
                    {c ? fit(c.to, p.text) : p.text}
                  </span>
                )
              })}
              {!text.trim() && <span className="empty">Your sharper version appears here.</span>}
              {extra.map((e) => (
                <span key={e} className="add">
                  {e}
                </span>
              ))}
            </p>
            <div className="acts">
              <CopyBtn text={result} label={done ? 'Copy the sharp version' : 'Copy'} />
              {Object.keys(picked).length > 0 && (
                <button type="button" className="btn" onClick={() => (setPicked({}), setOpen(null))}>
                  <RotateCcw size={16} aria-hidden /> Undo
                </button>
              )}
              <span role="status">{!text.trim() ? '' : !vague.length ? 'Nothing vague here.' : done ? 'Every part is precise now.' : `${left.length} vague ${left.length === 1 ? 'part' : 'parts'} left`}</span>
            </div>
          </div>
          {at?.choices && (
            <div className="choose" key={at.id}>
              <h3>
                “{at.text}” <small>{at.why}</small>
              </h3>
              <ul>
                {at.choices.map((c) => (
                  <li key={c.to}>
                    <button type="button" aria-pressed={picked[at.id]?.to === c.to} onClick={() => choose(at as never, c)} style={c.word ? ({ '--c': c.word.board.field.color, '--ci': c.word.board.field.ink } as never) : undefined}>
                      <i>{picked[at.id]?.to === c.to && <Check size={14} strokeWidth={3.5} />}{c.find && <Search size={14} strokeWidth={3} />}</i>
                      <b>{c.find ? 'Look up its real name' : c.to}</b>
                      {c.word && (
                        <span>
                          {c.word.name}: {c.word.means}
                        </span>
                      )}
                    </button>
                    {c.word && (
                      <a href={'#/b/' + c.word.key} aria-label={'See ' + c.word.name}>
                        See it
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="extras">
            <h3>Sentences that almost always help</h3>
            {EXTRA.map((e) => (
              <label key={e}>
                <input type="checkbox" checked={extra.includes(e)} onChange={() => (tick(), setExtra(extra.includes(e) ? extra.filter((x) => x !== e) : [...extra, e]))} />
                {e}
              </label>
            ))}
            <a href="#/agents">Or teach your agent these words once</a>
          </div>
        </section>
      </div>
    </main>
  )
}
