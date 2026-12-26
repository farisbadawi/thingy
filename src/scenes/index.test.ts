import { expect, it } from 'vitest'
import { boardOf } from '../data/fields'
import { fetchScene, sceneOf } from './index'

it('keeps handing out the same component, or React would restart the scene on the next press', async () => {
  const b = boardOf.page!
  const first = sceneOf(b)
  await fetchScene(b)
  expect(sceneOf(b)).toBe(first)
})
