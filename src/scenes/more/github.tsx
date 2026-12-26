import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BookMarked, Check, CircleCheck, CircleDot, CircleX, Code, Copy, File, Folder, GitFork, History, LoaderCircle, MessageSquare, Play, Scale, Star, Tag } from 'lucide-react'
import { Av, Btn, Col, Pick, Row, Tx, Win, useFlash, useWhen, type SceneProps } from '../../ui/kit'
import { copy } from '../../lib'

type Tab = 'code' | 'issues' | 'talk' | 'runs'
type Label = 'bug' | 'idea' | 'good first issue'
type Issue = { n: number; title: string; label: Label; by: string }
const TONE: Record<Label, string> = { bug: 'var(--bad)', idea: '#2563eb', 'good first issue': '#7c3aed' }
const FILES = { main: [['src', 'Add the river path', '2 days ago'], ['maps', 'Fix two bridges', '5 days ago'], ['LICENSE', 'First version', 'last year'], ['README.md', 'Explain how to print', '2 days ago']], 'night-map': [['src', 'Dark roads at night', '1 hour ago'], ['maps', 'Dark water colour', '3 hours ago'], ['LICENSE', 'First version', 'last year'], ['README.md', 'Explain how to print', '2 days ago']] } as const
const PAST = { main: [['Add the river path', 'Ines', 'a41f9c2'], ['Fix two bridges', 'Omar', '9be07d1'], ['Draw parks in green', 'Ines', '51c2e88'], ['First version', 'Willow', '0d3a7f4']], 'night-map': [['Dark roads at night', 'Omar', 'c77b1e0'], ['Dark water colour', 'Omar', '2f60a9d'], ['Add the river path', 'Ines', 'a41f9c2'], ['Fix two bridges', 'Omar', '9be07d1']] } as const
const TALKS = [['Can I use the map without internet?', 'Yes. Open the app once at home and it saves the map.', 'Omar'], ['Which city should we draw next?', 'Ghent, please. The canal paths are great.', 'Ines']]
const rowLine = { minHeight: 38, borderTop: '1px solid var(--line)', fontSize: 14 } as const
const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const
const slim = { minHeight: 32, padding: '0 11px', fontSize: 13.5 }

export default function Github({ sel }: SceneProps) {
  const [tab, setTab] = useState<Tab>('code')
  const [star, setStar] = useState(false)
  const [mine, setMine] = useState(false)
  const [branch, setBranch] = useState<keyof typeof FILES>('main')
  const [past, setPast] = useState(false)
  const [menu, setMenu] = useState(false)
  const [copied, flash] = useFlash(1400)
  const [issues, setIssues] = useState<Issue[]>([{ n: 31, title: 'Bridge on Mill Road is missing', label: 'bug', by: 'Ines' }, { n: 28, title: 'Add drinking fountains', label: 'good first issue', by: 'Omar' }, { n: 25, title: 'Show steep hills in red', label: 'idea', by: 'Tove' }])
  const [title, setTitle] = useState('')
  const [label, setLabel] = useState<Label>('bug')
  const [talk, setTalk] = useState(0)
  const [run, setRun] = useState<'bad' | 'wait' | 'ok'>('bad')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const code = () => tab !== 'code' && setTab('code')
  useWhen(sel, { branchmenu: code, historyx: code, codebtn: () => (code(), setMenu(true)), readmex: code, releasex: code, licensex: code, contributors: code, issuex: () => setTab('issues'), labelx: () => setTab('issues'), discussionx: () => setTab('talk'), actionsx: () => setTab('runs') })
  const add = () => {
    if (!title.trim()) return
    setIssues([{ n: Math.max(...issues.map((i) => i.n)) + 1, title: title.trim(), label, by: 'You' }, ...issues])
    setTitle('')
  }
  const again = () => (setRun('wait'), clearTimeout(timer.current), (timer.current = window.setTimeout(() => setRun('ok'), 1100)))
  const Mark = ({ s }: { s: typeof run }) => (s === 'wait' ? <LoaderCircle size={17} className="spin" /> : s === 'ok' ? <CircleCheck size={17} color="var(--ok)" /> : <CircleX size={17} color="var(--bad)" />)
  const side = (w: string, I: typeof Tag, t: string, b: ReactNode) => <Col data-w={w} data-at="l" g={2} f="1 1 96px" style={{ fontSize: 13.5 }}><Row g={6}><I size={14} color="var(--ink3)" /><Tx s={13} m>{t}</Tx></Row>{b}</Col>
  return (
    <Win url={`${mine ? 'you' : 'willow'}/bike-map`} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g="8px 10px" j="space-between" p="11px 14px 8px">
        <Row g={8}>
          <BookMarked size={17} color="var(--ink3)" aria-hidden />
          <Tx s={16} data-w="repox" data-at="t"><span style={{ display: 'inline-block', minWidth: 46, textAlign: 'right' }}>{mine ? 'you' : 'willow'}</span> / <b>bike-map</b></Tx>
          <Tx s={13} data-w="visibilityx" data-at="b" style={{ padding: '1px 8px', borderRadius: 6, boxShadow: 'inset 0 0 0 1px var(--line2)', color: 'var(--ink2)' }}>Public</Tx>
        </Row>
        <Row g={7}>
          <Btn data-w="star" data-at="t" aria-pressed={star} onClick={() => setStar(!star)} style={slim}><Star size={15} fill={star ? '#e3a008' : 'none'} color={star ? '#e3a008' : 'currentColor'} /> {star ? 'Starred' : 'Star'} <b style={{ minWidth: 24 }}>{star ? 219 : 218}</b></Btn>
          <Btn data-w="forkx" data-at="t" aria-pressed={mine} onClick={() => setMine(!mine)} style={slim}><GitFork size={15} /> {mine ? 'Forked' : 'Fork'} <b>{mine ? 15 : 14}</b></Btn>
        </Row>
      </Row>
      <Row g={2} p="0 8px" style={{ borderBottom: '1px solid var(--line)' }}>
        {([['code', Code, 'Code'], ['issues', CircleDot, `Issues ${issues.length}`], ['talk', MessageSquare, 'Discussions'], ['runs', Play, 'Actions']] as const).map(([k, I, t]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} style={{ display: 'flex', alignItems: 'center', gap: 6, height: 36, padding: '0 8px', fontSize: 14, fontWeight: tab === k ? 650 : 500, color: tab === k ? 'var(--ink)' : 'var(--ink2)', boxShadow: tab === k ? 'inset 0 -2.5px 0 var(--c)' : 'none' }}><I size={15} className="hide-s" aria-hidden />{t}</button>
        ))}
      </Row>
      <div style={{ position: 'relative', height: 'max(322px, calc(440px - 18cqw))', padding: 14, overflow: 'hidden' }}>
        {tab === 'code' && <Col g={10}>
          <Row g={8} j="space-between">
            <Row g={8}>
              <select aria-label="Branch" data-w="branchmenu" data-at="tl" value={branch} onChange={(e) => setBranch(e.target.value as keyof typeof FILES)} style={{ height: 32, padding: '0 6px', borderRadius: 9, border: 0, background: 'var(--s2)', fontSize: 13.5, fontWeight: 600 }}><option>main</option><option>night-map</option></select>
              <Btn v="ghost" data-w="historyx" data-at="r" aria-pressed={past} onClick={() => setPast(!past)} style={{ ...slim, padding: '0 8px', background: past ? 'var(--s2)' : undefined }}><History size={15} /> {branch === 'main' ? 42 : 44} commits</Btn>
            </Row>
            <Btn v="main" onClick={() => setMenu(!menu)} aria-expanded={menu} style={slim}><Code size={15} /> Get it</Btn>
          </Row>
          <Col g={0} style={{ borderBottom: '1px solid var(--line)' }}>
            {(past ? PAST : FILES)[branch].map(([a, b, c], i) => <Row key={a} g={10} style={{ height: 28, borderTop: '1px solid var(--line)', fontSize: 13.5 }}>
              {past ? <History size={14} color="var(--ink3)" /> : i < 2 ? <Folder size={14} color="var(--ct)" /> : <File size={14} color="var(--ink3)" />}
              <b style={{ ...cut, flex: past ? '1.6 1 0' : '1 1 0' }}>{a}</b><span className={past ? '' : 'hide-s'} style={{ ...cut, flex: past ? '.6 1 0' : '1.6 1 0', color: 'var(--ink2)' }}>{b}</span><span style={{ color: 'var(--ink3)', fontFamily: past ? 'var(--mono)' : undefined, fontSize: 13 }}>{c}</span>
            </Row>)}
          </Col>
          <Row g="12px 16px" a="flex-start" wrap>
            <Col data-w="readmex" data-at="tr" g={4} f="1.7 1 280px"><Tx b s={17}>Bike map</Tx><Tx s={14} style={{ color: 'var(--ink2)' }}>A paper map of quiet streets for cycling, drawn by the people who ride them. Print it, fold it, put it in your pocket.</Tx></Col>
            <Row g="10px 12px" f="1 1 150px" wrap a="flex-start">
              {side('releasex', Tag, 'Release', <b>v1.4.0, 3 May</b>)}
              {side('licensex', Scale, 'License', <b>MIT</b>)}
              <Row data-w="contributors" data-at="r" g={0}>{['W', 'I', 'O', 'T'].map((t, i) => <Av key={t} t={t} s={28} style={{ marginLeft: i ? -6 : 0, boxShadow: '0 0 0 2px var(--s1)' }} />)}<Tx s={13} m style={{ marginLeft: 8 }}>and 7 more</Tx></Row>
            </Row>
          </Row>
          {menu && <Col className="bx fadein" p={13} g={8} style={{ position: 'absolute', right: 14, top: 52, width: 'min(310px, 88%)', zIndex: 2 }}>
            <Tx b s={14}>Clone it to your computer</Tx>
            <Row g={6} style={{ padding: '6px 6px 6px 10px', borderRadius: 8, background: 'var(--s2)' }}><span data-w="codebtn" data-at="b" style={{ ...cut, flex: 1, fontFamily: 'var(--mono)', fontSize: 13 }}>{`https://git.example/${mine ? 'you' : 'willow'}/bike-map.git`}</span><Btn v="icon" aria-label="Copy the address" onClick={() => (copy(`https://git.example/${mine ? 'you' : 'willow'}/bike-map.git`), flash())} style={{ width: 28, height: 28 }}>{copied ? <Check size={15} /> : <Copy size={15} />}</Btn></Row>
          </Col>}
        </Col>}
        {tab === 'issues' && <Col g={10}>
          <Col g={8} p={11} style={{ borderRadius: 11, background: 'var(--s2)' }}>
            <Row g={8}><input aria-label="New issue title" placeholder="What is wrong, or missing?" value={title} maxLength={44} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} style={{ flex: 1, minWidth: 0, height: 36, padding: '0 10px', border: 0, borderRadius: 8, background: 'var(--s1)', fontSize: 14 }} /><Btn v="main" onClick={add} disabled={!title.trim()} style={{ ...slim, minHeight: 36 }}>Open issue</Btn></Row>
            <Pick v={label} set={setLabel} of={{ bug: 'bug', idea: 'idea', 'good first issue': 'good first issue' }} />
          </Col>
          <div>{issues.slice(0, 5).map((x, i) => <Row key={x.n} g={9} style={rowLine}><CircleDot size={16} color="var(--ok)" style={{ flex: 'none' }} /><span data-w={i ? undefined : 'issuex'} data-at="b" style={{ ...cut, fontWeight: 600 }}>{x.title}</span><Tx s={13} data-w={i ? undefined : 'labelx'} data-at="t" style={{ flex: 'none', padding: '1px 8px', borderRadius: 6, fontWeight: 600, color: TONE[x.label], boxShadow: `inset 0 0 0 1px ${TONE[x.label]}` }}>{x.label}</Tx><Tx s={13} m className="hide-s" style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>#{x.n} by {x.by}</Tx></Row>)}</div>
        </Col>}
        {tab === 'talk' && <Col g={12} data-w="discussionx" data-at="tr">
          <Col g={6}>{TALKS.map(([q], i) => <Btn key={q} onClick={() => setTalk(i)} aria-pressed={talk === i} style={{ justifyContent: 'flex-start', padding: '0 12px', fontSize: 14, background: talk === i ? 'var(--s3)' : 'var(--s2)' }}><MessageSquare size={15} /> <span style={cut}>{q}</span></Btn>)}</Col>
          <Row g={10} a="flex-start" style={{ minHeight: 60 }}><Av t={TALKS[talk][2][0]} s={30} /><Col g={2}><Tx s={13} m>{TALKS[talk][2]} answered</Tx><Tx s={14.5}>{TALKS[talk][1]}</Tx></Col></Row>
        </Col>}
        {tab === 'runs' && <Col g={0} data-w="actionsx" data-at="tr">
          {([['Test the map', 'Add the river path', run], ['Publish the site', 'Add the river path', run === 'ok' ? 'ok' : 'no'], ['Test the map', 'Fix two bridges', 'ok'], ['Publish the site', 'Fix two bridges', 'ok']] as const).map(([t, why, s], i) => <Row key={i} g={10} style={{ ...rowLine, minHeight: 46, borderTop: i ? rowLine.borderTop : 0 }}>{s === 'no' ? <CircleDot size={17} color="var(--ink3)" /> : <Mark s={s} />}<Col g={0} f={1}><b style={cut}>{t}</b><Tx s={13} m style={cut}>{s === 'no' ? 'Waits for the test' : why}</Tx></Col>{i === 0 && <Btn onClick={again} disabled={run === 'wait'} style={slim}>Run again</Btn>}</Row>)}
          <Tx s={13.5} style={{ paddingTop: 12, color: 'var(--ink2)' }}>These start by themselves each time someone pushes a change.</Tx>
        </Col>}
      </div>
    </Win>
  )
}
