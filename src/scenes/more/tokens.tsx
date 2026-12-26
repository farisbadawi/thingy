import { useState, type CSSProperties } from 'react'
import { Cloud, Laptop } from 'lucide-react'
import { Bx, Col, Dial, Row, Tick, Tx } from '../../ui/kit'

// Round numbers made up for this example. Prices are dollars for a million tokens.
const MODELS = [
  { n: 'Big', size: 400, inn: 10, out: 40, speed: 50 },
  { n: 'Medium', size: 70, inn: 2, out: 8, speed: 100 },
  { n: 'Small', size: 8, inn: 0.2, out: 0.8, speed: 200 },
  { n: 'Your laptop', size: 8, inn: 0, out: 0, speed: 10 },
]
const RULES = 3000
const THINK = 2000
const LIMIT = 200000
const whole = (n: number) => Math.round(n).toLocaleString('en-US')
const money = (d: number) => (d === 0 ? 'free' : d < 0.1 ? (d * 100).toFixed(d < 0.001 ? 3 : 2) + ' cents' : '$' + d.toFixed(2))

export default function Tokens() {
  const [m, setM] = useState(0)
  const [ask, setAsk] = useState(2000)
  const [ans, setAns] = useState(400)
  const [think, setThink] = useState(false)
  const [reuse, setReuse] = useState(false)
  const [later, setLater] = useState(false)
  const [pack, setPack] = useState(true)
  const [cap, setCap] = useState(20)
  const q = MODELS[m]
  const off = later ? 0.5 : 1
  const inn = ((ask + RULES * (reuse ? 0.1 : 1)) * q.inn * off) / 1e6
  const out = (ans * q.out * off) / 1e6
  const thought = think ? (THINK * q.out * off) / 1e6 : 0
  const total = inn + out + thought
  // Every setting takes 16 bits, which is 2 bytes. Squeezed to 4 bits it takes a quarter of that.
  const file = 8 * (pack ? 0.5 : 2)
  const speed = m === 3 ? q.speed * (pack ? 3 : 1) : q.speed
  const all = RULES + ask + ans + (think ? THINK : 0)
  const line: CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 64px 84px', gap: 8, alignItems: 'center', height: 29, fontSize: 14, fontVariantNumeric: 'tabular-nums', textAlign: 'right', whiteSpace: 'nowrap' }
  const item = (t: string, n: number, cost: number, w: string) => (
    <div style={{ ...line, opacity: n ? 1 : 0.5, transition: 'opacity 200ms' }}>
      <span style={{ textAlign: 'left' }}><span data-w={w} data-at="l">{t}</span></span>
      <span>{whole(n)}</span>
      <b>{n ? money(cost) : 'none'}</b>
    </div>
  )
  return (
    <Col g={11} style={{ width: 'min(100%, 600px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(134px, 1fr))', gap: 8 }}>
        {MODELS.map((k, i) => {
          const side = Math.sqrt(k.size) * 2.4
          return (
            <button key={k.n} type="button" aria-pressed={m === i} onClick={() => setM(i)} data-w={i === 3 ? 'localmodel' : undefined} data-at="tr" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1, padding: '10px 12px', borderRadius: 12, textAlign: 'left', fontSize: 13, lineHeight: 1.35, background: m === i ? 'color-mix(in oklab, var(--c) 11%, var(--s1))' : 'var(--s1)', boxShadow: m === i ? '0 0 0 2px var(--c)' : '0 0 0 1px var(--line)' }}>
              <Row j="space-between" a="flex-end" style={{ width: '100%', height: 48, marginBottom: 5 }}>
                <i data-w={i ? undefined : 'modelsize'} data-at="r" style={{ width: side, height: side, borderRadius: 3, background: 'var(--c)' }} />
                {i === 3 ? <Laptop size={17} color="var(--ink3)" /> : <Cloud size={17} color="var(--ink3)" />}
              </Row>
              <b style={{ fontSize: 15 }}>{k.n}</b>
              <span>{k.size} billion settings</span>
              <span data-w={i === 2 ? 'distillation' : i === 1 ? 'pricepermillion' : undefined} data-at="b" style={{ color: 'var(--ink2)' }}>{i === 3 ? `a ${file} GB file` : i === 2 ? 'taught by Big' : `$${k.inn} in, $${k.out} out`}</span>
            </button>
          )
        })}
      </div>
      <Row wrap g={20} a="stretch">
        <Col f="1 1 240px" g={3}>
          <Dial t="Question and files" v={ask} set={setAsk} min={200} max={60000} step={200} unit=" tokens" />
          <Dial t="Length of the answer" v={ans} set={setAns} min={50} max={4000} step={50} unit=" tokens" />
          <Tick on={think} set={setThink}>Think before answering</Tick>
          <Tick on={reuse} set={setReuse} data-w="promptcaching" data-at="r">Reuse the instructions</Tick>
          <Tick on={later} set={setLater} data-w="batchapi" data-at="r">Overnight, half price</Tick>
          <Tick on={pack} set={(v) => (setPack(v), setM(3))} data-w="quantization" data-at="r">Squeeze the laptop one</Tick>
        </Col>
        <Bx f="1 1 290px" p="12px 16px" g={0}>
          <div style={{ ...line, height: 22, fontSize: 13, color: 'var(--ink3)' }}>
            <span style={{ textAlign: 'left' }}>Example prices</span><span>tokens</span><span>cost</span>
          </div>
          {item('What you send', RULES + ask, inn, 'inputtokens')}
          {item('What it thinks', think ? THINK : 0, thought, 'reasoningtokens')}
          {item('What it writes', ans, out, 'outputtokens')}
          <Row j="space-between" a="baseline" style={{ borderTop: '2px solid var(--ink)', marginTop: 5, paddingTop: 7, height: 44 }}>
            <b>One question</b>
            <b style={{ font: '700 25px/1 var(--display)', letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{money(total)}</b>
          </Row>
          <Tx m s={13.5} style={{ height: 22 }}>A thousand like it: {total ? '$' + (total * 1000).toFixed(2) : 'free, but on your power bill'}</Tx>
          <Tx s={13.5} style={{ marginTop: 6 }}><span data-w="tokenspersecond" data-at="l">{speed} tokens a second</span>, done in {Math.max(1, Math.round((all - RULES - ask) / speed))} s</Tx>
          <Tx s={13.5} style={{ marginTop: 5 }}>{m === 3 ? <span data-w="tokenlimit" data-at="r">No limit but the laptop itself</span> : <span data-w="tokenlimit" data-at="r">At most {whole(LIMIT / all)} of these a minute</span>}</Tx>
        </Bx>
      </Row>
      <Row wrap g="4px 20px" data-w="spendlimit" data-at="tl">
        <div style={{ flex: '1 1 220px' }}><Dial t="Stop when I have spent" v={cap} set={setCap} min={5} max={100} step={5} unit=" dollars" /></div>
        <Tx style={{ flex: '1 1 270px' }}>{total ? <>That is <b>{whole(cap / total)}</b> questions a month.</> : 'Nothing to pay, so it never stops.'}</Tx>
      </Row>
    </Col>
  )
}
