import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Bookmark, FileCog, FileText, Folder, FolderGit2, Moon, Pause, Play, PlugZap } from 'lucide-react'
import { Btn, Col, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Tab = 'main' | 'tree' | 'rules' | 'mcp' | 'hook' | 'night'
const FILES: Record<'main' | 'rules' | 'mcp' | 'hook', string> = {
  main: '$ git worktree list\n\nfern-shop       [main]\n  you work here, nothing changed\n\nfern-shop/.claude/worktrees/gift-wrap\n  [worktree-gift-wrap]\n  the agent works here',
  rules: '# Fern shop\n\n- Use pnpm, never npm\n- Run the tests before you say done\n- Prices are stored in cents\n- Never touch the header without asking\n\nThe agent reads this file first,\nevery time you start it.',
  mcp: '{\n  "mcpServers": {\n    "orders": {\n      "command": "npx",\n      "args": ["orders-mcp"]\n    }\n  }\n}\n\nNow it can look up real orders.',
  hook: '{ "hooks": { "PostToolUse": [{\n  "matcher": "Edit|Write",\n  "hooks": [{\n    "type": "command",\n    "command": "pnpm format"\n  }]\n}] } }\n\nAfter every edit, the code is tidied.\nThe agent cannot forget to do it.',
}
const USED = [12, 34, 41, 68, 82, 17]
const dark: CSSProperties = { minHeight: 32, padding: '0 11px', fontSize: 13.5, background: 'rgba(255,255,255,.13)', color: '#fff' }

export default function Coding({ sel }: SceneProps) {
  const [tab, setTab] = useState<Tab>('tree')
  const [s, setS] = useState(0)
  const [plan, setPlan] = useState(true)
  const [more, setMore] = useState(false)
  const [back, setBack] = useState(false)
  const [test, setTest] = useState('14 passed')
  const [extra, setExtra] = useState(true)
  const [ran, setRan] = useState(false)
  const did = useRef(0)
  const go = (n: number) => ((did.current = performance.now()), setBack(false), setTab('tree'), setS(n))
  const see = (...ok: number[]) => () => performance.now() - did.current > 400 && (setTab('tree'), setS((x) => (ok.includes(x) ? x : ok[0])), ok[0] === 3 && setExtra(true))
  useWhen(sel, { permissionask: see(2), allowlist: see(2), diffreview: see(3), overreach: see(3), checkpoint: see(1, 2, 3, 4) })
  const side = (k: Tab, w: string | undefined, I: typeof Folder, t: string, sub: string) => (
    <button type="button" data-w={w} data-at="tr" aria-pressed={tab === k} onClick={() => setTab(k)} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 136px', minHeight: 42, padding: '3px 9px', borderRadius: 9, textAlign: 'left', lineHeight: 1.2, background: tab === k ? 'color-mix(in oklab, var(--c) 15%, var(--s1))' : 'none' }}>
      <I size={17} color="var(--ct)" style={{ flex: 'none' }} />
      <span style={{ fontSize: 13.5, fontWeight: 600 }}>
        {t}
        <Tx m s={13} style={{ display: 'block', fontWeight: 400 }}>{sub}</Tx>
      </span>
    </button>
  )
  const file = (name: string, add: number, cut: number, end?: ReactNode, w?: string) => (
    <Row data-w={w} data-at="r" g={8} style={{ minHeight: 30, whiteSpace: 'nowrap' }}>
      <span style={{ width: 98 }}>{name}</span>
      <span className="g">+{add}</span>
      <span className="rd">{cut ? '-' + cut : ''}</span>
      {end}
    </Row>
  )
  const body = [
    <>
      <span className="d">{back ? 'Rewound. Your files and the chat are back\nto the checkpoint.' : 'The agent is ready in its own folder.'}</span>
      <Row g={8} wrap style={{ marginTop: 14, padding: 10, borderRadius: 9, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.28)' }}>
        <span style={{ flex: '1 1 190px' }}>Add gift wrapping to the checkout</span>
        <Btn v="main" onClick={() => go(plan ? 1 : 2)} style={{ minHeight: 34 }}>Send</Btn>
      </Row>
    </>,
    <>
      <span className="d">Read CLAUDE.md and 6 other files.</span>
      {'\n'}<b>The plan</b>
      {'\n'}1. Add a tick box to checkout.tsx
      {'\n'}2. Save the choice with the order
      {'\n'}3. Add $3 to the total
      {'\n'}<span className="y">{more ? '4. Ask which paper: brown or red' : ' '}</span>
      {'\n'}<span className="d">Nothing has been changed yet.</span>
      <Row g={8} wrap style={{ marginTop: 8 }}>
        <Btn v="main" onClick={() => go(2)} style={{ minHeight: 32, fontSize: 13.5 }}>Approve the plan</Btn>
        <Btn onClick={() => setMore(!more)} style={dark}>{more ? 'Drop step 4' : 'Keep planning'}</Btn>
      </Row>
    </>,
    <>
      <span className="g">Edited 3 files.</span>
      <Col data-w="permissionask" data-at="tr" g={7} style={{ marginTop: 10, padding: 11, borderRadius: 9, boxShadow: 'inset 0 0 0 1px #8bb8ff' }}>
        <span>May I run this?  <b className="y">pnpm test</b></span>
        <Row wrap g={7}>
          <Btn v="main" onClick={() => (setTest('14 passed'), go(3))} style={{ minHeight: 32, fontSize: 13.5 }}>Yes</Btn>
          <Btn data-w="allowlist" data-at="b" onClick={() => (setTest('14 passed, and it will not ask again'), go(3))} style={dark}>Yes, and don't ask again</Btn>
          <Btn onClick={() => (setTest('not run, you said no'), go(3))} style={dark}>No</Btn>
        </Row>
      </Col>
      <span className="d">It waits here until you answer.</span>
    </>,
    <>
      <span>pnpm test: <span className={test[0] === '1' ? 'g' : 'y'}>{test}</span></span>
      {'\n'}<span className="d">Hook ran: pnpm format</span>
      <Col data-w="diffreview" data-at="tr" g={0} style={{ margin: '8px 0', padding: '6px 11px', borderRadius: 9, background: 'rgba(255,255,255,.07)' }}>
        {file('checkout.tsx', 12, 1)}
        <span className="g" style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>+ Gift wrap this order, $3</span>
        {file('orders.ts', 3, 0)}
        {extra ? file('header.tsx', 41, 18, <Btn onClick={() => ((did.current = performance.now()), setExtra(false))} style={{ ...dark, minHeight: 27, marginLeft: 'auto' }}>Undo this one</Btn>, 'overreach') : <Row style={{ minHeight: 30 }}><span className="d">header.tsx is back as it was</span></Row>}
      </Col>
      <span className="y">{extra ? 'You never asked for a new header.' : 'Now it is only what you asked for.'}</span>
      <Row style={{ marginTop: 8 }}>
        <Btn v="main" onClick={() => go(4)} style={{ minHeight: 32, fontSize: 13.5 }}>Looks good</Btn>
      </Row>
    </>,
    <>
      <span className="g">Done. Gift wrapping is in the checkout.</span>
      {'\n\n'}This chat is getting long: 82K of 100K.
      {'\n'}When it is full, the agent starts to lose
      {'\n'}the early parts. Try <b className="y">/compact</b> below.
    </>,
    <>
      <span className="d">41 messages became one summary:</span>
      {'\n\n'}Added a $3 gift wrap option to the
      {'\n'}checkout. Tests pass. The header stays
      {'\n'}as it was.
      <Row style={{ marginTop: 12 }}><Btn onClick={() => (setExtra(true), setMore(false), go(0))} style={dark}>Start again</Btn></Row>
    </>,
  ][s]
  return (
    <Col g={12} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={12} a="stretch">
        <Row wrap g={2} f="1 1 150px" style={{ alignContent: 'flex-start' }}>
          {side('main', undefined, Folder, 'fern-shop', 'your folder')}
          {side('tree', 'worktree', FolderGit2, 'gift-wrap', "agent's folder")}
          {side('rules', 'instructionfile', FileText, 'CLAUDE.md', 'house rules')}
          {side('mcp', 'mcpserver', PlugZap, '.mcp.json', 'orders database')}
          {side('hook', 'hookx', FileCog, 'settings.json', 'tidy after edits')}
          {side('night', 'headless', Moon, 'Night run', 'nobody watching')}
        </Row>
        <div className="tm" style={{ flex: '999 1 330px', minWidth: 0, width: 'auto', height: 306, whiteSpace: 'pre-wrap', fontSize: 13.5, lineHeight: 1.55, overflow: 'auto' }}>
          {tab === 'tree' ? (
            <>
              {s > 0 && s < 5 && (
                <Row j="space-between" a="flex-start" style={{ marginBottom: 6 }}>
                  <b className="bl">&gt; Add gift wrapping to the checkout</b>
                  <Bookmark data-w="checkpoint" data-at="b" size={18} color="#ffd166" style={{ flex: 'none' }} />
                </Row>
              )}
              {body}
            </>
          ) : tab === 'night' ? (
            <>
              <span className="d">Every night at 02:00</span>
              {'\n\n'}$ claude -p "Run the tests and
              {'\n'}list what broke" &gt; report.txt
              {'\n\n'}
              {ran ? <span className="g">report.txt{'\n'}14 tests passed. Nothing broke.</span> : <span className="d">One request in, one answer out.{'\n'}No chat, and nobody to ask.</span>}
              <Row style={{ marginTop: 14 }}><Btn onClick={() => setRan(!ran)} style={dark}><Play size={14} /> {ran ? 'Clear the report' : 'Run it now'}</Btn></Row>
            </>
          ) : FILES[tab]}
        </div>
      </Row>
      <Row wrap g="10px 14px">
        <Btn data-w="planmode" data-at="t" aria-pressed={plan} onClick={() => setPlan(!plan)} style={{ minHeight: 34, width: 146, fontSize: 14, color: plan ? 'var(--ct)' : 'var(--ink2)' }}>
          {plan ? <Pause size={15} /> : <Play size={15} />} Plan mode {plan ? 'on' : 'off'}
        </Btn>
        <Row data-w="slashcmd" data-at="tl" g={4} p={3} style={{ borderRadius: 11, boxShadow: 'inset 0 0 0 1px var(--line2)', fontFamily: 'var(--mono)' }}>
          <Btn v="ghost" data-w="rewind" data-at="b" disabled={!s} onClick={() => (setExtra(true), setMore(false), go(0), setBack(true))} style={{ minHeight: 30, padding: '0 9px', fontSize: 13.5 }}>/rewind</Btn>
          <Btn v="ghost" data-w="compaction" data-at="b" disabled={s !== 4} onClick={() => go(5)} style={{ minHeight: 30, padding: '0 9px', fontSize: 13.5 }}>/compact</Btn>
        </Row>
        <Col data-w="contextusage" data-at="tr" f="1 1 150px" g={5}>
          <Row j="space-between" style={{ fontSize: 13.5 }}>
            <span>Context used</span>
            <b style={{ color: s === 4 ? 'var(--bad)' : undefined, fontVariantNumeric: 'tabular-nums' }}>{USED[s]}K of 100K</b>
          </Row>
          <i style={{ height: 8, borderRadius: 9, background: 'var(--s3)', overflow: 'hidden' }}>
            <i style={{ display: 'block', height: '100%', borderRadius: 9, background: s === 4 ? 'var(--bad)' : 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${USED[s] / 100})`, transition: 'transform 380ms var(--out)' }} />
          </i>
        </Col>
      </Row>
    </Col>
  )
}
