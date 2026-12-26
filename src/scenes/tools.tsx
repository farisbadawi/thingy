import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Blocks, Check, ChevronRight, CircleDot, File, Files as FilesIcon, Folder, GitBranch, GitFork, GitPullRequest, Laptop, LoaderCircle, Search, X } from 'lucide-react'
import { Av, Btn, Bx, Col, L, Lines, Row, Tx, Win, parse, useWhen, type SceneProps } from '../ui/kit'

const wide = (n: number): CSSProperties => ({ width: `min(100%, ${n}px)` })
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 14 }
const P = ({ t }: { t: string }) => <>{parse(t, true)}</>

const RUNS: [string, ReactNode][] = [
  ['pwd', <span data-w="cwd" data-at="r">/Users/mina/shop</span>],
  ['<<manager@t|npm>> install <<package@r|date-fns>>', <span className="g">added 1 package in 2s</span>],
  ['<<command@t|npm test>> <<argument@t|cart.js>> <<flag@t|--verbose>>', <><span className="g" data-w="output" data-at="r">12 passed</span>{'\n'}<span className="d" data-w="exit" data-at="r">exit code 0</span></>],
  ['cat app.log <<pipe@t||>> grep error', <span className="rd">10:42 error: card declined</span>],
  ['<<env@t|SHOP_KEY=abc>> npm run dev', <><span data-w="process" data-at="r" className="g">Running. Press Ctrl and C to stop.</span>{'\n'}<span className="bl"><span data-w="localhost" data-at="b">http://localhost</span>:<span data-w="port" data-at="r">3000</span></span></>],
]
function Terminal({ sel }: SceneProps) {
  const [n, setN] = useState(3)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const all = () => setN(5)
  useWhen(sel, { pipe: all, env: all, process: all, localhost: all, port: all })
  useEffect(() => void (box.current!.scrollTop = 9999), [n, typed])
  const run = () => {
    if (busy) return
    if (n === 5) return setN(1)
    const full = RUNS[n][0].replace(/<<\w+(@\w+)?\|/g, '').replace(/>>/g, '')
    setBusy(true)
    let i = 0
    const t = setInterval(() => {
      setTyped(full.slice(0, ++i))
      if (i >= full.length) (clearInterval(t), setTimeout(() => (setTyped(''), setBusy(false), setN(n + 1)), 220))
    }, 28)
  }
  const at = (first: boolean) => (
    <span className="g" data-w={first ? 'prompt' : undefined} data-at="t">
      shop %{' '}
    </span>
  )
  return (
    <Col g={14} style={wide(560)}>
      <Win title={<span data-w="shell" data-at="b">shop, zsh</span>}>
        <div ref={box} className="tm" style={{ borderRadius: 0, height: 326, overflow: 'auto', boxShadow: 'none', whiteSpace: 'pre-wrap', scrollbarWidth: 'none' }}>
          {RUNS.slice(0, n).map(([c, o], i) => (
            <div key={i} style={{ marginBottom: 9 }}>
              {at(i === 0)}
              <P t={c} />
              {'\n'}
              {o}
            </div>
          ))}
          <div>
            {at(false)}
            {typed}
            <i style={{ display: 'inline-block', width: 8, height: 16, verticalAlign: -3, background: '#e8eaee', animation: 'blink 1.1s steps(1) infinite' }} />
          </div>
        </div>
      </Win>
      <Btn v="main" onClick={run} style={{ alignSelf: 'center' }}>
        {n === 5 ? 'Start over' : 'Run the next command'}
      </Btn>
    </Col>
  )
}

function Editor({ sel }: SceneProps) {
  const [f, setF] = useState<'cart.js' | 'price.js'>('cart.js')
  const [fixed, setFixed] = useState(false)
  const [side, setSide] = useState<'explorer' | 'findreplace' | 'extensionx'>('explorer')
  const [pop, setPop] = useState(false)
  useWhen(sel, { autocomplete: () => (setF('cart.js'), setPop(true)), squiggle: () => (setF('cart.js'), setFixed(false)), gotodef: () => setF('cart.js'), explorer: () => setSide('explorer'), findreplace: () => setSide('findreplace'), extensionx: () => setSide('extensionx') })
  const cart = f === 'cart.js'
  const rows = cart ? ['import { withTax } from "./price"', '', 'export function total(items) {', '  let sum = 0', '  for (const i of items) sum += i.price', '', '}'] : ['// adds the tax', 'export function withTax(n) {', '  return n * 1.05', '}']
  return (
    <Win title="shop" data-w="ide" data-at="tl" style={{ maxWidth: 620 }}>
      <Row g={0} a="stretch" style={{ height: 330 }}>
        <Col className="hide-s" data-w={side} data-at="tl" p={12} g={5} style={{ width: 138, background: 'var(--s2)', fontSize: 14 }}>
          {side === 'explorer' &&
            (['cart.js', 'price.js'] as const).map((x) => (
              <button key={x} type="button" onClick={() => setF(x)} style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '3px 6px', borderRadius: 6, background: f === x ? 'var(--s1)' : undefined }}>
                <File size={14} /> {x}
              </button>
            ))}
          {side === 'findreplace' && (
            <>
              <div className="fieldbox" style={{ minHeight: 32, fontSize: 13 }}>price</div>
              <div className="fieldbox" style={{ minHeight: 32, fontSize: 13 }}>cost</div>
              <Tx m s={13}>4 places in 2 files</Tx>
            </>
          )}
          {side === 'extensionx' && ['Prettier', 'ESLint', 'Python'].map((x) => <Row key={x} g={7}><Blocks size={15} color="var(--ct)" /> {x}</Row>)}
        </Col>
        <Col g={4} p="8px 5px" style={{ background: 'var(--s3)', order: -1 }}>
          {(
            [
              ['explorer', FilesIcon, 'Files'],
              ['findreplace', Search, 'Search'],
              ['extensionx', Blocks, 'Extensions'],
            ] as const
          ).map(([k, I, t]) => (
            <Btn key={k} v="icon" data-w={k} data-at="r" aria-label={t} onClick={() => setSide(k)} style={{ width: 34, height: 34, background: side === k ? 'var(--s1)' : 'none' }}>
              <I size={18} />
            </Btn>
          ))}
        </Col>
        <Col f={1} g={0}>
          <Row g={0} style={{ background: 'var(--s2)' }}>
            {(['cart.js', 'price.js'] as const).map((x) => (
              <button key={x} type="button" data-w={x === f ? 'tabx' : undefined} data-at="t" onClick={() => setF(x)} style={{ padding: '8px 12px', background: f === x ? 'var(--s1)' : 'none', fontSize: 14, display: 'flex', gap: 7, alignItems: 'center' }}>
                {x} {x === 'cart.js' && fixed ? <i style={{ width: 8, height: 8, borderRadius: 9, background: 'var(--ink)' }} /> : <X size={13} />}
              </button>
            ))}
          </Row>
          <Row a="stretch" g={0} f={1}>
            <Col data-w="gutterx" data-at="b" g={0} p="10px 8px 0" style={{ ...mono, fontSize: 13, lineHeight: 1.85, color: 'var(--ink3)', textAlign: 'right', borderRight: '3px solid', borderImage: fixed && cart ? 'linear-gradient(transparent 57%, var(--ok) 57% 74%, transparent 74%) 1' : undefined, borderColor: 'transparent' }}>
              {rows.map((_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </Col>
            <div className="src" data-w="syntax" data-at="tr" style={{ flex: 1, position: 'relative', background: 'none', boxShadow: 'none', padding: '10px 10px', fontSize: 13, lineHeight: 1.85, whiteSpace: 'pre', overflow: 'hidden' }}>
              {rows.map((r, i) => (
                <div key={f + i} style={{ minHeight: '1.85em' }}>
                  {cart && i === 0 ? (
                    <>
                      {parse('import { ')}
                      <button type="button" data-w="gotodef" data-at="b" onClick={() => setF('price.js')} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
                        withTax
                      </button>
                      {parse(' } from "./price"')}
                    </>
                  ) : cart && i === 5 ? (
                    fixed ? (
                      parse('  return withTax(sum)')
                    ) : (
                      <>
                        {parse('  return ')}
                        <button type="button" data-w="squiggle" data-at="r" onClick={() => setPop(!pop)} style={{ textDecoration: 'underline wavy var(--bad)', textUnderlineOffset: 4 }}>
                          withTx
                        </button>
                        (sum)
                      </>
                    )
                  ) : (
                    parse(r)
                  )}
                </div>
              ))}
              {pop && cart && (
                <Bx data-w="autocomplete" data-at="r" className="fadein" p={5} g={0} style={{ position: 'absolute', left: 76, top: 158, fontSize: 13 }}>
                  {['withTax', 'withTip'].map((x, i) => (
                    <button key={x} type="button" onClick={() => (setFixed(true), setPop(false))} style={{ padding: '3px 14px 3px 8px', textAlign: 'left', borderRadius: 6, background: i ? undefined : 'color-mix(in oklab, var(--c) 18%, transparent)' }}>
                      {x}
                    </button>
                  ))}
                </Bx>
              )}
            </div>
            <Col data-w="minimap" data-at="b" g={4} p="12px 6px" style={{ width: 40 }}>
              {[90, 0, 80, 40, 95, 50, 12].map((w, i) => (
                <L key={i} w={w + '%'} h={3} />
              ))}
            </Col>
          </Row>
          <div data-w="panel" data-at="t" className="tm" style={{ borderRadius: 0, boxShadow: 'none', padding: '8px 12px', fontSize: 13, minHeight: 62 }}>
            <span className="g">shop % </span>npm test{'\n'}
            {fixed ? <span className="g">All 4 tests passed</span> : <span className="rd">withTx is not defined</span>}
          </div>
        </Col>
      </Row>
      <Row data-w="statusbar" data-at="b" j="space-between" p="4px 12px" style={{ background: 'var(--c)', color: 'var(--ci)', fontSize: 13 }}>
        <Row g={5}>
          <GitBranch size={13} /> main
        </Row>
        <span>{fixed ? '0 errors' : '1 error'}</span>
        <span>JavaScript</span>
      </Row>
    </Win>
  )
}

type Dot = { l: 0 | 1; p: number[]; undo?: boolean }
const BASE: Dot[] = [
  { l: 0, p: [] },
  { l: 0, p: [0] },
  { l: 1, p: [1] },
  { l: 0, p: [1] },
  { l: 1, p: [2] },
]
function Git({ sel }: SceneProps) {
  const [d, setD] = useState<Dot[]>(BASE)
  const [lane, setLane] = useState<0 | 1>(1)
  const [clash, setClash] = useState(false)
  const [sent, setSent] = useState(4)
  const [note, setNote] = useState('You are on the branch "fix-cart".')
  const [stash, setStash] = useState(false)
  const tip = (l: 0 | 1, a = d) => a.findLastIndex((x) => x.l === l)
  const live = tip(1) >= 0 && !d.some((x) => x.p.length === 2 && x.p[1] === tip(1))
  const put = (x: Dot, t: string) => (setD(d.length > 7 ? (setSent(4), setLane(1), BASE) : [...d, x]), setNote(d.length > 7 ? 'The picture was full, so it started again.' : t))
  useWhen(sel, { conflict: () => setClash(true), ...Object.fromEntries(['merge', 'rebase', 'push', 'pull', 'revert'].map((k) => [k, () => setClash(false)])) })
  const joined = d.some((x) => x.p.length === 2)
  const finish = () => (setClash(false), setLane(0), put({ l: 0, p: [tip(0), tip(1)] }, 'Joined. The branch is part of main again.'))
  const act: Record<string, [string, () => void]> = {
    commit: ['Commit', () => put({ l: lane, p: [tip(lane)] }, 'Saved a new step.')],
    merge: ['Merge', () => (live ? setClash(true) : setNote('There is no open branch to merge.'))],
    rebase: ['Rebase', () => (live ? (setD([...d.filter((x) => x.l === 0).map((x, i) => ({ ...x, p: i ? [i - 1] : [] })), ...d.filter((x) => x.l === 1).map((x, i) => ({ ...x, p: [d.filter((q) => q.l === 0).length - 1 + i] }))]), setNote('Your commits now start from the newest main.')) : setNote('There is no open branch to rebase.'))],
    revert: ['Revert', () => put({ l: lane, p: [tip(lane)], undo: true }, 'Added a commit that undoes the last one.')],
    push: ['Push', () => (setSent(d.length), setNote('GitHub now has everything you have.'))],
    pull: ['Pull', () => setNote('You already have the newest version.')],
  }
  const X = (i: number) => 34 + i * 56
  const Y = (l: number) => (l ? 44 : 112)
  const cur = tip(lane)
  return (
    <Col g={14} style={wide(620)}>
      <Row wrap a="stretch" g={14}>
        <Bx data-w="repo" data-at="tl" f="1 1 390px" p={14} g={6}>
          <svg viewBox="0 0 480 158" style={{ width: '100%', overflow: 'visible' }} role="img" aria-label="Commit history">
            <text x="6" y="150" fontSize="14" fontWeight="650" fill="var(--ink2)" data-w="main" data-at="r">
              main
            </text>
            <text x={X(2) - 40} y="16" fontSize="14" fontWeight="650" fill="var(--ct)" data-w="branch" data-at="r">
              fix-cart
            </text>
            {d.flatMap((x, i) =>
              x.p.map((p, k) => <path key={i + '-' + k} data-w={k === 1 ? 'merge' : undefined} data-at="c" d={`M${X(p)} ${Y(d[p].l)} C${(X(p) + X(i)) / 2} ${Y(d[p].l)} ${(X(p) + X(i)) / 2} ${Y(x.l)} ${X(i)} ${Y(x.l)}`} fill="none" stroke={x.l || k ? '#e4572e' : 'var(--ink3)'} strokeWidth="3.5" />),
            )}
            {d.map((x, i) => (
              <g key={i} data-w={i === 1 ? 'tagx' : i === 0 ? 'commit' : x.undo ? 'revertdot' : undefined} data-at="t">
                <circle cx={X(i)} cy={Y(x.l)} r="13" fill={x.l ? '#e4572e' : 'var(--ink2)'} stroke="var(--s1)" strokeWidth="4" className="fadein" />
                {x.undo && <path d={`M${X(i) - 4} ${Y(x.l) - 4}l8 8m0 -8l-8 8`} stroke="var(--s1)" strokeWidth="2.5" />}
                {i === 1 && (
                  <text x={X(i)} y={Y(0) + 32} fontSize="12.5" textAnchor="middle" fill="var(--ink3)">
                    v1.0
                  </text>
                )}
              </g>
            ))}
            <g data-w="head" data-at="r" style={{ transform: `translate(${X(cur)}px, ${Y(lane)}px)`, transition: 'transform 340ms var(--out)' }}>
              <circle r="19" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeDasharray="4 4" />
              <text y={lane ? 38 : -26} fontSize="12.5" fontWeight="700" textAnchor="middle" fill="var(--ink)">
                HEAD
              </text>
            </g>
          </svg>
          <Row g={8} style={{ fontSize: 13.5 }}>
            <Row data-w="stage" data-at="b" g={6} style={{ color: 'var(--ok)', fontWeight: 600 }}>
              <Check size={14} /> cart.js, ready to commit
            </Row>
            <button type="button" className="chip" data-w="stash" data-at="b" onClick={() => setStash(!stash)} style={{ marginLeft: 'auto' }}>
              {stash ? 'Bring back 2 files' : 'Stash 2 files'}
            </button>
          </Row>
        </Bx>
        <Bx data-w="remote" data-at="tr" f="1 1 140px" p={16} g={8} a="center" j="center">
          <Tx b>GitHub</Tx>
          <Row g={3} wrap j="center">
            {d.map((_, i) => (
              <i key={i} style={{ width: 13, height: 13, borderRadius: 9, background: i < sent ? 'var(--c)' : 'transparent', border: '2px solid var(--c)', transition: 'background 300ms', transitionDelay: i * 40 + 'ms' }} />
            ))}
          </Row>
          <Tx m s={13}>{sent >= d.length ? 'up to date' : `${d.length - sent} behind you`}</Tx>
          <Btn data-w="clone" data-at="b" onClick={() => setNote('Downloaded a full copy, history included.')}>
            <Laptop size={15} /> Clone
          </Btn>
        </Bx>
      </Row>
      {clash ? (
        <Row data-w="conflict" data-at="tl" className="bx fadein" p={12} wrap g={10} style={{ outline: '2px solid var(--bad)' }}>
          <Tx b>Both changed the same line. Keep which?</Tx>
          <Btn onClick={finish} style={mono}>
            price = 12
          </Btn>
          <Btn onClick={finish} style={mono}>
            price = 15
          </Btn>
        </Row>
      ) : (
        <Row wrap g={8} j="center">
          {Object.entries(act).map(([k, [t, f]]) => (
            <Btn key={k} v={k === 'commit' ? 'main' : 'quiet'} data-w={k === 'commit' || (k === 'merge' && joined) ? undefined : k} data-at="b" onClick={f}>
              {t}
            </Btn>
          ))}
          <Btn onClick={() => (setLane(lane && live ? 0 : live ? 1 : 0), setNote(live ? `You are on ${lane ? 'main' : 'the branch "fix-cart"'}.` : 'Commit something first.'))}>Switch branch</Btn>
        </Row>
      )}
      <Tx m style={{ textAlign: 'center' }} role="status">
        {note}
      </Tx>
    </Col>
  )
}

function Pr({ sel }: SceneProps) {
  const [ok, setOk] = useState(false)
  const [ran, setRan] = useState(true)
  const [merged, setMerged] = useState(false)
  const [open, setOpen] = useState(true)
  const [draft, setDraft] = useState(false)
  useWhen(sel, { commentx: () => setOpen(true) })
  const lines: [string, string][] = [
    [' ', 'function total(items) {'],
    ['-', '  return items[0].price'],
    ['+', '  if (!items.length) return 0'],
    ['+', '  return sum(items)'],
    [' ', '}'],
  ]
  const did: Record<number, string> = { 1: 'removed', 2: 'added' }
  return (
    <Bx p={20} g={14} style={wide(580)}>
      <Row a="flex-start" g={12}>
        <GitPullRequest size={24} color={merged ? 'var(--ct)' : 'var(--ok)'} style={{ flex: 'none', marginTop: 2 }} />
        <Col g={3} f={1}>
          <b data-w="prq" data-at="l" style={{ fontSize: 19, lineHeight: 1.2 }}>
            Fix the total when the cart is empty
          </b>
          <Row g={10} wrap style={{ fontSize: 13.5, color: 'var(--ink3)' }}>
            fix-cart into main
            <span data-w="issue" data-at="b" style={{ color: 'var(--ct)', fontWeight: 600 }}>
              <CircleDot size={12} style={{ verticalAlign: -1 }} /> closes #84
            </span>
            <span data-w="fork" data-at="b">
              <GitFork size={12} style={{ verticalAlign: -1 }} /> from a fork
            </span>
          </Row>
        </Col>
        <button type="button" className="chip" data-w="draft" data-at="tr" aria-pressed={draft} onClick={() => setDraft(!draft)}>
          {draft ? 'Draft' : 'Ready'}
        </button>
      </Row>
      <div data-w="diff" data-at="tl" style={{ borderRadius: 10, boxShadow: '0 0 0 1px var(--line2)', overflow: 'hidden', ...mono, fontSize: 13.5 }}>
        <div data-w="hunk" data-at="r" style={{ padding: '4px 12px', background: 'var(--s2)', color: 'var(--ink3)' }}>
          cart.js, lines 4 to 8
        </div>
        {lines.map(([s, t], i) => (
          <div key={i}>
            <div data-w={did[i]} data-at="r" onClick={() => i === 2 && setOpen(!open)} style={{ display: 'flex', gap: 10, padding: '3px 12px', whiteSpace: 'pre', overflow: 'hidden', background: s === '+' ? 'color-mix(in oklab, var(--ok) 17%, transparent)' : s === '-' ? 'color-mix(in oklab, var(--bad) 15%, transparent)' : undefined }}>
              <span style={{ color: 'var(--ink3)', width: 10 }}>{s}</span>
              {t}
            </div>
            {i === 2 && open && (
              <Row data-w="commentx" data-at="l" className="fadein" p="9px 12px" g={9} style={{ fontFamily: 'var(--sans)', background: 'var(--s1)', borderBlock: '1px solid var(--line)' }}>
                <Av t="N" s={26} />
                Good catch. Can you add a test for this?
              </Row>
            )}
          </div>
        ))}
      </div>
      <Row wrap g="10px 16px" j="space-between" data-w="review" data-at="r">
        <button type="button" data-w="checks" data-at="l" onClick={() => (setRan(false), setTimeout(() => setRan(true), 1100))} style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, color: ran ? 'var(--ok)' : 'var(--ink2)' }}>
          {ran ? <Check size={17} /> : <LoaderCircle size={17} className="spin" />} {ran ? '3 checks passed' : 'Running checks'}
        </button>
        <Row g={8} data-w="reviewer" data-at="t">
          <Av t="N" s={28} />
          {ok ? 'Noor approved' : 'Waiting for Noor'}
        </Row>
      </Row>
      <Row wrap g={8}>
        <Btn data-w="approve" data-at="t" onClick={() => setOk(!ok)}>
          <Check size={16} /> {ok ? 'Approved' : 'Approve'}
        </Btn>
        <Btn v="main" data-w="squash" data-at="t" disabled={!ok || draft || !ran} onClick={() => setMerged(!merged)}>
          {merged ? 'Merged' : 'Squash and merge'}
        </Btn>
        {!ok && <Tx m>Needs one approval first</Tx>}
      </Row>
    </Bx>
  )
}

type F = { n: string; w?: string; d: number; dir?: string; say: string; dim?: boolean }
const TREE: F[] = [
  { n: 'shop', w: 'root', d: 0, dir: 'shop', say: 'Everything in this project lives in here.' },
  { n: 'src', w: 'src', d: 1, dir: 'src', say: 'The code you write and change.' },
  { n: 'cart.js', d: 2, say: 'export function total(items) {\n  return sum(items)\n}' },
  { n: 'cart.test.js', w: 'testsdir', d: 2, say: 'test("empty cart is 0", () => {\n  expect(total([])).toBe(0)\n})' },
  { n: 'assets', w: 'asset', d: 1, dir: 'assets', say: 'logo.svg\nhero.jpg\nclick.mp3' },
  { n: 'dist', w: 'build', d: 1, dir: 'dist', dim: true, say: 'Made by a machine. This is what goes online.' },
  { n: 'node_modules', w: 'nodemodules', d: 1, dir: 'node_modules', dim: true, say: '38,214 files.\nNobody has ever read them all.' },
  { n: '.env', w: 'envfile', d: 1, dim: true, say: 'SHOP_KEY=keep-this-private' },
  { n: '.gitignore', w: 'gitignore', d: 1, say: '.env\ndist\nnode_modules' },
  { n: 'package.json', w: 'manifest', d: 1, say: '{\n  "scripts": { "dev": "vite" },\n  "dependencies": {\n    "react": "^19.0.0"\n  }\n}' },
  { n: 'package-lock.json', w: 'lockfile', d: 1, say: '"react": { "version": "19.0.3" }\n... 9,000 more lines' },
  { n: 'README.md', w: 'readme', d: 1, say: '# Shop\n\nRun npm install, then npm run dev.' },
  { n: 'vite.config.js', w: 'config', d: 1, say: 'export default {\n  server: { port: 3000 }\n}' },
]
function Files({ sel }: SceneProps) {
  const [i, setI] = useState(9)
  const [shut, setShut] = useState(false)
  useEffect(() => {
    const k = TREE.findIndex((f) => f.w === sel)
    if (k >= 0) setI(k)
    if (sel === 'deps' || sel === 'path' || sel === 'extension') setI(9)
    if (sel === 'testsdir') setShut(false)
  }, [sel])
  const f = TREE[i]
  const path = i === 0 ? 'shop' : `shop/${f.d === 2 ? 'src/' : ''}${f.n}`
  const dot = f.n.lastIndexOf('.')
  return (
    <Win title="shop" style={{ maxWidth: 580 }}>
      <Row a="stretch" g={0} wrap>
        <Col f="1 1 210px" g={0} p={10} style={{ background: 'var(--s2)' }}>
          {TREE.map((x, k) =>
            x.d === 2 && shut ? null : (
              <button key={x.n} type="button" data-w={x.w} data-at="r" onClick={() => (setI(k), x.n === 'src' && setShut(!shut))} style={{ display: 'flex', alignItems: 'center', gap: 7, width: '100%', minHeight: 28, padding: `0 8px 0 ${8 + x.d * 17}px`, borderRadius: 7, textAlign: 'left', fontSize: 14.5, fontWeight: k === i ? 650 : 450, opacity: x.dim && k !== i ? 0.55 : 1, background: k === i ? 'var(--s1)' : undefined }}>
                {x.dir ? <Folder size={15} fill="color-mix(in oklab, var(--c) 30%, var(--s1))" /> : <File size={15} />}
                {x.n}
                {x.n === 'src' && <ChevronRight size={13} style={{ rotate: shut ? '0deg' : '90deg', transition: 'rotate 200ms' }} />}
              </button>
            ),
          )}
        </Col>
        <Col f="1 1 260px" p={18} g={14}>
          <Row g={0} style={mono}>
            <span data-w="path" data-at="b1">{dot > 0 && !f.dir ? path.slice(0, path.lastIndexOf('.')) : path}</span>
            {dot > 0 && !f.dir && (
              <span data-w="extension" data-at="r" style={{ color: 'var(--ct)', fontWeight: 700 }}>
                {f.n.slice(dot)}
              </span>
            )}
          </Row>
          <pre key={i} className="src fadein" data-w={i === 9 ? 'deps' : undefined} data-at="b" style={{ boxShadow: 'none', background: 'var(--s2)', whiteSpace: 'pre-wrap' }}>
            {f.dir ? f.say : parse(f.say, f.n.includes('.md') || f.n.startsWith('.'))}
          </pre>
          {f.dir && <Lines n={2} />}
        </Col>
      </Row>
    </Win>
  )
}
export default { terminal: Terminal, editor: Editor, git: Git, pr: Pr, files: Files }
