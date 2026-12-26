import { useState, type CSSProperties } from 'react'
import { Plus, Zap } from 'lucide-react'
import { Btn, Bx, Col, Dial, Pick, Row, Tx } from '../../ui/kit'

const PLACE = [128, 64, 32, 16, 8, 4, 2, 1]
const mono: CSSProperties = { fontFamily: 'var(--mono)', fontVariantNumeric: 'tabular-nums' }
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')
const LETTERS = { A: 'A', é: 'é', 水: '水' }
const show = (n: number) => (n > 32 && n < 127 ? String.fromCharCode(n) : n === 32 ? 'space' : 'none')
const size = (b: number) => { const i = Math.min(4, Math.floor(Math.log10(b) / 3 + 1e-9)); return +(b / 1000 ** i).toPrecision(3) + ' ' + ['bytes', 'KB', 'MB', 'GB', 'TB'][i] }
const wait = (s: number) => (s < 1 ? 'under a second' : s < 90 ? `${+s.toPrecision(2)} seconds` : s < 5400 ? `${Math.round(s / 60)} minutes` : s < 172800 ? `${Math.round(s / 3600)} hours` : `${Math.round(s / 86400)} days`)

export default function Bits() {
  const [n, setN] = useState(65)
  const [say, setSay] = useState('255 is the most that fits in here.')
  const [spill, setSpill] = useState(false)
  const [hurt, setHurt] = useState(false)
  const [letter, setLetter] = useState<keyof typeof LETTERS>('é')
  const [depth, setDepth] = useState(2)
  const [file, setFile] = useState(7.6)
  const [line, setLine] = useState<'8' | '80' | '800'>('80')
  const put = (v: number, text = '255 is the most that fits in here.') => (setN(v & 255), setSpill(v > 255), setSay(v > 255 ? '256 needs a ninth switch. Back to 0!' : text))
  const bits = PLACE.map((p) => +!!(n & p))
  const sum = PLACE.filter((p) => n & p).join(' + ') || '0'
  const word = [70, 101, 114, n]
  const check = word.reduce((a, b) => a + b) % 256
  const got = hurt ? (check + 4) % 256 : check
  const runs = (bits.join('').match(/0+|1+/g) ?? []).map((r) => `${r.length} ${r[0] === '1' ? 'on' : 'off'}`)
  const steps = 2 ** depth
  const bytes = 10 ** file
  const code = [...new TextEncoder().encode(letter)]
  const strip = Array.from({ length: steps }, (_, i) => { const c = `color-mix(in oklab, var(--c) ${(i / (steps - 1)) * 100}%, white)`; return `${c} ${(i / steps) * 100}% ${((i + 1) / steps) * 100}%` }).join(',')
  const out = (w: string, t: string, v: string, wide?: boolean) => (
    <Col data-w={w} data-at="b" g={1} f={wide ? '1.7 1 0' : '1 1 0'}><Tx m s={13}>{t}</Tx><b style={{ ...mono, fontSize: 'clamp(16px, 3.7cqw, 23px)', whiteSpace: 'nowrap' }}>{v}</b></Col>
  )
  const cell: CSSProperties = { flex: '1 1 250px', minWidth: 0, borderTop: '1px solid var(--line2)', paddingTop: 7 }
  return (
    <Col g={10} style={{ width: 'min(100%, 600px)' }}>
      <Bx p="11px clamp(9px, 3cqw, 18px) 11px" g={9}>
        <Row data-w="byte" data-at="tl" g="clamp(3px, 1.4cqw, 10px)">
          {PLACE.map((p, i) => (
            <button key={p} type="button" role="switch" aria-checked={!!bits[i]} aria-label={`Switch worth ${p}`} data-w={i === 1 ? 'bit' : undefined} data-at="t" onClick={() => put(n ^ p)} style={{ flex: 1, display: 'grid', justifyItems: 'center', gap: 5 }}>
              <Tx m s={13} style={mono}>{p}</Tx>
              <span style={{ position: 'relative', width: '100%', maxWidth: 46, height: 48, borderRadius: 11, background: bits[i] ? 'var(--c)' : 'var(--s3)', transition: 'background 180ms' }}><i style={{ position: 'absolute', left: 4, right: 4, bottom: 4, height: 22, borderRadius: 8, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,.3)', transform: bits[i] ? 'translateY(-18px)' : 'none', transition: 'transform 220ms var(--out)' }} /></span>
              <b style={{ ...mono, fontSize: 17, color: bits[i] ? 'var(--ct)' : 'var(--ink3)' }}>{bits[i]}</b>
            </button>
          ))}
        </Row>
        <Row g={10} a="flex-start">
          {out('binaryn', 'switches', bits.join('').replace(/^(.{4})/, '$1 '), true)}
          <Col g={1} f="1 1 0"><Tx m s={13}>number</Tx><b style={{ ...mono, fontSize: 'clamp(16px, 3.7cqw, 23px)' }}>{n}</b></Col>
          {out('hexn', '16 digits', hex(n))}
          {out('ascii', 'letter', show(n))}
        </Row>
        <Row wrap g="3px 14px" style={{ fontSize: 13 }}>
          <span style={{ ...mono, flex: '1 1 305px', whiteSpace: 'nowrap', color: 'var(--ink3)' }}>{sum} = {n}</span>
          <span data-w="lossless" data-at="tr" style={{ flex: '1 1 200px' }}>Packed: {runs.length < 5 ? runs.join(', ') : 'too mixed to get shorter'}</span>
        </Row>
        <Row wrap g="6px 9px">
          <Btn v="main" onClick={() => put(n + 1)}><Plus size={16} /> Add one</Btn>
          <Btn onClick={() => put(255, 'Full. Now add one more.')}>All on</Btn>
          <Tx s={14} data-w="overflowx" data-at="r" role="status" style={{ flex: '1 1 200px', height: 20, color: spill ? 'var(--bad)' : 'var(--ink2)', fontWeight: spill ? 650 : 400 }}>{say}</Tx>
        </Row>
      </Bx>
      <Row wrap g="8px 24px" a="stretch">
        <Col g={5} style={cell}>
          <Row j="space-between"><span style={{ fontSize: 14 }}>Send <b style={mono}>Fer{show(n).slice(0, 1)}</b></span><Btn onClick={() => setHurt(!hurt)} style={{ minHeight: 28, padding: '0 10px', fontSize: 13.5 }}><Zap size={14} /> {hurt ? 'Repair it' : 'Damage it'}</Btn></Row>
          <Row data-w="checksumx" data-at="r" g={8} style={{ ...mono, fontSize: 14, alignSelf: 'flex-start', color: hurt ? 'var(--bad)' : 'var(--ok)' }}>sent {check}, arrived {got}</Row>
          <Tx s={13} m style={{ height: 18 }}>{hurt ? 'Not the same, so ask for it again.' : 'All four added up. Same number, all good.'}</Tx>
        </Col>
        <Col g={5} style={cell}>
          <Row j="space-between"><Tx s={14}>Other letters</Tx><Pick v={letter} set={setLetter} of={LETTERS} /></Row>
          <Tx s={14} data-w="unicode" data-at="r" style={{ ...mono, alignSelf: 'flex-start' }}>number {letter.codePointAt(0)!.toLocaleString('en-US')}</Tx>
          <Tx s={13} m style={{ height: 18 }}>saved as {code.length} {code.length > 1 ? 'groups' : 'group'} of eight: {code.map(hex).join(' ')}</Tx>
        </Col>
        <Col g={5} style={cell}>
          <Dial w="bitdepth" at="r" t="Switches for one dot" v={depth} set={setDepth} min={1} max={8} />
          <div style={{ height: 20, borderRadius: 6, boxShadow: 'inset 0 0 0 1px var(--line)', background: `linear-gradient(90deg, ${strip})` }} />
          <Tx s={13} m style={{ height: 18 }}>{steps} shades{depth < 5 ? '. You can see the stripes.' : '. Smooth enough.'}</Tx>
        </Col>
        <Col g={5} style={cell}>
          <label className="dial" data-w="kilobyte" data-at="r"><span>A file of <b>{size(bytes)}</b></span><input type="range" aria-label="File size" min={3} max={12} step={0.1} value={file} style={{ '--f': `${((file - 3) / 9) * 100}%` } as CSSProperties} onChange={(e) => setFile(+e.target.value)} /></label>
          <Row g={8} data-w="megabit" data-at="r" style={{ alignSelf: 'flex-start' }}><Pick v={line} set={setLine} of={{ '8': '8', '80': '80', '800': '800' }} /><Tx s={13}>million bits a second</Tx></Row>
          <Tx s={13} m style={{ height: 18 }}>That is {+line / 8} MB a second, so {wait((bytes * 8) / (+line * 1e6))}.</Tx>
        </Col>
      </Row>
    </Col>
  )
}
