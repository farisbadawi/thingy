import { useRef, useState, type ReactNode } from 'react'
import { ArrowUp, BadgeCheck, Copy, Flag, Heart, Mail, MessageCircle, MoreHorizontal, Repeat2, Send, X } from 'lucide-react'
import { Av, Btn, Bx, Col, Pic, Row, Tx, useFlash, useWhen, type SceneProps } from '../../ui/kit'
import { calm } from '../../lib'

type P = { id: string; who: string; at: string; ago: string; min: number; text: string; pic?: number; ok?: boolean; like: number; re: number }
const POSTS: P[] = [
  { id: 'a', who: 'Wren Alder', at: '@wrenplots', ago: '3 h', min: 180, ok: true, text: 'First tomatoes off the balcony. Thank you @tomas_digs for the seeds. #balconygarden', pic: 0, like: 38, re: 4 },
  { id: 'b', who: 'Ivo Pell', at: '@ivo_pell', ago: '1 h', min: 60, text: 'Free compost at the north gate until Sunday. Bring a bag. #compost', like: 12, re: 9 },
]
const NEW: P = { id: 'n', who: 'Sana Bright', at: '@sanagrows', ago: 'now', min: 0, text: 'Slugs ate my lettuce. All of it. Send advice or cake. #slugs', like: 0, re: 0 }
const LIMIT = 60
const CSS = `.fe-b{position:relative;height:334px;overflow:auto;scrollbar-width:thin}
.fe-p{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr);gap:0 11px;padding:13px 18px 5px;border-bottom:1px solid var(--line)}
.fe-t{display:flex;align-items:center;gap:7px;min-height:34px;padding:0 8px;margin-left:-8px;border-radius:9px;font-size:14px;font-weight:550;color:var(--ink2);font-variant-numeric:tabular-nums}
.fe-t:hover{background:var(--s2)}
.fe-t:active svg{transform:scale(.8)}
.fe-t svg{transition:transform 200ms var(--spring)}
.fe-tab{position:relative;height:50px;padding:0 4px;font-size:15px;font-weight:600;color:var(--ink3)}
.fe-tab[aria-pressed=true]{color:var(--ink)}
.fe-tab[aria-pressed=true]::after{content:'';position:absolute;inset:auto 0 0;height:3px;border-radius:3px 3px 0 0;background:var(--c)}
.fe-n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@container stage (max-width:520px){.fe-b{height:420px}.fe-p{padding:12px 12px 4px;gap:0 9px}.fe-x{display:none}.fe-f.b{width:74px!important}.fe-m.b{width:22px!important}}`

export default function Feed({ sel }: SceneProps) {
  const [tab, setTab] = useState<'you' | 'new'>('you')
  const [extra, setExtra] = useState(false)
  const [follow, setFollow] = useState<string[]>([])
  const [liked, setLiked] = useState<string[]>([])
  const [again, setAgain] = useState<string[]>([])
  const [menu, setMenu] = useState('')
  const [hid, setHid] = useState<string[]>([])
  const [peek, setPeek] = useState(false)
  const [text, setText] = useState('')
  const [mine, setMine] = useState<string[]>([])
  const [dm, setDm] = useState(false)
  const [chat, setChat] = useState<string[]>([])
  const [line, setLine] = useState('')
  const [told, tell] = useFlash(1600)
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<HTMLDivElement>(null)
  const shut = () => (setMenu(''), setDm(false))
  const wrenUp = () => (shut(), setHid((h) => h.filter((x) => x !== 'a')))
  useWhen(sel, { report: () => (setDm(false), setMenu('a')), dm: () => (setMenu(''), setDm(true)), moderation: () => (shut(), setPeek(false)), newposts: () => setExtra(false), post: wrenUp, mention: wrenUp, hashtag: wrenUp, handle: wrenUp, verified: wrenUp, follow: wrenUp, reaction: wrenUp, repost: wrenUp, replythread: shut }, true)
  const list = [...(extra ? [NEW] : []), ...POSTS].sort((a, b) => (tab === 'new' ? a.min - b.min : 0))
  const flip = (l: string[], set: (v: string[]) => void, id: string) => set(l.includes(id) ? l.filter((x) => x !== id) : [...l, id])
  const rich = (t: string, first: boolean): ReactNode => t.split(/([@#]\w+)/).map((x, i) => (i % 2 ? <b key={i} data-w={first ? (x[0] === '@' ? 'mention' : 'hashtag') : undefined} data-at={x[0] === '@' ? 't' : 'r'} style={{ fontWeight: 600, color: 'var(--ct)' }}>{x}</b> : x))
  const reply = () => {
    if (!text.trim()) return
    ;(setMine([...mine, text.trim()]), setText(''), setHid((h) => h.filter((x) => x !== 'a')))
    requestAnimationFrame(() => last.current && box.current?.scrollTo({ top: last.current.offsetTop - 180, behavior: calm() ? 'instant' : 'smooth' }))
  }
  const names = /@(\w*)$/.exec(text)
  const say = (who: string, at: string, t: ReactNode, key: string) => (
    <Row key={key} g={9} a="flex-start" style={{ padding: '7px 0' }}><Av t={who[0]} s={26} /><Col g={0}><Row g={6}><Tx b>{who}</Tx><Tx m s={13} className="fe-x">{at}</Tx></Row><Tx s={14.5}>{t}</Tx></Col></Row>
  )
  return (
    <div className="bx" style={{ position: 'relative', width: 'min(100%, 560px)', overflow: 'hidden' }}>
      <style>{CSS}</style>
      <Row g={16} p="0 18px" style={{ borderBottom: '1px solid var(--line)' }}>
        <button type="button" className="fe-tab" data-w="algofeed" data-at="tl" aria-pressed={tab === 'you'} onClick={() => setTab('you')}>For you</button>
        <button type="button" className="fe-tab" aria-pressed={tab === 'new'} onClick={() => setTab('new')}>Newest</button>
        <span style={{ marginLeft: 'auto', minWidth: 112, textAlign: 'right' }}>{!extra ? <Btn v="main" data-w="newposts" data-at="l" onClick={() => (setExtra(true), setTab('new'), box.current?.scrollTo({ top: 0 }))} style={{ minHeight: 32, padding: '0 12px', borderRadius: 99, fontSize: 14 }}><ArrowUp size={15} /> 1 new post</Btn> : <Tx m>Up to date</Tx>}</span>
      </Row>
      <div className="fe-b" ref={box}>
        {list.map((p) => {
          const w = p.id === 'a'
          return (
            <div key={p.id} className="fe-p" data-w={w ? 'post' : undefined} data-at="tl">
              <Av t={p.who[0]} s={40} />
              <Col g={5}>
                <Row g={6} style={{ height: 40 }}>
                  <Col g={0} f={1}>
                    <Row g={4}><b className="fe-n" style={{ fontWeight: 650, lineHeight: 1.25 }}>{p.who}</b>{p.ok && <BadgeCheck data-w="verified" data-at="t" size={17} fill="var(--c)" color="var(--s1)" aria-label="Verified" style={{ flex: 'none' }} />}</Row>
                    <Row g={6} style={{ fontSize: 13.5, color: 'var(--ink3)', lineHeight: 1.25 }}><span data-w={w ? 'handle' : undefined} data-at="b">{p.at}</span><span className="fe-x">{p.ago}</span></Row>
                  </Col>
                  {w && <Btn v="icon" data-w={dm ? undefined : 'dm'} data-at="t" aria-label="Send Wren a private message" onClick={() => (setMenu(''), setDm(!dm))} style={{ width: 34, height: 34 }}><Mail size={16} /></Btn>}
                  <Btn className="fe-f" v={follow.includes(p.id) ? 'quiet' : 'main'} data-w={w ? 'follow' : undefined} data-at="t" onClick={() => flip(follow, setFollow, p.id)} style={{ minHeight: 34, width: 88, padding: 0, fontSize: 14 }}>{follow.includes(p.id) ? 'Following' : 'Follow'}</Btn>
                  <Btn v="icon" className="ghost fe-m" aria-label={'More about the post by ' + p.who} onClick={() => (setDm(false), setMenu(menu === p.id ? '' : p.id))} style={{ width: 30, height: 34 }}><MoreHorizontal size={18} /></Btn>
                </Row>
                <Tx s={15.5} style={{ lineHeight: 1.42 }}>{rich(p.text, w)}</Tx>
                {p.pic !== undefined && <Pic k={p.pic} style={{ height: 96 }} />}
                <Row g={22}>
                  <span className="fe-t"><MessageCircle size={17} /> {w ? 2 + mine.length : 0}</span>
                  <button type="button" className="fe-t" data-w={w ? 'repost' : undefined} data-at="t" aria-label="Repost" aria-pressed={again.includes(p.id)} onClick={() => flip(again, setAgain, p.id)} style={{ color: again.includes(p.id) ? 'var(--ok)' : undefined }}><Repeat2 size={18} /> {p.re + +again.includes(p.id)}</button>
                  <button type="button" className="fe-t" data-w={w ? 'reaction' : undefined} data-at="t" aria-label="Like" aria-pressed={liked.includes(p.id)} onClick={() => flip(liked, setLiked, p.id)} style={{ color: liked.includes(p.id) ? 'var(--bad)' : undefined }}><Heart size={17} fill={liked.includes(p.id) ? 'currentColor' : 'none'} /> {p.like + +liked.includes(p.id)}</button>
                </Row>
              </Col>
              {w && (
                <div data-w="replythread" data-at="l" style={{ gridColumn: 2, margin: '3px 0 8px', paddingLeft: 13, borderLeft: '2px solid var(--line2)' }}>
                  {say('Tomas Reed', '@tomas_digs', 'Told you. They love the heat.', 't')}
                  <Row data-w="moderation" data-at="r" j="space-between" g={8} style={{ minHeight: 40, margin: '4px 0', padding: '0 4px 0 12px', borderRadius: 9, background: 'var(--s2)', fontSize: 14, color: 'var(--ink2)' }}><span>{peek ? '“Cheap watches!! Press here”' : 'A moderator hid this ad'}</span><button type="button" onClick={() => setPeek(!peek)} style={{ minHeight: 34, padding: '0 9px', fontWeight: 650, color: 'var(--ink)' }}>{peek ? 'Hide' : 'Show'}</button></Row>
                  {mine.map((t, i) => <div key={i} ref={i === mine.length - 1 ? last : undefined} className="fadein">{say('You', '@you', rich(t, false), 'm' + i)}</div>)}
                </div>
              )}
              {menu === p.id && (
                <Bx p={5} g={0} className="fadein" style={{ position: 'absolute', zIndex: 3, right: 16, top: 54, width: 168, boxShadow: '0 0 0 1px var(--line2), 0 18px 36px -14px rgba(0,0,0,.4)' }}>
                  <Btn v="ghost" onClick={() => (tell(), setMenu(''))} style={{ justifyContent: 'flex-start', padding: '0 10px' }}><Copy size={16} /> Copy link</Btn>
                  <Btn v="ghost" data-w="report" data-at="l" onClick={() => (setHid([...hid, p.id]), setMenu(''))} style={{ justifyContent: 'flex-start', padding: '0 10px', color: 'var(--bad)' }}><Flag size={16} /> Report</Btn>
                </Bx>
              )}
              {hid.includes(p.id) && <Col className="fadein" a="center" j="center" g={9} style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'var(--s1)', textAlign: 'center', padding: 20 }}><Tx b s={16}>Thank you. We hid this post for you.</Tx><Tx style={{ color: 'var(--ink2)' }}>A person will check it today.</Tx><Btn onClick={() => setHid(hid.filter((x) => x !== p.id))}>Undo</Btn></Col>}
            </div>
          )
        })}
      </div>
      <Row g={9} p="0 12px 0 18px" style={{ position: 'relative', height: 58, borderTop: '1px solid var(--line)' }}>
        <div className="fieldbox" style={{ flex: 1, minWidth: 0 }}><input aria-label="Reply to Wren" placeholder="Reply to Wren" maxLength={LIMIT} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && reply()} /><span data-w="charlimit" data-at="t" style={{ fontSize: 13.5, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: LIMIT - text.length <= 10 ? 'var(--bad)' : 'var(--ink3)' }}>{LIMIT - text.length}</span></div>
        <Btn v="main" disabled={!text.trim()} onClick={reply}>Reply</Btn>
        {names && <Bx p={5} g={0} style={{ position: 'absolute', left: 18, bottom: 54, width: 190, zIndex: 4 }}>{['tomas_digs', 'wrenplots', 'ivo_pell'].filter((n) => n.startsWith(names[1])).map((n) => <Btn key={n} v="ghost" onClick={() => setText(text.replace(/@\w*$/, '@' + n + ' ').slice(0, LIMIT))} style={{ justifyContent: 'flex-start', minHeight: 34, padding: '0 10px' }}>@{n}</Btn>)}</Bx>}
      </Row>
      {told && <div className="toast fadein" style={{ position: 'absolute', left: '50%', bottom: 70, translate: '-50% 0', zIndex: 4 }}>Link copied</div>}
      {dm && (
        <Bx data-w="dm" data-at="l" className="fadein" g={0} style={{ position: 'absolute', zIndex: 5, right: 12, bottom: 12, width: 264, height: 250, overflow: 'hidden', boxShadow: '0 0 0 1px var(--line2), 0 24px 50px -16px rgba(0,0,0,.5)' }}>
          <Row g={8} p="8px 8px 8px 12px" style={{ background: 'var(--s2)' }}><Av t="W" s={26} /><Col g={0} f={1}><Tx b>Wren Alder</Tx></Col><Btn v="icon" aria-label="Close the messages" onClick={() => setDm(false)} style={{ width: 30, height: 30 }}><X size={16} /></Btn></Row>
          <Col g={7} p={12} j="flex-end" f={1} style={{ overflow: 'hidden' }}>
            {['Want some seeds? I have plenty.', ...chat].slice(-4).map((t, i) => <span key={t + i} style={{ alignSelf: chat.includes(t) ? 'flex-end' : 'flex-start', maxWidth: '84%', padding: '7px 11px', borderRadius: 13, fontSize: 14, background: chat.includes(t) ? 'var(--c)' : 'var(--s2)', color: chat.includes(t) ? 'var(--ci)' : undefined }}>{t}</span>)}
          </Col>
          <Row g={6} p="0 8px 8px"><div className="fieldbox" style={{ flex: 1, minWidth: 0, minHeight: 36 }}><input aria-label="Private message to Wren" placeholder="Only Wren sees this" value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && line.trim() && (setChat([...chat, line.trim()]), setLine(''))} style={{ fontSize: 14 }} /></div><Btn v="icon" className="main" aria-label="Send" disabled={!line.trim()} onClick={() => (setChat([...chat, line.trim()]), setLine(''))} style={{ width: 36, height: 36 }}><Send size={16} /></Btn></Row>
        </Bx>
      )}
    </div>
  )
}
