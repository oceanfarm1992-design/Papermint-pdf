import type { PDFFont } from '@cantoo/pdf-lib'

/**
 * Swap typographic quotes, dashes and odd spaces for plain equivalents. Every
 * unusual space is written as a \u escape so the source can't be corrupted into
 * an accidental regex range that swallows ordinary letters.
 */
export function winAnsiNormalize(text: string): string {
  return (
    text
      .replace(/[‘’‚]/g, "'")
      .replace(/[“”„]/g, '"')
      .replace(/[–—]/g, '-')
      .replace(/…/g, '...')
      // Collapse assorted Unicode spaces (nbsp, en/em spaces, zero-width, BOM, tab).
      .replace(/[\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]/g, ' ')
      .replace(/[\u200b-\u200f\ufeff]/g, '')
      .replace(/[\r\n]/g, ' ')
  )
}

const charSets = new WeakMap<PDFFont, Set<number>>()

/** Can this font draw the character? (`encodeText` never fails: it writes "?" instead.) */
export function canEncode(font: PDFFont, ch: string): boolean {
  let set = charSets.get(font)
  if (!set) {
    set = new Set(font.getCharacterSet())
    charSets.set(font, set)
  }
  return set.has(ch.codePointAt(0) ?? 0)
}

/**
 * Standard PDF fonts only support WinAnsi. Replace anything the font cannot
 * encode with "?". Only for places that cannot draw other scripts — see
 * unicodeText.ts for text in any language.
 */
export function winAnsiSafe(font: PDFFont, text: string): string {
  let out = ''
  for (const ch of winAnsiNormalize(text)) out += canEncode(font, ch) ? ch : '?'
  return out
}
