import { useState, type ReactNode } from 'react'
import { Check, CircleAlert, FileText, Package, X } from 'lucide-react'
import { Bx, Col, Row, Tx } from '../../ui/kit'

type Kind = 'mit' | 'gpl' | 'cc' | 'free' | 'none'
type Answer = [ok: 0 | 1 | 2, why: string]
// Answers in the order of the questions below: sell, change, pass on, keep secret, no credit. 0 no, 1 yes, 2 yes with a condition.
const DEAL: Record<Kind, { file: string; head: string; body: string; can: Answer[]; end: string }> = {
  mit: { file: 'LICENSE', head: 'MIT License', body: 'Use it, change it, sell it. Keep this note with every copy. If it breaks, that is your problem.', can: [[1, 'Yes'], [1, 'Yes'], [1, 'Yes'], [1, 'Yes'], [0, 'No, keep the note']], end: 'You can sell your app. Put this note on a credits page.' },
  gpl: { file: 'LICENSE', head: 'GNU General Public License 3', body: 'Use it, change it, sell it. If you give your program to others, give them its source code too, under this license.', can: [[2, 'Yes, with the code'], [1, 'Yes'], [2, 'Yes, with the code'], [2, 'Only in private'], [0, 'No, keep the notes']], end: 'Hand out your app, and you must share its code as well.' },
  cc: { file: 'credits.txt', head: 'Creative Commons BY-NC 4.0', body: 'For pictures and text. Share and change it if you name the maker. Not for making money.', can: [[0, 'No, ask the maker'], [2, 'Yes, and say so'], [2, 'Yes, for free'], [1, 'Yes'], [0, 'No, name the maker']], end: 'Fine for a free school project. Not for an app you sell.' },
  free: { file: 'CC0.txt', head: 'CC0, public domain', body: 'The maker gave up every right the law lets them give up. Do what you like with it.', can: [[1, 'Yes'], [1, 'Yes'], [1, 'Yes'], [1, 'Yes'], [1, 'Yes']], end: 'No conditions. Use it anywhere.' },
  none: { file: 'terms.txt', head: 'All rights reserved', body: 'You may do only what the maker agrees to. No terms anywhere? Then you may look, and nothing more.', can: [[0, 'No, ask first'], [0, 'No, ask first'], [0, 'No, ask first'], [0, 'You may not use it'], [0, 'You may not use it']], end: 'Ask the maker, buy it, or pick another package.' },
}

export default function Licenses() {
  const [k, setK] = useState<Kind>('mit')
  const d = DEAL[k]
  const pick = (id: Kind, w: string, t: string, sub: ReactNode) => (
    <button type="button" data-w={w} data-at="t" aria-pressed={k === id} onClick={() => setK(id)} style={{ flex: '1 1 0', minWidth: 0, minHeight: 54, padding: '6px 8px', borderRadius: 10, lineHeight: 1.2, fontWeight: 650, fontSize: 14.5, background: k === id ? 'var(--c)' : 'var(--s1)', color: k === id ? 'var(--ci)' : undefined, boxShadow: '0 0 0 1px var(--line)', transition: 'background 160ms' }}>
      {t}
      <span style={{ display: 'block', fontSize: 13, fontWeight: 400, opacity: 0.86 }}>{sub}</span>
    </button>
  )
  const ask: [string | undefined, string][] = [['commercialuse', 'Sell an app with it inside'], [undefined, 'Change how it looks'], [undefined, 'Pass copies on'], [undefined, 'Keep your own code secret'], ['attribution', 'Leave out the maker']]
  const line = (w: string | undefined, t: string, [ok, why]: Answer) => (
    <Row key={t} wrap j="space-between" g="0 10px" style={{ minHeight: 34, padding: '4px 0', borderBottom: '1px solid var(--line)', fontSize: 14 }}>
      <span data-w={w} data-at="l">{t}</span>
      <Row g={5} style={{ color: ok === 1 ? 'var(--ok)' : ok ? 'var(--ink)' : 'var(--bad)', fontWeight: 600, fontSize: 13.5 }}>
        {ok === 1 ? <Check size={16} /> : ok ? <CircleAlert size={16} /> : <X size={16} />} {why}
      </Row>
    </Row>
  )
  const dep = (name: string, lic: string, w?: string) => <Row data-w={w} data-at="tr" g={7} f="1 1 150px" style={{ minHeight: 44, padding: '5px 11px', borderRadius: 10, boxShadow: `inset 0 0 0 ${w ? '2px var(--c)' : '1px var(--line2)'}`, fontSize: 13.5, lineHeight: 1.2 }}><Package size={17} color="var(--ct)" style={{ flex: 'none' }} /><span><b>{name}</b><br />{lic}</span></Row>
  return (
    <Col g={13} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={8} a="flex-end">
        <Col data-w="opensource" data-at="tl" f="1 1 236px" g={5} p={7} style={{ borderRadius: 14, background: 'var(--s2)' }}>
          <Tx s={13.5} b style={{ paddingLeft: 3 }}>Open source</Tx>
          <Row g={6}>{pick('mit', 'mitlicense', 'MIT', <span data-w="permissive" data-at="b">few rules</span>)}{pick('gpl', 'gpl', 'GPL', <span data-w="copyleft" data-at="b">share alike</span>)}</Row>
        </Col>
        <Row f="1 1 320px" g={6} p="7px 0">{pick('cc', 'creativecommons', 'CC BY-NC', 'for pictures')}{pick('free', 'publicdomain', 'CC0', 'no rules')}{pick('none', 'proprietary', 'Closed', 'ask or buy')}</Row>
      </Row>
      <Row wrap g={18} a="stretch">
        <Bx data-w="licensefile" data-at="tl" f="1 1 210px" p="14px 16px" g={8} style={{ borderRadius: 5, minHeight: 190 }}>
          <Tx m s={13} mono style={{ display: 'flex', gap: 6, alignItems: 'center' }}><FileText size={15} /> {d.file}</Tx>
          <b style={{ font: '700 17px/1.2 var(--display)' }}>{d.head}</b>
          <Tx data-w="copyright" data-at="r" s={13.5} style={{ alignSelf: 'flex-start' }}>{k === 'free' ? 'Made by Ada Brook in 2026' : 'Copyright 2026 Ada Brook'}</Tx>
          <Tx style={{ color: 'var(--ink2)' }}>{d.body}</Tx>
        </Bx>
        <Col f="1 1 330px" g={0}>
          <b style={{ fontSize: 14.5, paddingBottom: 4 }}>Ada's leaf icons: may you...</b>
          {ask.map(([w, t], i) => line(w, t, d.can[i]))}
          {line('trademark', 'Use her brand name, Leafwise', [0, 'No, that is separate'])}
        </Col>
      </Row>
      <Col g={7}>
        <Row wrap g={8}>{dep('chart-kit', 'MIT')}{dep('date-picker', 'MIT')}{dep('leaf-icons', { mit: 'MIT', gpl: 'GPL 3', cc: 'CC BY-NC', free: 'CC0', none: 'closed' }[k], 'dependencylicense')}</Row>
        <Row wrap j="space-between" g="2px 14px">
          {/* Every verdict sits in one cell, so the longest one sets the height for all. */}
          <Tx s={15} role="status" style={{ display: 'grid', fontWeight: 700 }}>{Object.values(DEAL).map((x) => <span key={x.end} style={{ gridArea: '1 / 1', visibility: x === d ? 'visible' : 'hidden' }}>{x.end}</span>)}</Tx><Tx m s={13}>General information, not legal advice.</Tx>
        </Row>
      </Col>
    </Col>
  )
}
