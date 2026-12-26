// The scene on the home page: a small plant shop. Every part links to a word on some board.
import { useState } from 'react'
import { Bell, Check, Heart, Minus, Plus } from 'lucide-react'
import { Bx, Btn, Col, Ic, L, Pic, Row, Tx, useFlash } from './kit'

export const SHOP: Record<string, string> = {
  badge: 'cards/badge',
  toggle: 'forms/toggle',
  thumb: 'slider/thumb',
  stepper: 'forms/stepper',
  primary: 'buttons/primary',
  toast: 'overlays/toast',
  skeleton: 'states/skeleton',
  chip: 'cards/chip',
  radius: 'depth/radius',
  like: 'buttons/iconbtn',
}
export function Shop() {
  const [n, setN] = useState(1)
  const [v, setV] = useState(38)
  const [gift, setGift] = useState(true)
  const [like, setLike] = useState(false)
  const [size, setSize] = useState('Small')
  const [toast, show] = useFlash(2600)
  return (
    <Row g={18} wrap j="center" style={{ width: 'min(100%, 560px)' }}>
      <Bx p={14} g={12} f="1 1 270px" style={{ maxWidth: 330 }}>
        <div style={{ position: 'relative' }}>
          <Pic k={1} data-w="radius" data-at="tl" style={{ height: 150, borderRadius: 16 }} />
          <Btn v="icon" data-w="like" data-at="b" aria-label="Like" onClick={() => setLike(!like)} style={{ position: 'absolute', right: 10, top: 10, background: 'var(--s1)' }}>
            <Ic i={Heart} fill={like ? 'var(--c)' : 'none'} color={like ? 'var(--c)' : undefined} />
          </Btn>
        </div>
        <Row j="space-between">
          <Tx b s={19}>
            Hillside print
          </Tx>
          <Tx b s={19} style={{ fontVariantNumeric: 'tabular-nums' }}>
            ${(n * (size === 'Small' ? 24 : 39) + (gift ? 4 : 0)).toFixed(0)}
          </Tx>
        </Row>
        <Row g={6}>
          {['Small', 'Large'].map((s, i) => (
            <button key={s} type="button" className="chip" data-w={i ? undefined : 'chip'} data-at="l" aria-pressed={s === size} onClick={() => setSize(s)}>
              {s}
            </button>
          ))}
          <Row g={0} className="stepper" data-w="stepper" data-at="r" style={{ marginLeft: 'auto' }}>
            <button type="button" aria-label="One fewer" onClick={() => setN(Math.max(1, n - 1))}>
              <Minus size={14} />
            </button>
            <b>{n}</b>
            <button type="button" aria-label="One more" onClick={() => setN(Math.min(9, n + 1))}>
              <Plus size={14} />
            </button>
          </Row>
        </Row>
        <Btn v="main" data-w="primary" data-at="br" onClick={show}>
          Add to cart
        </Btn>
      </Bx>
      <Col g={14} f="1 1 190px" style={{ maxWidth: 220 }}>
        <Bx p={14} g={10}>
          <Row j="space-between">
            <Tx b>Frame</Tx>
            <Tx m s={13}>
              {v} cm
            </Tx>
          </Row>
          <div className="sl" style={{ '--f': v + '%' } as never}>
            <input type="range" min={10} max={90} value={v} aria-label="Frame size" onChange={(e) => setV(+e.target.value)} style={{ '--f': ((v - 10) / 80) * 100 + '%' } as never} />
            <i className="knob" data-w="thumb" style={{ left: `calc(${((v - 10) / 80) * 100}% + ${9 - ((v - 10) / 80) * 18}px)` }} />
          </div>
          <Row j="space-between">
            <Tx>Gift wrap</Tx>
            <button type="button" className="sw" role="switch" aria-checked={gift} aria-label="Gift wrap" data-w="toggle" data-at="r" onClick={() => setGift(!gift)}>
              <i />
            </button>
          </Row>
        </Bx>
        <Bx p={14} g={9} data-w="skeleton" data-at="br">
          <L w="70%" />
          <L />
          <L w="86%" />
        </Bx>
        <Row j="space-between" style={{ minHeight: 46 }}>
          <span className="bell" data-w="badge" data-at="br">
            <Bell size={20} aria-hidden />
            <i>{toast ? 4 : 3}</i>
          </span>
          <div className={'toast' + (toast ? ' in' : ' dim')} data-w="toast" data-at="r">
            <Check size={15} aria-hidden /> Added
          </div>
        </Row>
      </Col>
    </Row>
  )
}
