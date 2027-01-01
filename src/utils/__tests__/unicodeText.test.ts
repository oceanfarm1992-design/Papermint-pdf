import { describe, expect, it } from 'vitest'
import { PDFDocument, StandardFonts } from '@cantoo/pdf-lib'
import { orderRtl } from '../unicodeText'
import { canEncode, winAnsiSafe } from '../winAnsi'

describe('winAnsi', () => {
  it('knows which letters a standard font has', async () => {
    const font = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica)
    expect(canEncode(font, 'é')).toBe(true)
    expect(canEncode(font, '€')).toBe(true)
    expect(canEncode(font, 'ශ')).toBe(false)
    expect(winAnsiSafe(font, '“café”…')).toBe('"café"...')
  })
})

describe('orderRtl', () => {
  const order = (s: string) => orderRtl(s.split(' '), (w) => w).join(' ')
  it('leaves left-to-right lines as they are', () => {
    expect(order('one two 3')).toBe('one two 3')
  })
  it('mirrors a right-to-left line but not the English words in it', () => {
    expect(order('مرحبا بك in the city غدا')).toBe('غدا in the city بك مرحبا')
  })
  it('mirrors only the right-to-left part of an English line', () => {
    expect(order('He said مرحبا بك today')).toBe('He said بك مرحبا today')
  })
})
