import { use, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { words, type Dict } from '../data'
import { TROUBLES, cut, diagnose, fill, tokens, type Found } from '../data/tools'
import { CopyBtn } from '../ui/card'
import { Prompt } from '../ui/prompt'

const GROUPS = [...new Set(TROUBLES.map((t) => t.group))]
const TRY = ["TypeError: Cannot read properties of undefined (reading 'map')", 'blocked by CORS policy', 'things jump around while the page loads', 'works on my computer but not live', 'it says done but it is not']
/** Kept while the site is open, so reading about a word never loses your error. */
let draft = ''

export default function Broken({ id }: { id?: string }) {
  const d = use(words())
  const [text, setText] = useState(draft)
  draft = text
  const slow = useDeferredValue(text)
  const found = useMemo(() => diagnose(slow), [slow])
  const one = TROUBLES.find((t) => t.id === id)
  const show: Found[] = one ? [{ t: one, got: [], sure: true }] : found
  const area = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const a = area.current
    if (!a) return
    a.style.height = '0'
    a.style.height = Math.min(260, a.scrollHeight) + 'px'
  }, [text, one])
  return (
    <main className="page troublepage">
      {one ? (
        <a className="back always" href="#/broken">
          <ArrowLeft size={18} aria-hidden /> All problems
        </a>
      ) : (
        <>
          <header>
            <h1>What went wrong?</h1>
            <p>Paste the red text, or say it in your own words. You get what it means, what usually causes it, and what to tell your agent.</p>
          </header>
          <div className="yours">
            <textarea ref={area} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste an error, or: the button does nothing" aria-label="The error, or what is wrong" spellCheck={false} />
            {text && (
              <button className="icon" aria-label="Clear" onClick={() => (setText(''), area.current?.focus())}>
                <X size={18} />
              </button>
            )}
          </div>
        </>
      )}
      {show.length > 0 ? (
        <div className="answers">
          {!one && !found[0].sure && <p className="lead">No exact match. These are the closest.</p>}
          {show.map((f, i) => (
            <Answer key={f.t.id + f.got.join()} f={f} d={d} open={i === 0} error={one || !f.sure ? '' : slow.trim()} />
          ))}
        </div>
      ) : (
        text.trim().length > 2 && <p className="nothing">Nothing here matches that. Copy the full first line of the error, or say what you see, what you expected, and what you pressed. Or use “Fix a bug” under Write a prompt.</p>
      )}
      {!one && !text.trim() && (
        <>
          <p className="eg">
            Try{' '}
            {TRY.map((t) => (
              <button key={t} onClick={() => setText(t)}>
                {t}
              </button>
            ))}
          </p>
          <div className="columns">
            {GROUPS.map((g) => (
              <section key={g}>
                <h2>{g}</h2>
                <ul>
                  {TROUBLES.filter((t) => t.group === g).map((t) => (
                    <li key={t.id}>
                      <a href={'#/broken/' + t.id}>{t.title}</a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  )
}

/** Text that a program wrote, not a person: it has a code, brackets, a path or a number in it. */
const isError = (s: string) => /error|exception|failed|refused|denied|[:({]\s|\b[45]\d\d\b/i.test(s) && s.length > 12
function Answer({ f: { t, got }, d, open, error }: { f: Found; d: Dict; open: boolean; error: string }) {
  // The first lines hold the reason. The rest of a long trace only costs tokens.
  const tail = isError(error) ? '\n\nThe error:\n' + (error.length > 900 ? error.slice(0, 900) + ' ...' : error) : ''
  const [on, setOn] = useState(open)
  const w = t.word ? d.by[t.word] : null
  const bits = useMemo(() => cut(fill(t.say, got)), [t, got])
  if (!on)
    return (
      <button className="maybe" onClick={() => setOn(true)}>
        <b>{t.title}</b>
        <span>{fill(t.means, got)}</span>
      </button>
    )
  return (
    <article className="answer">
      <h2>{t.title}</h2>
      <p className="means">{fill(t.means, got)}</p>
      <div className="two">
        <div>
          <h3>Usual causes, most likely first</h3>
          <ol>
            {t.causes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
          {w && (
            <p>
              The word to know: <a href={'#/b/' + w.key}>{w.name}</a>
            </p>
          )}
        </div>
        <div className="sheet">
          <h3>Say this to your agent</h3>
          <Prompt bits={bits} extra={tail}>
            {(text) => (
              <div className="acts">
                <CopyBtn text={text} label={tail ? 'Copy with the error' : 'Copy'} />
                <span>About {tokens(text)} tokens</span>
              </div>
            )}
          </Prompt>
        </div>
      </div>
    </article>
  )
}
