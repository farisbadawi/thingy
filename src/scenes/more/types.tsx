import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Bx, Col, Row, Src, Tick, Tx, useWhen, type SceneProps } from '../../ui/kit'

const GONE = Symbol('left out')
const FIELDS = {
  soup: ['Leek', 7, GONE],
  table: [4, 'takeaway', true],
  waiter: ['Mina', null],
  note: ['no salt', GONE],
} as const
type K = keyof typeof FIELDS
type Order = Record<K, unknown>
const show = (v: unknown) => (v === GONE ? 'left out' : typeof v === 'string' ? `"${v}"` : String(v))

/** What the TypeScript checker says about this order. */
function check(o: Order, any: boolean, strict: boolean, guard: boolean): [K, string][] {
  if (any) return []
  const out: [K, string][] = []
  if (o.soup === GONE) out.push(['soup', "Property 'soup' is missing."])
  if (typeof o.soup === 'number') out.push(['soup', "Type 'number' is not assignable to type 'string'."])
  if (o.table === true) out.push(['table', `Type 'boolean' is not assignable to type 'number | "takeaway"'.`])
  if (strict && !guard) out.push(['waiter', "'order.waiter' is possibly 'null'."])
  return out
}
/** The same function without its labels, really run on whatever was passed in. */
function label(input: Order, guard: boolean) {
  const order = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== GONE)) as any // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    if (guard && order.waiter === null) return [true, order.soup.toUpperCase()]
    return [true, order.soup.toUpperCase() + ' from ' + order.waiter.toUpperCase()]
  } catch (e) {
    return [false, (e as Error).message]
  }
}

export default function Types({ sel }: SceneProps) {
  const [o, setO] = useState<Order>({ soup: 'Leek', table: 4, waiter: 'Mina', note: GONE })
  const [any, setAny] = useState(false)
  const [strict, setStrict] = useState(true)
  const [guard, setGuard] = useState(true)
  const errs = check(o, any, strict, guard)
  useWhen(sel, { typeerror: () => errs.length || (setAny(false), setO({ ...o, soup: 7 })), guard: () => setGuard(true) })
  const [ok, out] = label(o, guard)
  const code = `
enum Size { <<enum@tr|Small, Large>> }
interface <<interface@r|Order>> {
  soup<<annotation@r|: string>>
  size: Size
  table: <<union@r|number | "takeaway">>
  waiter: <<nullable@r|string | null>>
  <<optional@l|note?>>: string
}
<<signature@tl|function label(order: ${any ? 'any' : 'Order'}): string>> {
  ${guard ? '<<guard@r|if (order.waiter === null)>>' : '// nobody checks for null'}
    ${guard ? 'return big(order.soup)' : ''}
  return big(order.soup, order.waiter)
}
const text<<inference@b|: string>> = label(order)
const old = JSON.parse(file) <<cast@b|as Order>>
<<generic@bl|function first<T>(list: T[]): T>>`
  return (
    <Row wrap g={16} a="stretch" style={{ width: 'min(100%, 596px)' }}>
      <Src t={code} style={{ flex: '1 1 316px', minWidth: 0, padding: '14px 16px', fontSize: 13, lineHeight: 1.62 }} />
      <Col f="1 1 240px" g={12}>
        <Bx p="12px 14px" g={6}>
          <Tx b s={14.5}>The order you hand over</Tx>
          {(Object.keys(FIELDS) as K[]).map((k) => {
            const bad = errs.some((e) => e[0] === k)
            return (
              <Row key={k} g={8}>
                <Tx mono s={13} style={{ width: 50, textDecoration: bad ? 'underline wavy var(--bad)' : 'none', textUnderlineOffset: 4 }}>{k}</Tx>
                <div className="pick" role="group" aria-label={k} style={{ flexWrap: 'nowrap' }}>
                  {FIELDS[k].map((v) => (
                    <button key={show(v)} type="button" aria-pressed={o[k] === v} onClick={() => setO({ ...o, [k]: v })} style={{ padding: '0 7px', minHeight: 30, whiteSpace: 'nowrap', font: `500 13px var(${v === GONE ? '--sans' : '--mono'})` }}>
                      {show(v)}
                    </button>
                  ))}
                </div>
              </Row>
            )
          })}
        </Bx>
        <Bx p="12px 14px" g={8}>
          <Tx s={13} m>Before it runs, the checker says</Tx>
          <Row data-w={errs.length ? 'typeerror' : undefined} data-at="tr" g={8} a="flex-start" style={{ height: 40, color: errs.length ? 'var(--bad)' : 'var(--ok)' }} role="status">
            {errs.length ? <X size={17} style={{ flex: 'none', marginTop: 1 }} aria-hidden /> : <Check size={17} style={{ flex: 'none', marginTop: 1 }} aria-hidden />}
            <Tx s={13.5}>{errs.length ? errs[0][1] : any ? 'Nothing. With any, it does not look.' : 'No problems found.'}</Tx>
          </Row>
          <Tx s={13} m>If you run it anyway</Tx>
          <Tx mono s={13} style={{ height: 56, color: ok ? undefined : 'var(--bad)', overflowWrap: 'anywhere' }}>{ok ? `"${out}"` : `Crash: ${out}`}</Tx>
        </Bx>
      </Col>
      <Row wrap g="6px 22px" style={{ flex: '1 1 100%' }}>
        <Tick on={any} set={setAny} data-w="anyx" data-at="b">Use any here</Tick>
        <Tick on={strict} set={setStrict} data-w="strict" data-at="b">Strict checking</Tick>
        <Tick on={guard} set={setGuard}>Check for null first</Tick>
      </Row>
    </Row>
  )
}
