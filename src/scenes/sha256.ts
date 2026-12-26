// SHA-256, written out in full so the blockchain board does the real calculation in the page.
const K = new Uint32Array(64)
const H0 = new Uint32Array(8)
{
  // The constants are the first bits of the roots of the first 64 prime numbers.
  let n = 0
  for (let c = 2; n < 64; c++) {
    let prime = true
    for (let i = 2; i * i <= c; i++) if (c % i === 0) prime = false
    if (!prime) continue
    const frac = (x: number) => ((x - Math.floor(x)) * 4294967296) >>> 0
    if (n < 8) H0[n] = frac(Math.sqrt(c))
    K[n++] = frac(Math.cbrt(c))
  }
}
const rot = (x: number, n: number) => (x >>> n) | (x << (32 - n))
export function sha256(text: string): string {
  const b = new TextEncoder().encode(text)
  const len = ((b.length + 72) >> 6) << 6
  const m = new Uint8Array(len)
  m.set(b)
  m[b.length] = 0x80
  const view = new DataView(m.buffer)
  view.setUint32(len - 4, b.length * 8)
  const h = Uint32Array.from(H0)
  const w = new Uint32Array(64)
  for (let o = 0; o < len; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(o + i * 4)
    for (let i = 16; i < 64; i++) {
      const [p, q] = [w[i - 15], w[i - 2]]
      w[i] = w[i - 16] + (rot(p, 7) ^ rot(p, 18) ^ (p >>> 3)) + w[i - 7] + (rot(q, 17) ^ rot(q, 19) ^ (q >>> 10))
    }
    let [a, bb, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0
      ;[hh, g, f, e, d, c, bb, a] = [g, f, e, (d + t1) | 0, c, bb, a, (t1 + t2) | 0]
    }
    ;[a, bb, c, d, e, f, g, hh].forEach((v, i) => (h[i] += v))
  }
  return [...h].map((x) => x.toString(16).padStart(8, '0')).join('')
}
