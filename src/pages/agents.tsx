import { use, useMemo, useState } from 'react'
import { words } from '../data'
import { FIELDS, boardOf } from '../data/fields'
import { useStore } from '../lib'
import { CopyBtn } from '../ui/card'

const SITE = 'https://farisbadawi.github.io/thingy'
const ASK = `When I describe something vaguely, look up its real name in ${SITE}/words.md before you build. Search the file, do not read all of it. Tell me which word you matched. If two could fit, ask me which one I mean.`
const SKILL = `mkdir -p ~/.claude/skills/thingy && cd ~/.claude/skills/thingy && curl -fsSO ${SITE}/skill/SKILL.md && curl -fsSO ${SITE}/words.md`

export default function Agents() {
  const d = use(words())
  const kept = useStore((s) => s.kept)
  const [pick, setPick] = useState('saved')
  const list = useMemo(() => (pick === 'saved' ? kept.map((k) => d.by[k]).filter(Boolean) : (FIELDS.find((f) => f.id === pick)?.boards.flatMap((b) => d.on[b.id]) ?? d.on[pick] ?? [])), [pick, kept, d])
  const text = `Use these words exactly as I mean them:\n\n${list.map((w) => `${w.name}: ${w.means}`).join('\n')}`
  return (
    <main className="page agentspage">
      <header>
        <h1>Give your agent the same words</h1>
        <p>Then “the grey boxes while it loads” is enough, because your agent looks up what you mean.</p>
      </header>
      <section>
        <h2>The quick way</h2>
        <p>Paste this into any agent, or into its instructions file. It works anywhere the agent can open a web page.</p>
        <pre>{ASK}</pre>
        <CopyBtn text={ASK} />
      </section>
      <section>
        <h2>For Claude Code</h2>
        <p>
          This saves a small skill, which is a set of instructions Claude opens when it needs them. Run it once in your terminal. You can <a href="./skill/SKILL.md">read the skill</a> first.
        </p>
        <pre>{SKILL}</pre>
        <CopyBtn text={SKILL} />
      </section>
      <section>
        <h2>A cheat sheet to paste</h2>
        <p>Pick a set of words and copy them with their meanings.</p>
        <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Which words">
          <option value="saved">My list ({kept.length})</option>
          {FIELDS.map((f) => (
            <optgroup key={f.id} label={f.name}>
              <option value={f.id}>All of {f.name}</option>
              {f.boards.map((b) => (
                <option key={b.id} value={b.id}>
                  {boardOf[b.id]!.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {list.length ? (
          <>
            <pre className="tall">{text}</pre>
            <CopyBtn text={text} label={`Copy ${list.length} words`} />
          </>
        ) : (
          <p className="nothing">Your list is empty. Press “Add to my list” on any word, or pick a subject above.</p>
        )}
      </section>
      <section>
        <h2>For your own tools</h2>
        <p>
          Everything is one file: <a href="./words.json">words.json</a> or <a href="./words.md">words.md</a>. The code is on <a href="https://github.com/farisbadawi/thingy">GitHub</a>, free to use.
        </p>
      </section>
    </main>
  )
}
