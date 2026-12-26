import { use } from 'react'
import { ArrowLeft } from 'lucide-react'
import { words } from '../data'
import { GUIDES } from '../data/tools'

const GROUPS = [...new Set(GUIDES.map((g) => g.group))]

export default function Choose({ id }: { id?: string }) {
  const d = use(words())
  const g = GUIDES.find((x) => x.id === id) ?? GUIDES[0]
  return (
    <main className={'page tool' + (id ? ' chosen' : '')}>
      <nav className="picker" aria-label="Questions">
        <h1>Which one?</h1>
        {GROUPS.map((n) => (
          <section key={n}>
            <h2>{n}</h2>
            <ul>
              {GUIDES.filter((x) => x.group === n).map((x) => (
                <li key={x.id}>
                  <a href={'#/choose/' + x.id} aria-current={x === g ? 'page' : undefined}>
                    {x.ask}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <div className="work">
        <a className="back" href="#/choose">
          <ArrowLeft size={18} aria-hidden /> All questions
        </a>
        <section className="better guide" key={g.id}>
          <h2>{g.ask}</h2>
          <p className="safe">
            <b>Not sure?</b> {g.safe}
          </p>
          <h3 className="goodwhen">What each one is good for</h3>
          <ul>
            {g.options.map((o) => {
              const w = o.word ? d.by[o.word] : null
              return (
                <li key={o.name} style={w ? ({ '--c': w.board.field.color } as never) : undefined}>
                  <h3>{o.name}</h3>
                  <p>
                    {o.when[0].toUpperCase() + o.when.slice(1)}.
                    {w && (
                      <>
                        {' '}
                        <a href={'#/b/' + w.key} aria-label={`See ${w.name} on its board`}>
                          See {w.name.replace(/\s*\(.*\)/, '')}
                        </a>
                      </>
                    )}
                  </p>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </main>
  )
}
