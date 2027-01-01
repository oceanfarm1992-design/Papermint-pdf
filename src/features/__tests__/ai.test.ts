import { describe, expect, it } from 'vitest'
import { splitSentences } from '../ai'

describe('splitSentences', () => {
  it('does not end a sentence at an abbreviation', () => {
    expect(
      splitSentences(
        'Section 4 of the Property Act, No. 12 of 1999, protects these works. Dr. Perera wrote about it in detail.',
      ),
    ).toEqual([
      'Section 4 of the Property Act, No. 12 of 1999, protects these works.',
      'Dr. Perera wrote about it in detail.',
    ])
  })
})
