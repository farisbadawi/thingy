import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Soup } from 'lucide-react'
import { Btn, Col, Pick, Row, Src, Tx, useWhen, type SceneProps } from '../../ui/kit'

type Kind = 'rest' | 'graphql' | 'grpc' | 'soap'
type Act = 'one' | 'list' | 'write'
type View = 'ask' | 'sdk' | 'file'
const NAMES: Record<Kind, string> = { rest: 'REST', graphql: 'GraphQL', grpc: 'gRPC', soap: 'SOAP' }
const more = { allergens: ['celery'], photo: 'tomato-large.jpg', supplier: 'Hill Farm', recipe: 'Roast the tomatoes, then add stock.' }
const hex = (n: number) => n.toString(16).padStart(2, '0')
/** The real bytes of the message: field 1 is the name, field 2 is the price in pence. */
const proto = (name: string, pence: number) => ['0a', hex(name.length), ...[...name].map((c) => hex(c.charCodeAt(0))), '10', hex((pence & 127) | 128), hex(pence >> 7)]
const xml = (inner: string) => `<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">\n  <soap:Body>\n    ${inner}\n  </soap:Body>\n</soap:Envelope>`
const FILES: Record<Kind, [w: string, text: string]> = {
  rest: ['openapi', 'openapi: 3.1.0\npaths:\n  /soups/{id}:\n    get:\n      summary: One soup\n      responses:\n        "200":\n          description: The soup\n    patch:\n      summary: Change a soup'],
  graphql: ['schemag', 'type Soup {\n  name: String!\n  price: Float!\n  allergens: [String!]!\n}\ntype Query {\n  soup(id: Int!): Soup\n}\ntype Mutation {\n  setPrice(id: Int!, price: Float!): Soup\n}'],
  grpc: ['proto', 'message Soup {\n  string name = 1;\n  int32 pence = 2;\n}\nservice SoupService {\n  rpc GetSoup (SoupId)\n    returns (Soup);\n  rpc SetPrice (NewPrice)\n    returns (Soup);\n}'],
  soap: ['', '<portType name="SoupService">\n  <operation name="GetSoup">\n    <input message="SoupId"/>\n    <output message="Soup"/>\n  </operation>\n</portType>'],
}
function talk(kind: Kind, act: Act, ver: number): { ask: string; got: string; size: number; app: string } {
  const price = act === 'write' ? 4.8 : 4.5
  const app = `Tomato, £${price.toFixed(2)}`
  if (kind === 'rest') {
    const at = `<<versionx@b|/v${ver}>><<resource@r|/soups${act === 'list' ? '' : '/7'}>>`
    if (act === 'list') return { ask: `GET ${at}?limit=2`, got: `{\n  "items": [\n    { "id": 7, "name": "Tomato" },\n    { "id": 8, "name": "Leek" }\n  ],\n  <<cursor@r|"next": "after-8">>\n}`, size: 83, app: 'Tomato and Leek' }
    const soup = { id: 7, name: 'Tomato', ...(ver === 1 ? { price } : { pence: price * 100 }), ...more }
    const text = JSON.stringify(soup, null, 2).replace(/\[\s+("celery")\s+\]/, '[$1]')
    const cut = text.indexOf('  "allergens"')
    return { ask: act === 'one' ? `GET ${at}` : `PATCH ${at}\n\n{ "price": 4.8 }`, got: `${text.slice(0, cut)}<<overfetch@r|${text.slice(cut, -2)}>>\n}`, size: JSON.stringify(soup).length, app: ver === 1 ? app : 'Tomato, £undefined' }
  }
  if (kind === 'graphql') {
    const field = act === 'one' ? 'soup' : 'setPrice'
    const data = { data: { [field]: { name: 'Tomato', price } } }
    return { ask: act === 'one' ? 'POST /graphql\n\n<<queryg@r|query>> {\n  soup(id: 7) {\n    name\n    price\n  }\n}' : 'POST /graphql\n\n<<mutation@r|mutation>> {\n  setPrice(id: 7, price: 4.8) {\n    name\n    price\n  }\n}', got: JSON.stringify(data, null, 2), size: JSON.stringify(data).length, app }
  }
  if (kind === 'grpc') {
    const b = proto('Tomato', price * 100)
    return { ask: act === 'one' ? 'SoupService/GetSoup\n\n08 07\n\n// field 1 is 7' : 'SoupService/SetPrice\n\n08 07 10 e0 03\n\n// field 1 is 7\n// field 2 is 480', got: `${b.slice(0, 8).join(' ')}\n${b.slice(8).join(' ')}\n\n// field 1 is "Tomato"\n// field 2 is ${price * 100}`, size: b.length, app }
  }
  const got = xml(`<Soup><name>Tomato</name><price>${price}</price></Soup>`)
  return { ask: 'POST /soup-service\n\n' + xml(act === 'one' ? '<GetSoup><id>7</id></GetSoup>' : '<SetPrice><id>7</id><price>4.8</price></SetPrice>'), got, size: got.length, app }
}
const SDK = { one: 'const soup = await soups.get(7)', list: 'const page = await soups.list({ limit: 2 })', write: 'await soups.setPrice(7, 4.8)' }
const pane = { margin: 0, padding: '12px 14px', fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', overflowY: 'auto' } as const

export default function Contracts({ sel }: SceneProps) {
  const [kind, setKind] = useState<Kind>('rest')
  const [act, setAct] = useState<Act>('one')
  const [ver, setVer] = useState<'1' | '2'>('1')
  const [view, setView] = useState<View>('ask')
  const [asked, setAsked] = useState<Kind[]>(['rest'])
  const [wait, setWait] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const doing = act === 'list' && kind !== 'rest' ? 'one' : act
  const t = talk(kind, doing, +ver)
  const go = (k: Kind, v: View = 'ask', a: Act = 'one', n: '1' | '2' = ver) => () => (setKind(k), setView(v), setAct(a), setVer(n), setAsked((x) => (x.includes(k) ? x : [...x, k])))
  useWhen(sel, { restx: () => (kind !== 'rest' || view !== 'ask') && go('rest')(), resource: () => (kind !== 'rest' || view !== 'ask') && go('rest')(), versionx: () => (kind !== 'rest' || view !== 'ask') && go('rest')(), overfetch: go('rest', view, act === 'list' ? 'one' : act), breaking: go('rest', view, act === 'list' ? 'one' : act, '2'), cursor: go('rest', view, 'list'), openapi: go('rest', 'file', act), sdkx: () => setView('sdk'), graphqlx: go('graphql', 'ask', doing), queryg: go('graphql'), mutation: go('graphql', 'ask', 'write'), schemag: go('graphql', 'file', act), grpc: go('grpc', 'ask', doing), proto: go('grpc', 'file', act), soap: go('soap', 'ask', doing) })
  const send = () => {
    setWait(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => (setWait(false), setAsked((x) => (x.includes(kind) ? x : [...x, kind]))), 380)
  }
  const ready = asked.includes(kind) && !wait
  const broken = ready && kind === 'rest' && ver === '2' && doing !== 'list'
  const word = view === 'file' ? FILES[kind][0] : view === 'sdk' ? 'sdkx' : { rest: 'restx', graphql: 'graphqlx', grpc: 'grpc', soap: 'soap' }[kind]
  return (
    <Col g={11} style={{ width: 'min(100%, 600px)' }}>
      <Row g={10} j="space-between">
        <Pick v={kind} set={setKind} of={NAMES} style={{ flexWrap: 'nowrap' }} />
        <Btn v="main" onClick={send} style={{ width: 76 }} aria-label="Ask">{wait ? <LoaderCircle size={17} className="spin" /> : 'Ask'}</Btn>
      </Row>
      <Row g={8} wrap>
        <div style={{ width: 196 }}><Pick v={doing} set={setAct} of={(kind === 'rest' ? { one: 'Read', list: 'List', write: 'Change' } : { one: 'Read', write: 'Change' }) as Record<Act, string>} /></div>
        <Pick v={ver} set={setVer} of={{ 1: 'v1', 2: 'v2' }} style={{ visibility: kind === 'rest' ? 'visible' : 'hidden' }} />
        <Pick v={view} set={setView} of={{ ask: 'Request', sdk: 'SDK', file: 'Contract' }} style={{ marginLeft: 'auto', flexWrap: 'nowrap' }} />
      </Row>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 10 }}>
        <Src data-w={word || undefined} data-at="tl" t={view === 'file' ? FILES[kind][1] : view === 'sdk' ? `import { soups } from 'soup-sdk'\n\n${SDK[doing]}\n\n// It builds the ${NAMES[kind]} request for you.` : t.ask} style={{ ...pane, height: 'max(170px, calc(12cqw + 144px))' }} />
        <Src t={ready ? t.got : wait ? '' : '// Press Ask to see the answer.'} style={{ ...pane, height: 'max(218px, calc(12cqw + 144px))' }} />
      </div>
      <Row g="10px 14px">
        <Col data-w={broken ? 'breaking' : undefined} data-at="t" f="1 1 150px" g={2} p="9px 12px" style={{ height: 100, borderRadius: 12, background: broken ? 'color-mix(in oklab, var(--bad) 12%, var(--s1))' : 'var(--s2)', transition: 'background 200ms' }}>
          <Row g={7}><Soup size={16} color="var(--ct)" /><Tx s={13} m>The app shows</Tx></Row>
          <Tx b s={15.5} style={{ color: broken ? 'var(--bad)' : undefined }}>{ready ? t.app : ' '}</Tx>
          <Tx s={13} style={{ color: 'var(--ink2)' }}>{broken ? 'It looks for price. That is now pence.' : 'It needs name and price.'}</Tx>
        </Col>
        <Col f="1.2 1 172px" g={0}>
          {(Object.keys(NAMES) as Kind[]).map((k) => {
            const size = talk(k, 'one', 1).size
            return (
              <Row key={k} g={8} style={{ height: 20, fontSize: 13, fontWeight: k === kind ? 650 : 400, color: k === kind ? 'var(--ink)' : 'var(--ink2)' }}>
                <span style={{ width: 58 }}>{NAMES[k]}</span>
                <span style={{ flex: 1, height: 9, borderRadius: 4, background: 'var(--s2)', overflow: 'hidden' }}><i style={{ display: 'block', height: 9, background: 'var(--c)', transformOrigin: '0 0', transform: `scaleX(${asked.includes(k) ? size / 205 : 0})`, transition: 'transform 350ms var(--out)' }} /></span>
                <span style={{ width: 66, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{asked.includes(k) ? `${size} bytes` : ''}</span>
              </Row>
            )
          })}
        </Col>
      </Row>
    </Col>
  )
}
