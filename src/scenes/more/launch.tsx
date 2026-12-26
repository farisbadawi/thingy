import { useState, type ReactNode } from 'react'
import { DoorClosed, DoorOpen, FolderDown, Minus, Plus } from 'lucide-react'
import { Btn, Bx, Col, Pic, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

// Every number here is made up for the example. The sums are real.
const BUDGET = 500
const VIEWS = 100
const FIRST = 10
const num = (n: number) => Math.round(n).toLocaleString('en-US')

export default function Launch({ sel }: SceneProps) {
  const [ads, setAds] = useState(200)
  const [fan, setFan] = useState(0)
  const [mails, setMails] = useState(20)
  const [posts, setPosts] = useState(1)
  const [kit, setKit] = useState(0)
  const [real, setReal] = useState<'studio' | 'customer'>('studio')
  const [page, setPage] = useState<'plain' | 'promise'>('plain')
  const [friend, setFriend] = useState(false)
  const [open, setOpen] = useState(false)
  useWhen(sel, { earlyaccess: () => setOpen(false), waitlist: () => setOpen(false) })
  const left = BUDGET - ads - fan * 150
  const seen = ads * VIEWS
  const rate = real === 'studio' ? 0.01 : 0.02
  const clicks = seen * rate
  const came = [clicks, fan * 90, mails * 0.2, posts * 25, 40, open ? kit * 120 : 0]
  const visits = came.reduce((a, b) => a + b, 0)
  const joined = Math.round(visits * (page === 'plain' ? 0.04 : 0.08) * (friend ? 1.25 : 1))
  const row = (w: string, t: string, v: string, n: number, down: (() => void) | undefined, up: (() => void) | undefined, free?: ReactNode) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 122px 44px', gap: 8, alignItems: 'center', height: 37, borderBottom: '1px solid var(--line)', fontSize: 14.5 }}>
      <span><span data-w={w} data-at="l">{t}</span></span>
      {free ?? (
        <Row g={0} j="space-between" style={{ borderRadius: 9, background: 'var(--s2)' }}>
          <Btn v="icon" aria-label={'Less: ' + t} disabled={!down} onClick={down} style={{ width: 32, height: 30 }}><Minus size={14} /></Btn>
          <span style={{ fontSize: 13.5, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          <Btn v="icon" aria-label={'More: ' + t} disabled={!up} onClick={up} style={{ width: 32, height: 30 }}><Plus size={14} /></Btn>
        </Row>
      )}
      <b style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{n < 0 ? 'soon' : num(n)}</b>
    </div>
  )
  return (
    <Row wrap g="14px 24px" a="stretch" style={{ width: 'min(100%, 600px)' }}>
      <Col f="1 1 310px" g={12}>
        <Row j="space-between" style={{ fontSize: 14.5 }}><span><b>${left}</b> of ${BUDGET} left to spend</span><Tx m s={13}>visits</Tx></Row>
        <div style={{ marginTop: -8, borderTop: '1px solid var(--line2)' }}>
          {row('paidads', 'Paid ads', '$' + ads, came[0], ads ? () => setAds(ads - 50) : undefined, left >= 50 ? () => setAds(ads + 50) : undefined)}
          {row('influencer', 'A plant YouTuber', fan ? '$150' : 'not hired', came[1], fan ? () => setFan(0) : undefined, !fan && left >= 150 ? () => setFan(1) : undefined)}
          {row('coldoutreach', 'Emails to strangers', mails + ' sent', came[2], mails ? () => setMails(mails - 10) : undefined, mails < 80 ? () => setMails(mails + 10) : undefined)}
          {row('community', 'Fern lovers forum', posts + (posts === 1 ? ' post' : ' posts'), came[3], posts ? () => setPosts(posts - 1) : undefined, posts < 4 ? () => setPosts(posts + 1) : undefined)}
          {row('organic', 'Found us alone', '', came[4], undefined, undefined, <Tx m s={13.5} style={{ textAlign: 'center' }}>costs nothing</Tx>)}
          {row('presskit', 'Newspapers', '', kit && !open ? -1 : came[5], undefined, undefined, <Btn aria-pressed={!!kit} onClick={() => setKit(1 - kit)} style={{ minHeight: 30, padding: '0 8px', fontSize: 13.5, color: kit ? 'var(--ct)' : undefined }}><FolderDown size={15} /> {kit ? 'Kit ready' : 'Make a kit'}</Btn>)}
        </div>
        <Row g={12} a="stretch">
          <Pic k={real === 'studio' ? 1 : 2} style={{ width: 92, flex: 'none', height: 92 }}>
          </Pic>
          <Col f={1} g={5} j="center">
            <div className="pick" role="group" style={{ alignSelf: 'flex-start' }}>
              <button type="button" aria-pressed={real === 'studio'} onClick={() => setReal('studio')} style={{ padding: '0 9px' }}>Our photo</button>
              <button type="button" data-w="usercontent" data-at="t" aria-pressed={real === 'customer'} onClick={() => setReal('customer')} style={{ padding: '0 9px' }}>A customer's</button>
            </div>
            <Tx s={13.5}><span data-w="ctr" data-at="r">{num(clicks)} of {num(seen)} pressed it, <b>{clicks ? rate * 100 : 0}%</b></span></Tx>
            <Tx s={13.5}><span data-w="cpc" data-at="r"><b>{clicks ? '$' + (ads / clicks).toFixed(2) : 'nothing'}</b> for each press</span></Tx>
          </Col>
        </Row>
      </Col>
      <Col f="1 1 240px" g={10}>
        <Bx data-w="landingpage" data-at="tr" p="13px 15px" g={7}>
          <b style={{ font: '700 20px/1.15 var(--display)', letterSpacing: '-.02em', minHeight: 46 }}>{page === 'plain' ? 'Fernly, the plant care app' : 'Never kill a fern again'}</b>
          <Row j="space-between" g={8}>
            <Tx s={13.5} style={{ padding: '6px 12px', borderRadius: 8, background: 'var(--c)', color: 'var(--ci)', fontWeight: 600 }}>Join the list</Tx>
            <Tx s={13.5}><b>{page === 'plain' ? 4 : 8}</b> in 100 join</Tx>
          </Row>
        </Bx>
        <Pick v={page} set={setPage} of={{ plain: 'Say what it is', promise: 'Say why' }} />
        <Tick on={friend} set={setFriend} data-w="referral" data-at="r">Free month for a friend</Tick>
        <Row j="space-between" a="baseline" style={{ borderTop: '1px solid var(--line2)', paddingTop: 8 }}>
          <Tx s={15} role="status"><b>{joined}</b> {open ? 'people are in' : 'people waiting'}</Tx>
          <Tx m s={13}>{num(visits)} visits</Tx>
        </Row>
        <div data-w="waitlist" data-at="tr" style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 4, height: 106, padding: 3, overflow: 'hidden' }}>
          <span data-w="earlyaccess" data-at="l" style={{ display: 'flex', gap: 4, padding: 3, margin: '-3px 0 -3px -3px', borderRadius: 7, boxShadow: 'inset 0 0 0 1.5px var(--c)' }}>
            {Array.from({ length: FIRST }, (_, i) => <i key={i} style={{ width: 9, height: 9, borderRadius: 9, background: i < joined ? 'var(--c)' : 'var(--s3)' }} />)}
          </span>
          {Array.from({ length: Math.max(0, joined - FIRST) }, (_, i) => <i key={i} style={{ width: 9, height: 9, borderRadius: 9, background: open ? 'var(--c)' : 'none', boxShadow: 'inset 0 0 0 2px var(--c)', transition: 'background 240ms' }} />)}
        </div>
        <Btn v="main" data-w="launchday" data-at="b" onClick={() => setOpen(!open)}>{open ? <DoorOpen size={17} /> : <DoorClosed size={17} />} {open ? 'Back to the day before' : 'Launch day: let all in'}</Btn>
      </Col>
    </Row>
  )
}
