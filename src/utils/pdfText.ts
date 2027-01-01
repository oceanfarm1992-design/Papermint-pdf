import type { PDFPageProxy } from 'pdfjs-dist'
import { openWithPdfJs, throwIfAborted } from './pdf'

/** Part of a line with one look. */
export interface TextSpan {
  text: string
  bold?: boolean
  italic?: boolean
  /** raised small text, such as a footnote number */
  sup?: boolean
}

export interface TextLine {
  /** raised digits are written as ¹²³ so they can't be read as part of the sentence */
  text: string
  /** dominant font size (PDF points) — used for heading detection */
  size: number
  /** left x of the line */
  x: number
  /** right edge of the line */
  right: number
  /** baseline, measured from the bottom of the page */
  y: number
  /** cells split on wide horizontal gaps (for table detection) */
  cells: string[]
  /** the same text with its styling */
  spans: TextSpan[]
  /** heading level found from the whole document; see `markHeadings` */
  level?: 0 | 1 | 2
}

interface RawItem {
  str: string
  x: number
  y: number
  w: number
  h: number
  bold: boolean
  italic: boolean
  sup?: boolean
}

/** Real font names ("TimesNewRomanPS-BoldMT") by the ids used in text items. */
export async function getFontNames(
  page: PDFPageProxy,
  ids: Iterable<string>,
): Promise<Map<string, string>> {
  const names = new Map<string, string>()
  const wanted = [...new Set(ids)].filter(Boolean)
  if (wanted.length === 0) return names
  // Fonts are only resolved while a page is prepared for drawing
  await page.getOperatorList().catch(() => undefined)
  for (const id of wanted) {
    try {
      const font = page.commonObjs.get(id) as { name?: string; bold?: boolean; italic?: boolean } | null
      names.set(id, `${font?.name ?? ''}${font?.bold ? ' bold' : ''}${font?.italic ? ' italic' : ''}`)
    } catch {
      // font not resolved: treated as regular
    }
  }
  return names
}

export const isBoldName = (name: string) => /bold|black|heavy|-bd\b/i.test(name)
export const isItalicName = (name: string) => /italic|oblique|-it\b/i.test(name)

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const raise = (s: string) => (/^\d+$/.test(s) ? s.replace(/\d/g, (d) => SUPERSCRIPTS[Number(d)]!) : s)

/**
 * Raised small text has its own baseline, so it first lands on a line of its
 * own. Move it into the line it is attached to.
 */
function attachRaised(lines: RawItem[][]): RawItem[][] {
  for (const small of lines) {
    for (const item of [...small]) {
      const host = lines.find((line) => {
        if (line === small || line.length === 0) return false
        const tall = line.filter((t) => t.h * 0.8 >= item.h)
        if (tall.length === 0) return false
        const h = Math.max(...tall.map((t) => t.h))
        const dy = item.y - tall[0]!.y
        if (dy < h * 0.12 || dy > h * 0.65) return false
        // It must touch a word, on either side
        return tall.some(
          (t) => Math.abs(item.x - (t.x + t.w)) < h * 0.6 || Math.abs(t.x - (item.x + item.w)) < h * 0.6,
        )
      })
      if (host) {
        host.push({ ...item, sup: true })
        small.splice(small.indexOf(item), 1)
      }
    }
  }
  const kept = lines.filter((l) => l.length > 0)
  // Raised items that were close enough to share the line from the start
  for (const line of kept) {
    const h = Math.max(...line.map((t) => t.h))
    const base = line.find((t) => t.h === h)!.y
    for (const t of line) if (t.h <= h * 0.8 && t.y - base > h * 0.12) t.sup = true
  }
  return kept
}

/** Group pdf.js text items into visual lines, sorted top-to-bottom. */
export async function getPageLines(page: PDFPageProxy): Promise<TextLine[]> {
  const tc = await page.getTextContent()
  const fonts = await getFontNames(
    page,
    tc.items.map((it) => ('str' in it ? it.fontName : '')),
  )
  const items: RawItem[] = []
  for (const it of tc.items) {
    if (!('str' in it) || !it.str.trim()) continue
    const t = it.transform as number[]
    const font = fonts.get(it.fontName) ?? ''
    items.push({
      str: it.str,
      x: t[4] ?? 0,
      y: t[5] ?? 0,
      w: it.width,
      h: Math.abs(it.height || t[3] || 10),
      bold: isBoldName(font),
      italic: isItalicName(font),
    })
  }
  if (items.length === 0) return []

  // Cluster by baseline y (tolerance scales with font size)
  items.sort((a, b) => b.y - a.y || a.x - b.x)
  const lines: RawItem[][] = []
  for (const item of items) {
    const last = lines[lines.length - 1]
    const first = last?.[0]
    if (first && Math.abs(first.y - item.y) < Math.max(2, first.h * 0.45)) {
      last.push(item)
    } else {
      lines.push([item])
    }
  }

  return attachRaised(lines).map((group) => {
    group.sort((a, b) => a.x - b.x)
    let text = ''
    const cells: string[] = []
    const spans: TextSpan[] = []
    let cell = ''
    let prev: RawItem | null = null
    for (const it of group) {
      let gapText = ''
      if (prev) {
        const gap = it.x - (prev.x + prev.w)
        const charW = Math.max(3, prev.h * 0.45)
        if (gap > charW * 4) {
          gapText = '  '
          cells.push(cell.trim())
          cell = ''
        } else if (gap > charW * 0.35) {
          gapText = ' '
          cell += ' '
        }
      }
      const str = it.sup ? raise(it.str.trim()) : it.str
      text += gapText + str
      cell += str
      const last = spans[spans.length - 1]
      const sup = Boolean(it.sup)
      if (last && last.bold === it.bold && last.italic === it.italic && last.sup === sup) {
        last.text += gapText + (sup ? it.str.trim() : it.str)
      } else {
        if (last) last.text += gapText
        spans.push({ text: sup ? it.str.trim() : it.str, bold: it.bold, italic: it.italic, sup })
      }
      prev = it
    }
    cells.push(cell.trim())
    const size = Math.max(...group.map((g) => g.h))
    return {
      text: text.trim(),
      size,
      x: group[0]?.x ?? 0,
      right: Math.max(...group.map((g) => g.x + g.w)),
      y: group.find((g) => g.h === size)?.y ?? 0,
      cells: cells.filter(Boolean),
      spans,
    }
  })
}

export interface ExtractedDoc {
  /** lines per page */
  pages: TextLine[][]
  /** median body font size across the document */
  medianSize: number
}

export async function extractLines(
  file: File,
  onProgress?: (frac: number) => void,
  signal?: AbortSignal,
): Promise<ExtractedDoc> {
  const doc = await openWithPdfJs(file)
  try {
    const pages: TextLine[][] = []
    const sizes: number[] = []
    for (let i = 1; i <= doc.numPages; i++) {
      if (signal) throwIfAborted(signal)
      const page = await doc.getPage(i)
      const lines = await getPageLines(page)
      pages.push(lines)
      for (const l of lines) sizes.push(l.size)
      page.cleanup()
      onProgress?.(i / doc.numPages)
    }
    sizes.sort((a, b) => a - b)
    const medianSize = sizes.length > 0 ? (sizes[Math.floor(sizes.length / 2)] ?? 11) : 11
    markHeadings(pages, medianSize)
    return { pages, medianSize }
  } finally {
    await doc.loadingTask.destroy()
  }
}

export function pagesToPlainText(pages: TextLine[][]): string {
  return pages.map((lines) => lines.map((l) => l.text).join('\n')).join('\n\n')
}

/** Heading level of a line: 1, 2, or 0 for body text. */
export function headingLevel(line: TextLine, medianSize: number): 0 | 1 | 2 {
  return line.level ?? levelFromSize(line, medianSize)
}

function levelFromSize(line: TextLine, medianSize: number): 0 | 1 | 2 {
  if (line.text.length > 120) return 0
  if (line.size >= medianSize * 1.6) return 1
  if (line.size >= medianSize * 1.25) return 2
  return 0
}

/** "3. Title" → 1, "3.2 Title" and deeper → 2, no section number → 0 */
function numberedLevel(text: string): 0 | 1 | 2 {
  const m = /^(\d{1,2}(?:\.\d{1,2})*)([.)]?)\s*[-–—]?\s*(?=\p{Lu})/u.exec(text)
  if (!m) return 0
  if (m[1]!.includes('.')) return 2
  return m[2] ? 1 : 0
}

const isAllBold = (l: TextLine) => l.spans.every((s) => s.bold || s.sup || !/[\p{L}\p{N}]/u.test(s.text))

/**
 * Many documents, most of those written in Word, set headings in bold or only
 * number them, at the same size as the text. Decide the level of every line
 * with the whole document in view and store it on the line.
 */
export function markHeadings(pages: TextLine[][], medianSize: number): void {
  const all = pages.flat()
  const boldIsSpecial = all.filter(isAllBold).length < all.length * 0.3
  const plausible = (l: TextLine) =>
    l.text.length <= 120 &&
    l.size >= medianSize * 0.9 &&
    l.cells.length < 2 &&
    /\p{L}{3}/u.test(l.text) &&
    !/\.{4,}|[.,;:]$/.test(l.text) && // contents entries and sentence ends
    !/^[“"'(]/.test(l.text)

  for (const lines of pages) {
    const right = Math.max(0, ...lines.map((l) => l.right))
    const left = Math.min(...lines.map((l) => l.x))
    lines.forEach((line, i) => {
      line.level = levelFromSize(line, medianSize)
      if (line.level > 0 || !plausible(line)) return
      const numbered = numberedLevel(line.text)
      const next = lines[i + 1]
      if (boldIsSpecial && isAllBold(line)) {
        line.level = numbered || 2
      } else if (numbered === 2) {
        // Not bold: only a short line of its own, not the start of a clause
        const short = line.right < right - (right - left) * 0.12
        const continues = next !== undefined && /^\p{Ll}/u.test(next.text)
        if (short && !continues) line.level = 2
      }
    })

    // A bold heading that wraps: its second line belongs to the same heading
    for (let i = lines.length - 1; i > 0; i--) {
      const line = lines[i]!
      const prev = lines[i - 1]!
      const wraps =
        isAllBold(line) &&
        isAllBold(prev) &&
        prev.level &&
        /^\p{Ll}/u.test(line.text) &&
        line.size === prev.size &&
        prev.y - line.y < line.size * 2 &&
        prev.y > line.y
      if (!wraps) continue
      prev.text += ` ${line.text}`
      prev.cells = [prev.text]
      prev.spans = [...prev.spans, { text: ' ' }, ...line.spans]
      prev.y = line.y
      lines.splice(i, 1)
    }

    // A cover page is mostly bold: those lines are a title block, not sections
    const bold = lines.filter((l) => isAllBold(l) && !numberedLevel(l.text))
    if (bold.length > 3 && bold.length > lines.length * 0.5)
      for (const l of bold) l.level = levelFromSize(l, medianSize)
  }

  // Unnumbered bold headings rank with "1.", "2." when only those are bold
  const levels = all.filter((l) => l.level && isAllBold(l)).map((l) => numberedLevel(l.text))
  if (levels.includes(1) && !levels.includes(2)) {
    for (const l of all) {
      if (l.level === 2 && isAllBold(l) && !numberedLevel(l.text) && levelFromSize(l, medianSize) === 0)
        l.level = 1
    }
  }
}

/** A stretch of a page: a heading, lines split in columns, or a full paragraph. */
export type TextBlock =
  | { kind: 'heading'; level: 1 | 2; text: string }
  | { kind: 'columns'; lines: TextLine[] }
  | { kind: 'paragraph'; text: string; spans: TextSpan[] }

const LIST_START = /^(?:[•◦▪●‣–*-]\s|\d{1,2}(?:\.\d{1,2})+\s|\(?(?:\d{1,2}|[a-z]|[ivx]{1,4})[.)]\s)/i
/** Dotted lines of a table of contents */
const LEADERS = /\.{5,}/

/**
 * Join the printed lines of a page into paragraphs. A paragraph ends where the
 * next line's first word would still have fitted, at a bigger gap, or where
 * the type size, a list item or a footnote begins.
 */
export function toBlocks(lines: TextLine[], medianSize: number): TextBlock[] {
  const blocks: TextBlock[] = []
  const edge = Math.max(0, ...lines.map((l) => l.right))
  let prev: TextLine | null = null
  let gap = 0 // line spacing inside the current paragraph
  for (const line of lines) {
    const last = blocks[blocks.length - 1]
    const level = headingLevel(line, medianSize)
    if (level > 0) {
      blocks.push({ kind: 'heading', level: level as 1 | 2, text: line.text })
      prev = null
      continue
    }
    if (line.cells.length >= 2) {
      if (last?.kind === 'columns') last.lines.push(line)
      else blocks.push({ kind: 'columns', lines: [line] })
      prev = null
      continue
    }
    const drop = prev ? prev.y - line.y : 0
    const first = line.text.split(' ')[0] ?? ''
    const charW = prev ? (prev.right - prev.x) / Math.max(1, prev.text.length) : 0
    const joins =
      prev !== null &&
      last?.kind === 'paragraph' &&
      Math.abs(prev.size - line.size) < line.size * 0.12 &&
      drop > 0 &&
      drop < (gap > 0 ? gap * 1.3 : line.size * 2.3) &&
      line.x < prev.x + line.size * 0.8 &&
      prev.right + (first.length + 1) * charW > edge - charW * 2 &&
      !LIST_START.test(line.text) &&
      !LEADERS.test(prev.text) &&
      !line.spans[0]?.sup
    if (joins && last?.kind === 'paragraph') {
      const glue = /\p{L}-$/u.test(last.text) ? '' : ' '
      last.text += glue + line.text
      last.spans = [...last.spans, { ...last.spans[last.spans.length - 1]!, text: glue }, ...line.spans]
      gap = drop
    } else {
      blocks.push({ kind: 'paragraph', text: line.text, spans: line.spans })
      gap = 0
    }
    prev = line
  }
  for (const b of blocks) if (b.kind === 'paragraph') b.spans = mergeSpans(b.spans)
  return blocks
}

function mergeSpans(spans: TextSpan[]): TextSpan[] {
  const out: TextSpan[] = []
  for (const s of spans) {
    if (!s.text) continue
    const last = out[out.length - 1]
    const same = last && !last.bold === !s.bold && !last.italic === !s.italic && !last.sup === !s.sup
    // A space looks the same in any style, so it never starts a new span
    if (last && (same || (!s.text.trim() && !last.sup))) last.text += s.text
    else out.push({ ...s, ...(s.text.trim() ? {} : { bold: false, italic: false, sup: false }) })
  }
  return out
}

/** HTML / XHTML for styled text */
export function spansToHtml(spans: TextSpan[]): string {
  return spans
    .map((s) => {
      let out = escapeHtml(s.text)
      if (s.sup) out = `<sup>${out}</sup>`
      if (s.italic) out = `<em>${out}</em>`
      if (s.bold) out = `<strong>${out}</strong>`
      return out
    })
    .join('')
}

export function escapeXml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export function escapeHtml(s: string): string {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
