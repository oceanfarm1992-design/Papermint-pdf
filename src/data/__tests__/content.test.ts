import { describe, expect, it } from 'vitest'
import { toolContent } from '../content'
import { TOOLS } from '../tools'

describe('tool page copy', () => {
  it.each(TOOLS.map((t) => t.slug))('%s: has use cases and practical notes of its own', (slug) => {
    const content = toolContent(slug)
    expect(content?.useCases?.length).toBeGreaterThanOrEqual(2)
    expect(content?.details?.length).toBeGreaterThanOrEqual(2)
  })
})
