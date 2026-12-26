import { use, useMemo, useState } from 'react'
import { ArrowLeft, PenLine } from 'lucide-react'
import { words } from '../data'
import { RECIPES, tokens } from '../data/tools'
import { tick } from '../lib'
import { CopyBtn } from '../ui/card'
import { Mine } from '../ui/mine'
import { Prompt } from '../ui/prompt'

const EXTRA = ['Tell me your plan first and wait for my yes.', 'Change only what I asked for.', 'Check it at 390 and 1440px and fix any console errors.', 'Keep your answers short and do not paste whole files.']
const GROUPS = [...new Set(RECIPES.map((r) => r.group))]

export default function Ask({ id, onFind }: { id?: string; onFind: () => void }) {
  use(words())
  const mine = id === 'mine'
  const r = RECIPES.find((x) => x.id === id) ?? RECIPES[0]
  const [extra, setExtra] = useState<string[]>([])
  const tail = useMemo(() => (extra.length ? '\n' + extra.join(' ') : ''), [extra])
  return (
    <main className={'page tool' + (id ? ' chosen' : '')}>
      <nav className="picker" aria-label="Prompts">
        <h1>Write a prompt</h1>
        <a className="own" href="#/ask/mine" aria-current={mine ? 'page' : undefined}>
          <PenLine size={18} aria-hidden /> Sharpen my own prompt
        </a>
        {GROUPS.map((g) => (
          <section key={g}>
            <h2>{g}</h2>
            <ul>
              {RECIPES.filter((x) => x.group === g).map((x) => (
                <li key={x.id}>
                  <a href={'#/ask/' + x.id} aria-current={!mine && x === r ? 'page' : undefined}>
                    {x.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <div className="work">
        <a className="back" href="#/ask">
          <ArrowLeft size={18} aria-hidden /> All prompts
        </a>
        {mine ? (
          <Mine onFind={onFind} />
        ) : (
          <section className="better" key={r.id}>
            <h2>{r.title}</h2>
            <p className="lead">{r.about}. Tap the colored parts to make it yours.</p>
            <div className="sheet">
              <Prompt bits={r.bits} extra={tail}>
                {(text) => (
                  <div className="acts">
                    <CopyBtn text={text} label="Copy prompt" />
                    <span>About {tokens(text)} tokens, the small pieces of text that AI reads and charges for.</span>
                  </div>
                )}
              </Prompt>
            </div>
            <div className="extras">
              <h3>Add a sentence that almost always helps</h3>
              {EXTRA.map((e) => (
                <label key={e}>
                  <input type="checkbox" checked={extra.includes(e)} onChange={() => (tick(), setExtra(extra.includes(e) ? extra.filter((x) => x !== e) : [...extra, e]))} />
                  {e}
                </label>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
