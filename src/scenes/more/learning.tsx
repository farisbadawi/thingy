import { useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { BatteryCharging, Bot } from 'lucide-react'
import { Btn, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Dot = { x: number; y: number; k: number }
type Mode = 'sort' | 'number' | 'group' | 'suggest' | 'try' | 'see'
const [W, H] = [360, 236]
const at = (s: string): Dot[] => s.split(' ').map((q) => { const [x, y, k] = q.split(',').map(Number); return { x, y, k } })
const PLANTS = at('300,190,0 262,205,0 318,150,0 235,176,0 286,168,0 200,205,0 330,206,0 60,60,1 95,42,1 48,104,1 128,78,1 92,122,1 150,38,1 186,70,1 210,120,1')
const HEIGHTS = at('30,206,0 62,186,0 90,190,0 124,150,0 150,152,0 188,122,0 214,116,0 246,86,0 282,76,0 318,44,0')
const ODD: Dot = { x: 296, y: 212, k: 0 }
const SHOPPERS = at('52,46,0 88,70,0 60,96,0 110,40,0 290,52,1 314,88,1 268,84,1 300,190,2 262,204,2 330,160,2 78,190,3 116,206,3 56,168,3')
const SOUPS = ['tomato', 'chili beef', 'peanut', 'pumpkin']
const near = (list: Dot[], x: number, y: number, k: number) => [...list].sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2).slice(0, k)
const vote = (list: Dot[]) => { const n: Record<number, number> = {}; for (const d of list) n[d.k] = (n[d.k] ?? 0) + 1; return +Object.entries(n).sort((a, b) => b[1] - a[1])[0][0] }
const INK = ['var(--c)', 'var(--ink2)', 'var(--ok)', 'var(--bad)']
const START = [{ x: 60, y: 30 }, { x: 110, y: 60 }, { x: 80, y: 110 }]
// Practice: a 6 by 4 room. Walls block, the charger is top right.
const WALL = [7, 8, 9, 16, 22]
const GOAL = 5
const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const step = (s: number, a: number) => { const [x, y] = [(s % 6) + MOVES[a][0], Math.floor(s / 6) + MOVES[a][1]]; const t = y * 6 + x; return x < 0 || x > 5 || y < 0 || y > 3 || WALL.includes(t) ? s : t }
const best = (q: number[]) => q.indexOf(Math.max(...q))
/** Q-learning: move about, and give each move credit for the reward it led to. */
function practice(Q: number[][], rounds: number) {
  const q = Q.map((r) => [...r])
  for (let i = 0; i < rounds; i++)
    for (let s = 18, n = 0; s !== GOAL && n < 60; n++) {
      const a = Math.random() < 0.3 ? Math.floor(Math.random() * 4) : best(q[s].map((v) => v + Math.random() * 1e-6))
      const t = step(s, a)
      q[s][a] += 0.5 * ((t === GOAL ? 1 : -0.01) + 0.9 * (t === GOAL ? 0 : Math.max(...q[t])) - q[s][a])
      s = t
    }
  return q
}
const SHAPES: [string, string][] = [['a ring', '011110110011110011110011011110'], ['a cross', '110011011110001100011110110011'], ['a letter T', '111111111111001100001100001100']]

export default function Learning({ sel }: SceneProps) {
  const [mode, setMode] = useState<Mode>('sort')
  const [dots, setDots] = useState({ sort: PLANTS, number: HEIGHTS })
  const [put, setPut] = useState<'0' | '1' | '?'>('?')
  const [me, setMe] = useState({ x: 176, y: 146 })
  const [k, setK] = useState(3)
  const [odd, setOdd] = useState(true)
  const [mid, setMid] = useState(START)
  const [Q, setQ] = useState(() => Array.from({ length: 24 }, () => [0, 0, 0, 0]))
  const [rounds, setRounds] = useState(0)
  const [pic, setPic] = useState(() => [...'011110110010100011110011011100'].map(Number))
  useWhen(sel, { boundary: () => setMode('sort'), neighbors: () => setMode('sort'), prediction: () => setMode('sort'), feature: () => setMode((m) => (m === 'number' ? m : 'sort')), outlier: () => (setMode('number'), setOdd(true)), centroid: () => setMode('group'), reward: () => setMode('try') })
  const click = (e: MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    const [x, y] = [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H]
    if (mode === 'number') setDots({ ...dots, number: [...dots.number, { x, y, k: 0 }] })
    else if (mode === 'suggest' || (mode === 'sort' && put === '?')) setMe({ x, y })
    else if (mode === 'sort') setDots({ ...dots, sort: [...dots.sort, { x, y, k: +put }] })
  }
  const land = useMemo(() => {
    const g = Array.from({ length: 24 }, (_, r) => Array.from({ length: 36 }, (_, c) => vote(near(dots.sort, c * 10 + 5, r * 10 + 5, k))))
    let edge = ''
    g.forEach((row, r) => row.forEach((v, c) => ((c < 35 && row[c + 1] !== v && (edge += `M${c * 10 + 10} ${r * 10}v10`)), r < 23 && g[r + 1][c] !== v && (edge += `M${c * 10} ${r * 10 + 10}h10`))))
    return { edge, fill: g.map((row, r) => row.map((v, c) => (v ? '' : `M${c * 10} ${r * 10}h10v10h-10Z`)).join('')).join('') }
  }, [dots.sort, k])
  const mine = near(mode === 'sort' ? dots.sort : SHOPPERS, me.x, me.y, mode === 'sort' ? k : 3)
  const line = useMemo(() => {
    const d = odd ? [...dots.number, ODD] : dots.number
    const [mx, my] = [d.reduce((a, q) => a + q.x, 0) / d.length, d.reduce((a, q) => a + q.y, 0) / d.length]
    const m = d.reduce((a, q) => a + (q.x - mx) * (q.y - my), 0) / d.reduce((a, q) => a + (q.x - mx) ** 2, 0)
    return (x: number) => my + m * (x - mx)
  }, [dots.number, odd])
  const own = SHOPPERS.map((d) => { const r = mid.map((c) => (c.x - d.x) ** 2 + (c.y - d.y) ** 2); return r.indexOf(Math.min(...r)) })
  const next = mid.map((c, i) => { const g = SHOPPERS.filter((_, j) => own[j] === i); return g.length ? { x: g.reduce((a, d) => a + d.x, 0) / g.length, y: g.reduce((a, d) => a + d.y, 0) / g.length } : c })
  const settled = next.every((c, i) => Math.hypot(c.x - mid[i].x, c.y - mid[i].y) < 0.5)
  const path = [18]
  while (rounds && path.at(-1) !== GOAL && path.length < 24) { const s = path.at(-1)!; const t = step(s, best(Q[s])); if (t === s) break; path.push(t) }
  const same = SHAPES.map(([n, p]) => [n, Math.round(([...p].filter((c, i) => +c === pic[i]).length / 30) * 100)] as const).sort((a, b) => b[1] - a[1])
  const mark = (d: Dot, i: number, c = d.k) => (c % 2 ? <rect key={i} x={d.x - 5.5} y={d.y - 5.5} width={11} height={11} rx={2} fill={INK[c]} /> : <circle key={i} cx={d.x} cy={d.y} r={6} fill={INK[c]} />)
  const kind = (m: Mode, w: string, t: string) => (
    <button type="button" data-w={w} data-at="r" aria-pressed={mode === m} onClick={() => setMode(m)} style={{ minHeight: 32, padding: '0 11px', borderRadius: 8, textAlign: 'left', fontSize: 14.5, fontWeight: 600, background: mode === m ? 'var(--c)' : 'var(--s2)', color: mode === m ? 'var(--ci)' : undefined, transition: 'background 160ms' }}>{t}</button>
  )
  const [X, Y] = { sort: ['Hours of sun', 'Water'], number: ['Hours of sun', 'Height'], group: ['Likes it spicy', 'Likes it sweet'], suggest: ['Likes it spicy', 'Likes it sweet'], try: ['', ''], see: ['', ''] }[mode]
  const say: Record<Mode, ReactNode> = {
    sort: <>The new plant is probably a <b>{vote(mine) ? 'fern' : 'cactus'}</b>.</>,
    number: <>10 hours of sun should give <b>{Math.max(0, Math.round((H - line(300)) / 4))} cm</b>.</>,
    group: settled ? <b>Three kinds of customer found.</b> : <>Nobody told it who belongs together.</>,
    suggest: <>People like you order <b>{SOUPS[vote(mine)]} soup</b>.</>,
    try: rounds ? path.at(-1) === GOAL ? <>After {rounds} rounds it gets there in <b>{path.length - 1} moves</b>.</> : <>{rounds} rounds, still lost.</> : <>It knows nothing yet. Let it practice.</>,
    see: <>Looks like <b>{same[0][0]}</b>, {same[0][1]}% the same.</>,
  }
  return (
    <Row wrap g={18} a="stretch" style={{ width: 'min(100%, 600px)' }}>
      <div style={{ flex: '1 1 150px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, alignContent: 'start' }}>
        <Col data-w="supervised" data-at="tl" g={5}><Tx m s={13.5}>Shown the answers</Tx>{kind('sort', 'classification', 'Sort')}{kind('number', 'regressionml', 'Guess a number')}</Col>
        <Col data-w="unsupervised" data-at="tl" g={5}><Tx m s={13.5}>No answers given</Tx>{kind('group', 'clustering', 'Find groups')}</Col>
        <Col g={5}><Tx m s={13.5}>Other jobs</Tx>{kind('suggest', 'recommender', 'Suggest')}{kind('try', 'reinforcement', 'Learn by trying')}{kind('see', 'vision', 'Recognize')}</Col>
      </div>
      <Col f="999 1 330px" g={10}>
        <Tx s={15.5} role="status" style={{ minHeight: 22 }}>{say[mode]}</Tx>
        <div style={{ position: 'relative' }}>
        <svg viewBox={`0 0 ${W} ${H}`} onClick={click} role="img" aria-label="The dots" style={{ display: 'block', width: '100%', borderRadius: 11, background: 'var(--s1)', boxShadow: '0 0 0 1px var(--line)', cursor: mode === 'sort' || mode === 'number' || mode === 'suggest' ? 'crosshair' : 'default' }}>
          {mode === 'sort' && <><path d={land.fill} fill="var(--c)" opacity={0.13} /><path data-w="boundary" data-at="c" d={land.edge} fill="none" stroke="var(--c)" strokeWidth={2.5} strokeLinecap="round" />{dots.sort.map((d, i) => mark(d, i))}</>}
          {(mode === 'sort' || mode === 'suggest') && <>{mode === 'suggest' && SHOPPERS.map((d, i) => mark(d, i))}{mine.map((d, i) => <path key={i} d={`M${me.x} ${me.y}L${d.x} ${d.y}`} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="3 4" />)}<g data-w="prediction" data-at="r"><circle cx={me.x} cy={me.y} r={12} fill="var(--ink)" /><text x={me.x} y={me.y + 4.8} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--bg)">{mode === 'sort' ? '?' : 'Y'}</text></g></>}
          {mode === 'number' && <><path d={`M0 ${line(0)}L${W} ${line(W)}`} stroke="var(--c)" strokeWidth={3} />{dots.number.map((d, i) => mark({ ...d, k: 1 }, i))}{odd && <circle data-w="outlier" data-at="b" cx={ODD.x} cy={ODD.y} r={7} fill="var(--bad)" />}<circle cx={300} cy={line(300)} r={8} fill="var(--s1)" stroke="var(--c)" strokeWidth={3} /></>}
          {mode === 'group' && <>{SHOPPERS.map((d, i) => mark(d, i, own[i]))}{mid.map((c, i) => <g key={i} data-w={i ? undefined : 'centroid'} data-at="tr" style={{ transform: `translate(${c.x}px, ${c.y}px)`, transition: 'transform 380ms var(--out)' }}><path d="M-9 0H9M0 -9V9" stroke={INK[i]} strokeWidth={5} strokeLinecap="round" /></g>)}</>}
          {mode === 'try' && Array.from({ length: 24 }, (_, s) => { const [x, y] = [(s % 6) * 60, Math.floor(s / 6) * 59]; const a = best(Q[s]); return <g key={s}><rect x={x + 2} y={y + 2} width={56} height={55} rx={7} fill={WALL.includes(s) ? 'var(--ink3)' : 'var(--s2)'} />{!WALL.includes(s) && s !== GOAL && Math.max(...Q[s]) > 0 && <path d="M0 9V-9M-6 -3L0 -9L6 -3" transform={`translate(${x + 30} ${y + 30}) rotate(${a * 90})`} fill="none" stroke={path.includes(s) ? 'var(--c)' : 'var(--ink3)'} strokeWidth={path.includes(s) ? 4 : 2} strokeLinecap="round" strokeLinejoin="round" />}</g> })}
          {mode === 'try' && <><g transform="translate(17 194)" color="var(--ink)">{!rounds && <Bot size={26} />}</g><g data-w="reward" data-at="b" transform="translate(316 15)" color="var(--ok)"><BatteryCharging size={28} /></g></>}
          {mode === 'see' && pic.map((v, i) => <rect key={i} role="button" aria-label={`Square ${i + 1}`} x={72 + (i % 6) * 36} y={28 + Math.floor(i / 6) * 36} width={34} height={34} rx={4} fill={v ? 'var(--c)' : 'var(--s2)'} style={{ cursor: 'pointer' }} onClick={() => setPic(pic.map((p, j) => (j === i ? 1 - p : p)))} />)}
        </svg>
        {X && <><Tx m s={13} style={{ position: 'absolute', left: 9, top: 5, pointerEvents: 'none' }}>{Y} ↑</Tx><Tx m s={13} data-w="feature" data-at="r" style={{ position: 'absolute', left: 9, bottom: 4 }}>{X} →</Tx></>}
        </div>
        <Row wrap g="6px 14px" style={{ minHeight: 88, alignContent: 'flex-start' }}>
          {mode === 'sort' && <><Row g={8}><Tx>Tap to add</Tx><Pick v={put} set={setPut} of={{ '?': 'New plant', '0': 'Cactus', '1': 'Fern' }} /></Row><div style={{ width: 200 }}><Dial t="Nearest dots it asks" w="neighbors" at="r" v={k} set={setK} min={1} max={9} step={2} /></div></>}
          {mode === 'number' && <><Tx m>Tap the chart to add a plant.</Tx><Tick on={odd} set={setOdd}>Keep the odd one out</Tick></>}
          {mode === 'group' && <><Btn v="main" disabled={settled} onClick={() => setMid(next)}>One step</Btn><Btn onClick={() => setMid(START)}>Start over</Btn><Tx m s={13.5}>Each cross moves to the middle of its dots.</Tx></>}
          {mode === 'suggest' && <Tx m>Tap the chart to move yourself. It asks the three nearest people.</Tx>}
          {mode === 'try' && <><Btn v="main" onClick={() => (setQ(practice(Q, 5)), setRounds(rounds + 5))}>Practice 5 rounds</Btn><Btn onClick={() => (setQ(Q.map(() => [0, 0, 0, 0])), setRounds(0))}>Forget it all</Btn></>}
          {mode === 'see' && <><Btn onClick={() => setPic(pic.map(() => 0))}>Clear</Btn><Btn onClick={() => setPic([...SHAPES[(SHAPES.findIndex((s) => s[0] === same[0][0]) + 1) % 3][1]].map((c, i) => (i === 8 || i === 21 ? 1 - +c : +c)))}>Draw another</Btn><Tx m s={13.5}>Tap squares to change the drawing.</Tx></>}
        </Row>
      </Col>
    </Row>
  )
}
