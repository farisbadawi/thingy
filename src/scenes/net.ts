// A real neural network, small enough to train while you watch: 2 inputs, two layers of 8, 1 answer.
export type Dot = { x: number; y: number; c: 0 | 1 }
const SIZE = [2, 8, 8, 1]
/** Repeatable random numbers, so everyone sees the same lesson. */
export function dice(seed: number) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const WAVE = (x: number, shift = 0) => 0.42 * Math.sin(2.4 * (x + shift))
/** Points above the wave are one kind, points below are the other. `mess` is the share of wrong labels. */
export function dots(n: number, seed: number, mess = 0, shift = 0): Dot[] {
  const r = dice(seed)
  return Array.from({ length: n }, () => {
    const [x, y] = [r() * 2 - 1, r() * 2 - 1]
    const c = y > WAVE(x, shift) ? 1 : 0
    return { x, y, c: (r() < mess ? 1 - c : c) as 0 | 1 }
  })
}
export type Net = { w: Float64Array[]; m: Float64Array[]; v: Float64Array[]; t: number }
export function net(seed = 4): Net {
  const r = dice(seed)
  const w = SIZE.slice(1).map((n, i) => Float64Array.from({ length: n * (SIZE[i] + 1) }, () => (r() * 2 - 1) * Math.sqrt(3 / SIZE[i])))
  return { w, m: w.map((x) => new Float64Array(x.length)), v: w.map((x) => new Float64Array(x.length)), t: 0 }
}
function layers(n: Net, x: number, y: number) {
  const a: number[][] = [[x * 1.6, y * 1.6]]
  n.w.forEach((w, l) => {
    const prev = a[l]
    const out: number[] = []
    for (let j = 0; j < SIZE[l + 1]; j++) {
      const o = j * (prev.length + 1)
      let s = w[o + prev.length]
      for (let i = 0; i < prev.length; i++) s += w[o + i] * prev[i]
      out.push(l === 2 ? 1 / (1 + Math.exp(-s)) : Math.tanh(s))
    }
    a.push(out)
  })
  return a
}
export const guess = (n: Net, x: number, y: number) => layers(n, x, y)[3][0]
export const loss = (n: Net, d: Dot[]) => d.reduce((s, p) => s - Math.log(Math.max(1e-7, p.c ? guess(n, p.x, p.y) : 1 - guess(n, p.x, p.y))), 0) / d.length
export const right = (n: Net, d: Dot[]) => d.filter((p) => guess(n, p.x, p.y) > 0.5 === !!p.c).length / d.length
/** One epoch: look at every example once, then move every weight a little (Adam). */
export function epoch(n: Net, d: Dot[], rate: number) {
  const g = n.w.map((w) => new Float64Array(w.length))
  for (const p of d) {
    const a = layers(n, p.x, p.y)
    let e = [a[3][0] - p.c]
    for (let l = 2; l >= 0; l--) {
      const prev = a[l]
      const back = new Array(prev.length).fill(0)
      e.forEach((ej, j) => {
        const o = j * (prev.length + 1)
        for (let i = 0; i < prev.length; i++) ((g[l][o + i] += ej * prev[i]), (back[i] += ej * n.w[l][o + i]))
        g[l][o + prev.length] += ej
      })
      e = back.map((b, i) => b * (1 - prev[i] ** 2))
    }
  }
  n.t++
  n.w.forEach((w, l) => {
    for (let i = 0; i < w.length; i++) {
      const gi = g[l][i] / d.length
      n.m[l][i] = 0.9 * n.m[l][i] + 0.1 * gi
      n.v[l][i] = 0.999 * n.v[l][i] + 0.001 * gi * gi
      w[i] -= (rate * (n.m[l][i] / (1 - 0.9 ** n.t))) / (Math.sqrt(n.v[l][i] / (1 - 0.999 ** n.t)) + 1e-8)
    }
  })
}
