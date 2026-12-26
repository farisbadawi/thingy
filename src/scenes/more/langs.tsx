import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { Btn, Bx, Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type Run = 'compiled' | 'interpreted' | 'read'
type Book = { id: string; name: string; run: Run; use: string; code: string; out: string }
const b = (id: string, name: string, run: Run, use: string, code: string, out = 'It prints: Soup is ready'): Book => ({ id, name, run, use, code, out })
const BOOKS = [
  b('html', 'HTML', 'read', 'What is on a web page', '<h1>Soup is ready</h1>', 'The browser reads it and shows a heading.'),
  b('css', 'CSS', 'read', 'How a web page looks', 'h1 { color: tomato; }', 'The browser reads it and colors the heading.'),
  b('js', 'JavaScript', 'interpreted', 'Pages that react, and servers', 'console.log("Soup is ready")'),
  b('ts', 'TypeScript', 'interpreted', 'JavaScript with labels that catch mistakes', 'const dish: string = "Soup"', 'First it turns into JavaScript: const dish = "Soup"'),
  b('php', 'PHP', 'interpreted', 'Websites, and all of WordPress', 'echo "Soup is ready";'),
  b('python', 'Python', 'interpreted', 'Data, AI and small scripts', 'print("Soup is ready")'),
  b('sql', 'SQL', 'read', 'Questions for a database', 'SELECT name FROM soups', 'The database answers: Tomato, Leek, Miso.'),
  b('bash', 'Bash', 'interpreted', 'Commands in the terminal', 'echo "Soup is ready"'),
  b('swift', 'Swift', 'compiled', 'iPhone, iPad and Mac apps', 'print("Soup is ready")'),
  b('kotlin', 'Kotlin', 'compiled', 'Android apps', 'println("Soup is ready")'),
  b('java', 'Java', 'compiled', 'Banks, big companies, older Android apps', 'System.out.println("Soup is ready");'),
  b('csharp', 'C#', 'compiled', 'Windows apps, and games made in Unity', 'Console.WriteLine("Soup is ready");'),
  b('cpp', 'C, C++', 'compiled', 'Big games, browsers and small devices', 'printf("Soup is ready");'),
  b('rust', 'Rust', 'compiled', 'Fast programs that must not crash', 'println!("Soup is ready");'),
  b('go', 'Go', 'compiled', 'Servers with a lot of visitors', 'fmt.Println("Soup is ready")'),
]
const TALL = [122, 134, 146, 138, 118, 142, 126, 132, 140, 124, 136, 120, 144, 130, 122]
const JOBS = {
  Website: ['html css js', 'ts php'],
  'iPhone app': ['swift', 'ts js'],
  'Android app': ['kotlin', 'java ts js'],
  Data: ['python sql', 'java'],
  Game: ['csharp cpp', 'js java rust'],
  Server: ['js ts python java go sql', 'php csharp rust kotlin'],
  Chores: ['bash python', 'js'],
}
type Job = keyof typeof JOBS

/** Three lines of a program on the left, what comes out on the right. */
function Lane({ w, t, on, step }: { w: Run; t: string; on: boolean; step: number }) {
  const all = w === 'compiled'
  const bar = (lit: boolean, k: number) => <i key={k} style={{ height: 6, borderRadius: 9, background: lit ? 'var(--c)' : 'var(--s3)', width: ['100%', '72%', '88%'][k], transition: 'background 200ms' }} />
  return (
    <Row data-w={w} data-at="tr" g={10} style={{ flex: 1, padding: '10px 12px', borderRadius: 10, background: on ? 'color-mix(in oklab, var(--c) 10%, var(--s1))' : 'var(--s2)', transition: 'background 200ms' }}>
      <Tx s={13.5} style={{ flex: 1, color: on ? 'var(--ink)' : 'var(--ink3)' }}>
        {t}
      </Tx>
      <Col g={5} style={{ width: 36 }}>{[0, 1, 2].map((k) => bar(on && step > k, k))}</Col>
      <ArrowRight size={15} color="var(--ink3)" aria-hidden />
      <Col g={5} style={{ width: 36 }}>{[0, 1, 2].map((k) => bar(on && (all ? step > 3 : step > k), k))}</Col>
    </Row>
  )
}

export default function Langs({ sel }: SceneProps) {
  const [job, setJob] = useState<Job>('Website')
  const [open, setOpen] = useState('js')
  const [step, setStep] = useState(0)
  const shelf = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const stop = () => (timers.current.forEach(clearTimeout), void (timers.current = []))
  useEffect(() => stop, [])
  const show = (id: string) => (stop(), setStep(0), setOpen(id))
  useWhen(sel, Object.fromEntries(BOOKS.map((k) => [k.id, () => void (shelf.current?.matches(':hover') || show(k.id))])))
  const book = BOOKS.find((k) => k.id === open)!
  const [main, also] = JOBS[job].map((s) => s.split(' '))
  const run = () => {
    stop()
    if (calm() || book.run === 'read') return setStep(4)
    setStep(0)
    timers.current = [1, 2, 3, 4].map((n) => window.setTimeout(() => setStep(n), n * 320 - 240))
  }
  const soft = 'color-mix(in oklab, var(--c) 24%, var(--s1))'
  return (
    <Col g={12} style={{ width: 'min(100%, 590px)' }}>
      <Pick v={job} set={setJob} of={Object.keys(JOBS) as Job[]} aria-label="What I want to make" style={{ alignSelf: 'flex-start' }} />
      <div ref={shelf} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(34px, 1fr))', rowGap: 8 }}>
        {BOOKS.map((k, i) => {
          const lit = main.includes(k.id) ? 2 : also.includes(k.id) ? 1 : 0
          return (
            <div key={k.id} style={{ display: 'flex', alignItems: 'flex-end', height: 'clamp(134px, 30cqw, 162px)', padding: '0 1.5px', borderBottom: '5px solid var(--s3)' }}>
              <button type="button" data-w={k.id} data-at="t" aria-pressed={open === k.id} onClick={() => show(k.id)} style={{ width: '100%', height: `${TALL[i] / 1.62}%`, paddingTop: 14, borderRadius: '5px 5px 2px 2px', writingMode: 'vertical-rl', fontWeight: 650, fontSize: 15, display: 'flex', alignItems: 'center', transform: `translateY(${lit * -7}px)`, background: lit === 2 ? 'var(--c)' : lit ? soft : 'var(--s1)', color: lit === 2 ? 'var(--ci)' : lit ? 'var(--ct)' : 'var(--ink3)', boxShadow: open === k.id ? 'inset 0 0 0 2.5px var(--ink)' : 'inset 0 0 0 1px var(--line2)', transition: 'transform 320ms var(--out), background 200ms, color 200ms' }}>
                {k.name}
              </button>
            </div>
          )
        })}
      </div>
      <Row g={16}>
        {[['var(--c)', 'The usual choice'], [soft, 'Also used']].map(([c, t]) => (
          <Row key={t} g={6}>
            <i style={{ width: 12, height: 12, borderRadius: 3, background: c }} />
            <Tx s={13} m>{t}</Tx>
          </Row>
        ))}
      </Row>
      <Bx p={14} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Col f="1 1 230px" g={8}>
          <div style={{ minHeight: 41 }}>
            <Tx b s={16} style={{ display: 'block' }}>{book.name}</Tx>
            <Tx m s={13.5}>{book.use}</Tx>
          </div>
          <code style={{ display: 'flex', alignItems: 'center', padding: '8px 11px', borderRadius: 8, background: 'var(--s2)', font: '400 13px/1.45 var(--mono)', height: 56, overflowWrap: 'anywhere' }}>{book.code}</code>
        </Col>
        <Col f="1 1 260px" g={8}>
          <Lane w="compiled" t="Translate all, then run" on={book.run === 'compiled'} step={step} />
          <Lane w="interpreted" t="Read one line, run it" on={book.run === 'interpreted'} step={step} />
        </Col>
        <Row g={12} style={{ flex: '1 1 100%', minHeight: 40 }}>
          <Btn v="main" onClick={run}>
            <Play size={15} /> Run it
          </Btn>
          <Tx s={14} role="status" style={{ flex: 1, opacity: step > 3 ? 1 : 0, transition: 'opacity 200ms' }}>{book.out}</Tx>
        </Row>
      </Bx>
    </Col>
  )
}
