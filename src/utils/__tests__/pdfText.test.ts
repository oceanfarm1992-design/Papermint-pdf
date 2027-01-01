import { describe, expect, it } from 'vitest'
import { markHeadings, toBlocks, type TextLine } from '../pdfText'

let y = 800
function line(text: string, o: Partial<TextLine> & { bold?: boolean } = {}): TextLine {
  const { bold, ...rest } = o
  y -= 14
  return {
    text,
    size: 12,
    x: 72,
    right: 72 + text.length * 5.5,
    y,
    cells: [text],
    spans: [{ text, bold }],
    ...rest,
  }
}
const body = () => [
  line('The quick brown fox jumps over the lazy dog and then it', { right: 520 }),
  line('runs all the way back home, where everybody is waiting', { right: 520 }),
  line('for the news.'),
]

describe('markHeadings', () => {
  it('finds bold and numbered headings at the normal text size', () => {
    const lines = [
      line('1. Introduction', { bold: true }),
      ...body(),
      line('1.1 Background'),
      ...body(),
      line('Bibliography', { bold: true }),
      ...body(),
    ]
    markHeadings([lines], 12)
    const found = lines.filter((l) => l.level).map((l) => [l.level, l.text])
    expect(found).toEqual([
      [1, '1. Introduction'],
      [2, '1.1 Background'],
      [1, 'Bibliography'],
    ])
  })

  it('leaves numbered clauses, contents entries and bold sentences alone', () => {
    const lines = [
      line('2.1 The tenant pays the rent on the first day of every', { right: 520 }),
      line('month without exception.'),
      line('2.2 Results ........................ 4'),
      line('Please read this first.', { bold: true }),
      ...body(),
    ]
    markHeadings([lines], 12)
    expect(lines.filter((l) => l.level)).toEqual([])
  })

  it('joins a bold heading that wraps onto a second line', () => {
    const lines = [
      line('3. The legal framework, case law and critical', { bold: true }),
      line('assessment', { bold: true }),
      ...body(),
      ...body(),
    ]
    markHeadings([lines], 12)
    expect(lines[0]).toMatchObject({
      level: 1,
      text: '3. The legal framework, case law and critical assessment',
    })
    expect(lines[1]!.text).toMatch(/^The quick/)
  })
})

describe('toBlocks', () => {
  it('joins printed lines and starts a new paragraph after a short line', () => {
    const blocks = toBlocks([...body(), ...body()], 12)
    expect(blocks).toHaveLength(2)
    expect(blocks[0]).toMatchObject({ kind: 'paragraph' })
    expect((blocks[0] as { text: string }).text).toMatch(/^The quick.*waiting for the news\.$/)
  })

  it('keeps footnotes apart', () => {
    const note = (n: string) =>
      line(`${n} A note`, { right: 520, spans: [{ text: n, sup: true }, { text: ' A note' }] })
    expect(toBlocks([note('1'), note('2')], 12)).toHaveLength(2)
  })
})
