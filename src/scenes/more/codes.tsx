import { useState } from 'react'
import { ChefHat, DoorOpen, Laptop } from 'lucide-react'
import { Bx, Col, Flow, Node, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

/** far: 1 answered at the front, 2 answered by the kitchen, 3 the kitchen never answers. */
type Code = { w: string; name: string; ask: string; send: string; back: string; far: 1 | 2 | 3; story: string }
const c = (w: string, name: string, ask: string, send: string, back: string, far: 1 | 2 | 3, story: string): Code => ({ w, name, ask, send, back, far, story })
const CODES: Record<number, Code> = {
  200: c('okc', 'OK', 'GET /menu', 'May I see the menu?', '["Tomato", "Leek", "Miso"]', 2, 'The kitchen found the menu and sent it back.'),
  201: c('created', 'Created', 'POST /orders', '{ "soup": "Tomato" }', '{ "order": 318 }', 2, 'There is now an order that did not exist before: number 318.'),
  204: c('nocontent', 'No Content', 'DELETE /orders/318', 'Cancel my order.', '(nothing to send)', 2, 'The order is gone. There is nothing left to show, so the answer is empty.'),
  301: c('moved', 'Moved Permanently', 'GET /soups', 'May I see /soups?', 'Location: /menu', 1, 'That page has a new address. The browser goes to /menu by itself.'),
  304: c('notmodified', 'Not Modified', 'GET /tomato.jpg', 'I have a copy from Monday.', '(use your copy)', 2, 'The photo has not changed since Monday, so it is not sent again.'),
  400: c('badreq', 'Bad Request', 'POST /orders', '{ "soup": "Tom', '"This stops halfway"', 2, 'The order was cut off in the middle. Nobody can read it.'),
  401: c('unauth', 'Unauthorized', 'GET /my-orders', '(no name given)', '"Sign in first"', 2, 'The server has no idea who is asking, so it cannot show anyone their orders.'),
  403: c('forbidden', 'Forbidden', 'GET /takings', 'I am Mina, a customer.', '"Staff only"', 2, 'It knows Mina. Customers still may not see what the shop earns.'),
  404: c('notfoundc', 'Not Found', 'GET /mneu', 'May I see /mneu?', '"No such page"', 2, 'A typing mistake. There is a /menu, but there is no /mneu.'),
  409: c('conflictc', 'Conflict', 'POST /tables/4', '{ "time": "19:00" }', '"Already booked"', 2, 'A fine request, but someone else took table 4 a moment ago.'),
  422: c('unprocess', 'Unprocessable Content', 'POST /orders', '{ "soup": "Miso", "count": -2 }', '"count must be 1 or more"', 2, 'Every word can be read. Minus two soups still makes no sense.'),
  429: c('toomany', 'Too Many Requests', 'GET /menu', 'Menu? (61st time this minute)', 'Retry-After: 30', 1, 'The limit is 60 a minute. Wait 30 seconds and ask again.'),
  500: c('servererr', 'Internal Server Error', 'POST /orders', '{ "soup": "Leek" }', '"Something went wrong"', 2, 'The order was fine. The kitchen tripped over a mistake in its own code.'),
  502: c('badgate', 'Bad Gateway', 'GET /menu', 'May I see the menu?', '"Bad answer from behind me"', 2, 'The front asked the kitchen and got nonsense back. The front is reporting it.'),
  503: c('unavail', 'Service Unavailable', 'GET /menu', 'May I see the menu?', 'Retry-After: 3600', 1, 'The kitchen is closed for repairs. Come back in an hour.'),
  504: c('gatetime', 'Gateway Timeout', 'GET /yearly-report', 'The whole year, please.', '"No answer in 30 seconds"', 3, 'The front waited for the kitchen, heard nothing, and gave up.'),
}
const ROWS: [string, string][] = [['2', 'It worked'], ['3', 'Look elsewhere'], ['4', 'Asked wrong'], ['5', 'Server broke']]
const TRIPS = { 1: ['you>front', 'front>you'], 2: ['you>front', 'front>kitchen', 'kitchen>front', 'front>you'], 3: ['you>front', 'front>kitchen', 'front>you'] }
const mono = { fontFamily: 'var(--mono)', overflowWrap: 'anywhere' } as const
const slim = { minWidth: 0, minHeight: 74, flex: '0 1 132px', padding: '8px 6px' }

export default function Codes({ sel }: SceneProps) {
  const [n, setN] = useState(200)
  const [run, setRun] = useState(0)
  const [at, setAt] = useState('')
  const q = CODES[n]
  const good = n < 400
  const quiet = (k: number) => () => k !== n && (setN(k), setAt(''))
  useWhen(sel, Object.fromEntries(Object.entries(CODES).map(([k, v]) => [v.w, quiet(+k)])))
  const from = q.far === 1 || n === 502 || n === 504 ? 'front' : 'kitchen'
  return (
    <Col g={14} style={{ width: 'min(100%, 600px)' }}>
      <Flow links={[['you', 'front'], ['front', 'kitchen']]} trip={TRIPS[q.far]} run={run} speed={300} onStep={(i) => setAt(TRIPS[q.far][i]?.split('>')[1] ?? '')} style={{ flexWrap: 'nowrap', justifyContent: 'space-between', gap: 22 }}>
        <Node n="you" i={Laptop} t="You" sub="the browser" on={at === 'you'} style={slim} />
        <Node n="front" i={DoorOpen} t="Front server" sub="passes it on" on={at ? at === 'front' : from === 'front'} style={slim} />
        <Node n="kitchen" i={ChefHat} t="Kitchen" sub="runs the app" on={at ? at === 'kitchen' : from === 'kitchen'} style={slim} />
      </Flow>
      <Bx p="12px 16px" g={8}>
        <Row g={18} a="flex-start">
          <Col f={1} g={3} style={{ minHeight: 'max(80px, calc(170px - 20cqw))' }}>
            <Tx s={13} m>You asked</Tx>
            <Tx b s={14} style={mono}>{q.ask}</Tx>
            <Tx s={13} style={{ ...mono, color: 'var(--ink2)' }}>{q.send}</Tx>
          </Col>
          <Col f={1} g={3} style={{ minHeight: 'max(80px, calc(170px - 20cqw))', opacity: at ? 0.25 : 1, transition: 'opacity 180ms' }}>
            <Tx s={13} m>It answered</Tx>
            <Tx b s={14} style={{ color: good ? 'var(--ok)' : 'var(--bad)' }}>{n} {q.name}</Tx>
            <Tx s={13} style={{ ...mono, color: 'var(--ink2)' }}>{q.back}</Tx>
          </Col>
        </Row>
        <Tx s={14.5} role="status" style={{ minHeight: 'max(30px, calc(104px - 14cqw))', paddingTop: 8, borderTop: '1px solid var(--line)' }}>{at ? 'On its way' : q.story}</Tx>
      </Bx>
      <div className="codegrid">
        {ROWS.map(([d, label], r) => [
          <Tx key={d} s={13.5} style={{ paddingRight: 8, color: 'var(--ink2)' }}>{label}</Tx>,
          ...Object.entries(CODES).filter(([k]) => k[0] === d).map(([k, v]) => (
            <button key={k} type="button" data-w={v.w} data-at={r % 2 ? 'b' : 't'} aria-pressed={+k === n} onClick={() => (setN(+k), setRun(run + 1))} style={{ height: 36, borderRadius: 8, fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 600, background: +k === n ? 'var(--c)' : 'var(--s2)', color: +k === n ? 'var(--ci)' : 'var(--ink)' }}>
              {k}
            </button>
          )),
        ])}
      </div>
    </Col>
  )
}
