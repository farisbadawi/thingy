import { lazy, type ComponentType } from 'react'
import type { SceneProps } from '../ui/kit'
import type { Board } from '../data/fields'

type Scene = ComponentType<SceneProps>
/** First boards: one file per field, holding several scenes. Later boards: one file each, in ./more. */
const sets = import.meta.glob<{ default: Record<string, Scene> }>('./*.tsx')
const ones = import.meta.glob<{ default: Scene }>('./more/*.tsx')
const ready: Record<string, Scene> = {}
const slow: Record<string, Scene> = {}

/** Loads a board's scene. After that it shows at once, with no empty moment. */
export const fetchScene = (b: Board): Promise<Scene> => {
  if (ready[b.id]) return Promise.resolve(ready[b.id])
  const one = ones[`./more/${b.id}.tsx`]
  const load = one ? one().then((m) => m.default) : (sets[`./${b.field.id}.tsx`]?.().then((m) => m.default[b.id]) ?? Promise.resolve(undefined))
  return load.then((S) => (ready[b.id] = S ?? (() => null)))
}
export const sceneOf = (b: Board): Scene => ready[b.id] ?? (slow[b.id] ??= lazy(() => fetchScene(b).then((S) => ({ default: S }))))
