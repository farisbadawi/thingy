import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Circle, GitMerge, LoaderCircle, Package, RotateCcw, Upload, X } from 'lucide-react'
import { calm } from '../../lib'
import { Btn, Bx, Col, Pick, Row, Tx, useWhen, type SceneProps } from '../../ui/kit'

const mono: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 13, fontVariantLigatures: 'none' }
/** Each line of the workflow file, the row of the run it belongs to, and whether a phone should skip it. */
const FILE: [string, number, boolean?][] = [
  ['on: push', -1], ['jobs:', -1], ['  test:', -1], ['    runs-on: ubuntu-latest', 0], ['    strategy:', -1], ['      matrix: { node: [22, 24] }', -1], ['    steps:', -1], ['      - run: npm ci', 1], ['      - run: npm test', 2],
  ['  deploy:', -1, true], ["    if: github.ref_name == 'main'", -1, true], ['    needs: test', -1, true], ['    runs-on: ubuntu-latest', -1, true], ['    steps:', -1, true], ['      - run: npm run build', 3, true], ['      - run: npm run deploy', 4, true],
]
const ROWS = ['Get a computer', 'Get the packages', 'Run 48 tests', 'Build the app', 'Put it live']
const CMD = ['Starting an empty ubuntu computer', '$ npm ci', '$ npm test', '$ npm run build', '$ npm run deploy']
type Kind = 'good' | 'bug' | 'luck'

export default function Robot({ sel }: SceneProps) {
  const [next, setNext] = useState<Kind>('good')
  const [run, setRun] = useState({ n: 41, kind: 'good' as Kind, retry: false, merged: true })
  const [at, setAt] = useState(5)
  const [busy, setBusy] = useState(false)
  const timers = useRef<number[]>([])
  const stop = () => timers.current.forEach(clearTimeout)
  useEffect(() => stop, [])
  const cached = run.n > 42
  const go = (from: number, to: number, slow = false) => {
    stop()
    if (calm()) return void (setAt(to), setBusy(false))
    setAt(from)
    setBusy(true)
    let t = 0
    timers.current = Array.from({ length: to - from }, (_, k) => window.setTimeout(() => (setAt(from + k + 1), from + k + 1 === to && setBusy(false)), (t += slow && from + k === 1 ? 1900 : 750)))
  }
  const push = () => (setRun({ n: run.n + 1, kind: next, retry: false, merged: false }), go(0, 3, run.n === 41))
  const red = (lane: number) => run.kind === 'bug' || (run.kind === 'luck' && !run.retry && lane === 1)
  const failed = at === 3 && !busy && red(1)
  const passed = at >= 3 && !red(1)
  const jump = (kind: Kind, to: number) => (stop(), setBusy(false), setNext(kind), setRun({ ...run, kind, retry: false, merged: to > 3 }), setAt(to))
  useWhen(sel, { flaky: () => (run.kind === 'luck' && at >= 3) || jump('luck', 3), artifact: () => at >= 4 || jump('good', 5), buildcache: () => at >= 2 || jump('good', 5) })
  const mark = (i: number, lane = 0) => {
    if (i < at) return i === 2 && red(lane) ? <X size={17} strokeWidth={3} color="var(--bad)" aria-label="failed" /> : <Check size={17} strokeWidth={3} color="var(--ok)" aria-label="passed" />
    return i === at && busy ? <LoaderCircle size={17} className="spin" aria-label="running" /> : <Circle size={9} color="var(--ink3)" aria-label="waiting" />
  }
  const cell = (n: React.ReactNode, w?: string) => <span data-w={w} data-at="b" style={{ display: 'grid', placeItems: 'center', height: 24 }}>{n}</span>
  const line = (i: number, w: string | undefined, right: React.ReactNode, flaky?: string) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 48px 48px 54px', alignItems: 'center', height: 27, fontSize: 14, padding: '0 12px', background: busy && i === at ? 'color-mix(in oklab, var(--c) 20%, transparent)' : undefined }}>
      <span><span data-w={w} data-at="l" style={{ paddingLeft: 9 }}>{ROWS[i]}</span></span>
      {cell(mark(i))}
      {i < 3 ? cell(mark(i, 1), flaky) : <span />}
      <span style={{ justifySelf: 'end', fontSize: 13, color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{i < at && right}</span>
    </div>
  )
  const head = (t: string, w?: string, extra?: React.ReactNode) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 96px 54px', alignItems: 'center', height: 26, padding: '0 12px', background: 'var(--s2)', fontSize: 13 }}>
      <span><b data-w={w} data-at="r" style={{ ...mono, paddingRight: 4 }}>{t}</b></span>
      {extra}
    </div>
  )
  return (
    <Col g={12} style={{ width: 'min(100%, 610px)' }}>
      <Row wrap j="space-between" g="8px 12px">
        <Pick v={next} set={setNext} of={{ good: 'Good change', bug: 'Has a bug', luck: 'Bad luck' }} />
        <Btn v="main" onClick={push} disabled={busy}><Upload size={16} /> Push the change</Btn>
      </Row>
      <Row wrap g={12} a="stretch">
        <Bx data-w="workflow" data-at="tl" g={0} f="1 0 270px" style={{ overflow: 'hidden' }}>
          <Row p="6px 13px" className="hide-s" style={{ ...mono, background: 'var(--s2)', color: 'var(--ink2)' }}>.github/workflows/ship.yml</Row>
          <div style={{ ...mono, padding: '7px 0', lineHeight: '17px', whiteSpace: 'pre' }}>
            {FILE.map(([t, i, small], k) => (
              <div key={k} className={small ? 'hide-s' : ''} style={{ padding: '0 8px 0 10px', background: busy && i === at ? 'color-mix(in oklab, var(--c) 34%, transparent)' : undefined }}>
                {k ? t : <span data-w="trigger" data-at="r">{t}</span>}
              </div>
            ))}
          </div>
        </Bx>
        <Bx data-w="ci" data-at="tr" g={0} f="1 1 290px" style={{ overflow: 'hidden' }}>
          <Row j="space-between" p="0 12px" style={{ height: 34, fontWeight: 650 }}>
            Run {run.n}
            <span role="status" style={{ fontSize: 14, color: failed ? 'var(--bad)' : busy ? 'var(--ink2)' : 'var(--ok)' }}>{busy ? 'Running' : failed ? 'Failed' : at === 5 ? 'Passed, and live' : 'Passed'}</span>
          </Row>
          {head('test', 'job', <span data-w="matrix" data-at="t" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', textAlign: 'center', whiteSpace: 'nowrap', fontSize: 12, color: 'var(--ink2)' }}><span>Node 22</span><span>Node 24</span></span>)}
          {line(0, 'runner', '2 s')}
          {line(1, undefined, <span data-w="buildcache" data-at="r">{cached ? '4 s, kept' : '31 s'}</span>)}
          {line(2, 'stepx', '18 s', run.kind === 'luck' && at > 2 ? 'flaky' : undefined)}
          {head('deploy')}
          {line(3, undefined, <Row data-w="artifact" data-at="t" g={4} j="flex-end"><Package size={14} /> fern.zip</Row>)}
          {line(4, 'cdr', '9 s')}
          <div data-w="buildlog" data-at="br" className="tm" style={{ marginTop: 'auto', borderRadius: 0, padding: '7px 12px', fontSize: 13, lineHeight: '20px', height: 54, overflow: 'hidden' }}>
            {CMD[Math.min(busy ? at : at - 1, 4)]}{'\n'}
            {busy ? <span className="d">working</span> : failed ? <span className="rd">{run.kind === 'bug' ? 'FAIL cart total: wanted 5, got 2' : 'FAIL menu opens: waited too long'}</span> : <span className="g">{at === 5 ? 'fern.shop has the new version' : '48 tests passed'}</span>}
          </div>
        </Bx>
      </Row>
      <Bx p="9px 14px">
        <Row wrap j="space-between" g="8px 14px" style={{ minHeight: 40 }}>
          <Row g={14}>
            <Row data-w="statuscheck" data-at="t" g={7} style={{ fontWeight: 650 }}>{mark(2, 1)} test</Row>
            <Tx m s={13} data-w="required" data-at="t">must be green to merge</Tx>
          </Row>
          <Row g={8}>
            <Btn data-w="rerun" data-at="b" disabled={!failed} onClick={() => (setRun({ ...run, retry: true }), go(2, 3))}><RotateCcw size={15} /> Run again</Btn>
            <Btn v="main" disabled={busy || !passed || run.merged} onClick={() => (setRun({ ...run, merged: true }), go(3, 5))} style={{ width: 112 }}><GitMerge size={16} /> {run.merged ? 'Merged' : 'Merge'}</Btn>
          </Row>
        </Row>
      </Bx>
    </Col>
  )
}
