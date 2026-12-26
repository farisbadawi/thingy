import { lazy, type ComponentType } from 'react'
import type { SceneProps } from '../ui/kit'
import type { Board } from '../data/fields'

type Set = { default: Record<string, ComponentType<SceneProps>> }
const files = import.meta.glob<Set>('./*.tsx')
const made: Record<string, ComponentType<SceneProps>> = {}
export const fetchScenes = (field: string) => files[`./${field}.tsx`]?.()
/** The live scene of a board. Each field is its own small file, fetched when first needed. */
export const sceneOf = (b: Board) => (made[b.id] ??= lazy(() => fetchScenes(b.field.id)!.then((m) => ({ default: m.default[b.id] ?? (() => null) }))))
