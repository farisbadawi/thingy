import { useEffect, useMemo, useRef, useState } from 'react'
import { Brain, Ear, Hand, Mic, Volume2 } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Bx, Col, Dial, Pick, Row, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Word = [text: string, from: number, to: number, noisy?: string]
const ONE: Word[] = [['Hey', 0.2, 0.42], ['Spoke,', 0.44, 0.85], ['can', 1.2, 1.38], ['you', 1.4, 1.55], ['fix', 1.58, 1.8], ['a', 1.82, 1.9], ['flat', 1.92, 2.2, 'fat'], ['tire', 2.22, 2.6], ['on', 3.3, 3.45], ['Saturday?', 3.47, 4.05, 'Sunday?']]
const TWO: Word[] = [['And', 4.2, 4.36, ''], ['my', 4.38, 4.52], ['scooter!', 4.54, 5]]
const WAIT: Word[] = [['Wait,', 0, 0.3], ['how', 0.36, 0.5], ['much?', 0.52, 0.85]]
const LONG = 'Yes to both. We open at nine on Saturday. A flat costs fifteen dollars.'.split(' ')
const SHORT = 'Yes, we fix flats every day.'.split(' ')
const END = 10.6
const THINK = 0.5
const BARS = 106
const bare = (w: string) => w.toLowerCase().replace(/\W/g, '')
/** Fewest swapped, missing or extra words between what was said and what was heard. */
function slips(a: string[], b: string[]) {
  let row = b.map((_, j) => j + 1)
  a.forEach((x, i) => {
    let [diag, left] = [i, i + 1]
    row = row.map((up, j) => {
      const v = Math.min(diag + +(x !== b[j]), up + 1, left + 1)
      ;[diag, left] = [up, v]
      return v
    })
  })
  return row.at(-1) ?? a.length
}
const loud = (words: Word[], t: number) => {
  const w = words.find(([, a, b]) => t >= a && t < b)
  return w ? (0.35 + 0.65 * Math.abs(Math.sin(t * 47) * Math.cos(t * 19))) * Math.sin(Math.PI * Math.min(0.97, Math.max(0.12, (t - w[1]) / (w[2] - w[1])))) ** 0.5 : 0
}

export default function Voice({ sel }: SceneProps) {
  const [t, setT] = useState(END)
  const [on, setOn] = useState(false)
  const [wait, setWait] = useState(0.9)
  const [clean, setClean] = useState(true)
  const [voice, setVoice] = useState<'stock' | 'mina'>('stock')
  const [cut, setCut] = useState<number | null>(null)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  // The pause before "on Saturday" lasts 0.7 s. A shorter wait answers in the middle of the sentence.
  const early = wait < 0.7
  const stop = early ? 2.6 : 5
  const start = stop + wait + THINK
  const reply = useMemo<Word[]>(() => (early ? SHORT : LONG).map((w, i) => [w, start + i * 0.27, start + i * 0.27 + 0.24]), [early, start])
  const said = [...ONE, ...TWO].filter((w) => w[2] <= stop + 0.01)
  const heard = said.map((w) => (clean ? w[0] : (w[3] ?? w[0]))).filter(Boolean)
  const wrong = slips(said.map((w) => bare(w[0])), heard.map(bare))
  const last = Math.min(END, cut ?? reply.at(-1)![2])
  const still = () => (cancelAnimationFrame(raf.current), setOn(false))
  const play = () => {
    still()
    setCut(null)
    if (calm()) return setT(END)
    setOn(true)
    const t0 = performance.now()
    const run = () => {
      const s = Math.min(END, (performance.now() - t0) / 1000)
      setT(Math.round(s * 20) / 20)
      if (s < END) raf.current = requestAnimationFrame(run)
      else setOn(false)
    }
    run()
  }
  const change = (fn: () => void) => (still(), setCut(null), setT(END), fn())
  const talking = on && t > start && cut === null && t < last
  useWhen(sel, { interim: () => t > 0.4 && t < stop || (still(), setCut(null), setT(2.1)), ...Object.fromEntries(['v2vlatency', 'diarization', 'wer'].map((k) => [k, () => on || t >= END || setT(END)])) })
  const phase = t < stop + wait ? 0 : t < start ? 1 : 2
  const status = cut !== null ? 'It stopped the moment you spoke.' : !on && t >= END ? (early ? 'It answered before you were done. Wait longer.' : 'Press talk and watch the line.') : ['Listening', 'Working out an answer', 'Answering'][phase]
  const you = cut === null ? [...ONE, ...TWO] : [...ONE, ...TWO, ...WAIT.map(([w, a, b]) => [w, a + cut, b + cut] as Word)]
  const x = (s: number) => (s / END) * 100 + '%'
  const lane = (words: Word[], color: (s: number) => string, noise: number, w?: string) => (
    <div data-w={w} data-at="tr" style={{ display: 'flex', alignItems: 'center', height: 42 }}>
      {Array.from({ length: BARS }, (_, i) => {
        const s = (i / BARS) * END
        const h = Math.max(loud(words, s), noise * (0.4 + 0.6 * Math.abs(Math.sin(i * 12.9))))
        return <i key={i} style={{ flex: 1, height: '100%', marginRight: 1, borderRadius: 2, background: h ? color(s) : 'var(--s3)', transform: `scaleY(${Math.max(0.04, s <= t ? h : 0)})` }} />
      })}
    </div>
  )
  const line = (name: string, words: string, w?: string, grey?: string, low?: boolean) => (
    <Row a="baseline" g={10} style={{ minHeight: low ? 24 : 42, fontSize: 14.5, lineHeight: 1.4 }}>
      <b data-w={w} data-at="l" style={{ width: 76, flex: 'none', fontSize: 13.5, color: 'var(--ct)' }}>{name}</b>
      <span>
        {words} {grey && <i data-w="interim" data-at="r" style={{ color: 'var(--ink3)' }}>{grey}</i>}
      </span>
    </Row>
  )
  const text = (list: Word[]) => list.filter((w) => w[1] <= t && w[2] <= stop + 0.01).map((w) => (clean ? w[0] : (w[3] ?? w[0]))).filter(Boolean)
  const first = text(ONE)
  const open = t < stop && first.length > 0
  return (
    <Col g={9} style={{ width: 'min(100%, 600px)' }}>
      <Row wrap g={10}>
        <Btn v="main" onClick={play} style={{ width: 96 }}><Mic size={17} /> Talk</Btn>
        <Btn data-w="bargein" data-at="b" disabled={!talking} onClick={() => setCut(t)}><Hand size={17} /> Interrupt</Btn>
        <Tx role="status" style={{ flex: '1 1 200px', color: 'var(--ink2)' }}>{status}</Tx>
      </Row>
      <Bx p="8px 14px" g={4}>
        <Row j="space-between" style={{ fontSize: 13.5 }}><b>You and your kid</b><Tx m s={13}>{END.toFixed(0)} seconds</Tx></Row>
        <div style={{ position: 'relative' }}>
          {lane(you, (s) => (s > 4.1 && s < 5.1 ? 'var(--ink3)' : 'var(--c)'), clean ? 0 : 0.3)}
          <i data-w="wakeword" data-at="t" style={{ position: 'absolute', left: x(0.1), width: x(0.85), top: 0, height: 42, borderRadius: 7, boxShadow: 'inset 0 0 0 2px var(--c)' }} />
        </div>
        <div data-w="vad" data-at="l" style={{ position: 'relative', height: 9, borderRadius: 5, background: 'var(--s2)', overflow: 'hidden' }}>
          {[[0.2, 0.85], [1.2, 2.6], [3.3, 5], ...(cut === null ? [] : [[cut, cut + 0.85]])].map(([a, b]) => (
            <i key={a} style={{ position: 'absolute', left: x(a), width: x(b - a), top: 0, bottom: 0, background: 'var(--ok)', transformOrigin: '0 0', transform: `scaleX(${Math.max(0, Math.min(1, (t - a) / (b - a)))})` }} />
          ))}
        </div>
        <div style={{ position: 'relative', height: 26, paddingTop: 6, fontSize: 13.5 }}>
          <b>{voice === 'mina' ? 'Spoke, as Mina' : 'Spoke'}</b>
          {t >= start && (
            <Row data-w="v2vlatency" data-at="b" j="center" style={{ position: 'absolute', left: x(stop), width: x(start - stop), top: 4, height: 20, borderRadius: 5, background: 'color-mix(in oklab, var(--c) 18%, var(--s1))', fontSize: 13, fontWeight: 650, whiteSpace: 'nowrap' }}>
              {(wait + THINK).toFixed(1)} s
            </Row>
          )}
        </div>
        {lane(reply.filter((w) => w[1] < (cut ?? 99)), () => (voice === 'mina' ? 'var(--ok)' : 'var(--ink2)'), 0)}
      </Bx>
      <Row g={8} wrap style={{ fontSize: 14 }}>
        {([['stt', Ear, 'Sound to words'], [undefined, Brain, 'Think'], ['tts', Volume2, 'Words to sound']] as const).map(([w, I, n], i) => (
          <Row key={n} data-w={w} data-at="t" f="1 1 90px" g={7} j="center" style={{ minHeight: 34, borderRadius: 9, padding: '0 8px', fontWeight: 600, background: on && phase === i ? 'var(--c)' : 'var(--s2)', color: on && phase === i ? 'var(--ci)' : undefined, transition: 'background 180ms' }}>
            <I size={16} /> {n}
          </Row>
        ))}
      </Row>
      <Row wrap g="8px 16px" a="stretch">
        <Col data-w="transcript" data-at="tl" f="1 1 300px" g={0} style={{ minHeight: 108, paddingLeft: 8 }}>
          {line('Speaker 1', (open ? first.slice(0, -1) : first).join(' ') + (cut !== null && t > cut + 0.8 ? ' Wait, how much?' : ''), 'diarization', open ? first.at(-1) : '')}
          {line('Speaker 2', text(TWO).join(' '), undefined, '', true)}
          {line('Spoke', reply.filter((w) => w[1] <= Math.min(t, cut ?? 99)).map((w) => w[0]).join(' '))}
        </Col>
        <Col f="1 1 215px" g={5}>
          <Dial t="Wait for silence" w="turndetect" at="tr" v={wait} set={(v) => change(() => setWait(v))} min={0.3} max={1.5} step={0.1} unit=" s" />
          <Tick on={clean} set={(v) => change(() => setClean(v))} data-w="noisesuppress" data-at="r">Remove street noise</Tick>
          <Tx data-w="wer" data-at="r" style={{ alignSelf: 'flex-start', color: wrong ? 'var(--bad)' : undefined }}>{wrong} of {said.length} words wrong, <b>{Math.round((wrong / said.length) * 100)}%</b></Tx>
          <Pick v={voice} set={setVoice} of={{ stock: 'Stock', mina: 'Mina, who agreed' }} data-w="voiceclone" data-at="b" />
        </Col>
      </Row>
    </Col>
  )
}
