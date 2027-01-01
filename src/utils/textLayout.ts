import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from '@cantoo/pdf-lib'
import { drawAnyText, isRtl, needsUnicode, orderRtl, textWidth } from './unicodeText'
import { winAnsiNormalize } from './winAnsi'

export { winAnsiSafe } from './winAnsi'

/** One inline span of a paragraph with its own styling. */
export interface Run {
  text: string
  bold?: boolean
  italic?: boolean
  mono?: boolean
  /** overrides the paragraph size for this span only */
  size?: number
  /** text colour; defaults to the paragraph/body colour */
  color?: RGB
}

export interface Paragraph {
  /** plain text; ignored when `runs` is set */
  text?: string
  /** styled inline spans — takes precedence over `text` */
  runs?: Run[]
  /** font size in points */
  size?: number
  bold?: boolean
  italic?: boolean
  mono?: boolean
  align?: 'left' | 'center' | 'right'
  /** extra space before, in points */
  spaceBefore?: number
  /** starts a new page before this block */
  pageBreak?: boolean
}

/** A bordered table. Cells are plain text; the first row is bold when `header`. */
export interface TableBlock {
  rows: string[][]
  header?: boolean
  spaceBefore?: number
  pageBreak?: boolean
}

export type Block = Paragraph | TableBlock

function isTable(b: Block): b is TableBlock {
  return 'rows' in b
}

const A4: [number, number] = [595.28, 841.89]
const MARGIN = 56
const BODY = rgb(0.1, 0.11, 0.13)
const BORDER = rgb(0.73, 0.73, 0.73)

interface FontSet {
  regular: PDFFont
  bold: PDFFont
  italic: PDFFont
  boldItalic: PDFFont
  mono: PDFFont
}

function pickFont(f: FontSet, s: { bold?: boolean; italic?: boolean; mono?: boolean }): PDFFont {
  if (s.mono) return f.mono
  if (s.bold && s.italic) return f.boldItalic
  if (s.bold) return f.bold
  if (s.italic) return f.italic
  return f.regular
}

interface Piece {
  text: string
  font: PDFFont
  size: number
  color: RGB
  /** rendered width of `text` at `size` */
  w: number
  /** width of the space that precedes this piece on its line */
  lead: number
}

interface VisualLine {
  pieces: Piece[]
  width: number
  height: number
}

/**
 * Plain quotes and spaces for text the standard font draws; anything else is
 * left as typed, because scripts such as Sinhala need their invisible joiners.
 */
function winAnsiKeepJoiners(font: PDFFont, text: string): string {
  return needsUnicode(font, text) ? text.replace(/[\u00a0\u202f\r\n\t]/g, ' ') : winAnsiNormalize(text)
}

/** Split into what a reader sees as single letters, so marks stay with their letter. */
function graphemes(text: string): string[] {
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return [...text]
  return Array.from(new Intl.Segmenter().segment(text), (s) => s.segment)
}

/** Does this line start with a right-to-left word? */
function lineIsRtl(line: VisualLine): boolean {
  const first = line.pieces.find((p) => /\p{L}/u.test(p.text))
  return first !== undefined && isRtl(first.text)
}

/** Draw one wrapped line with its left edge at `x`, in reading order for its script. */
function drawLine(page: PDFPage, line: VisualLine, x: number, y: number): void {
  const pieces = orderRtl(line.pieces, (p) => p.text)
  pieces.forEach((p, i) => {
    // Gaps belong between words: keep each gap's size when the words are reordered
    if (pieces === line.pieces) x += p.lead
    else if (i > 0) x += Math.max(p.lead, pieces[i - 1]!.lead)
    if (p.text) drawAnyText(page, p.text, { x, y, size: p.size, font: p.font, color: p.color })
    x += p.w
  })
}

/** Break a paragraph's runs into wrapped visual lines that fit `maxWidth`. */
function wrapRuns(runs: Run[], fonts: FontSet, defaultSize: number, maxWidth: number): VisualLine[] {
  interface Atom {
    text: string
    font: PDFFont
    size: number
    color: RGB
    w: number
    spaceBefore: boolean
  }
  const atoms: Atom[] = []
  let pendingSpace = false
  for (const run of runs) {
    const font = pickFont(fonts, run)
    const size = run.size ?? defaultSize
    const color = run.color ?? BODY
    for (const part of winAnsiKeepJoiners(font, run.text).split(/(\s+)/)) {
      if (part === '') continue
      if (/^\s+$/.test(part)) {
        pendingSpace = true
        continue
      }
      atoms.push({
        text: part,
        font,
        size,
        color,
        w: textWidth(font, part, size),
        spaceBefore: pendingSpace,
      })
      pendingSpace = false
    }
  }

  const lines: VisualLine[] = []
  let cur: Piece[] = []
  let curW = 0
  const flush = () => {
    if (cur.length === 0) return
    const height = Math.max(...cur.map((p) => p.size)) * 1.45
    lines.push({ pieces: cur, width: curW, height })
    cur = []
    curW = 0
  }
  const spaceWidth = (a: Atom) => a.font.widthOfTextAtSize(' ', a.size)

  for (const atom of atoms) {
    const lead = cur.length > 0 && atom.spaceBefore ? spaceWidth(atom) : 0
    // A single atom wider than the line: hard-break it across character chunks.
    if (atom.w > maxWidth) {
      flush()
      let chunk = ''
      for (const ch of graphemes(atom.text)) {
        const cw = textWidth(atom.font, chunk + ch, atom.size)
        if (chunk && cw > maxWidth) {
          const w = textWidth(atom.font, chunk, atom.size)
          lines.push({
            pieces: [{ text: chunk, font: atom.font, size: atom.size, color: atom.color, w, lead: 0 }],
            width: w,
            height: atom.size * 1.45,
          })
          chunk = ch
        } else {
          chunk += ch
        }
      }
      if (chunk) {
        cur = [
          {
            text: chunk,
            font: atom.font,
            size: atom.size,
            color: atom.color,
            w: textWidth(atom.font, chunk, atom.size),
            lead: 0,
          },
        ]
        curW = cur[0]!.w
      }
      continue
    }
    if (cur.length > 0 && curW + lead + atom.w > maxWidth) flush()
    const effLead = cur.length > 0 && atom.spaceBefore ? spaceWidth(atom) : 0
    cur.push({
      text: atom.text,
      font: atom.font,
      size: atom.size,
      color: atom.color,
      w: atom.w,
      lead: effLead,
    })
    curW += effLead + atom.w
  }
  flush()
  return lines.length > 0 ? lines : [{ pieces: [], width: 0, height: defaultSize * 1.45 }]
}

/** Running page/cursor state shared while laying out a stream of blocks. */
class Layout {
  page: PDFPage
  y: number
  doc: PDFDocument
  fonts: FontSet
  constructor(doc: PDFDocument, fonts: FontSet) {
    this.doc = doc
    this.fonts = fonts
    this.page = doc.addPage(A4)
    this.y = A4[1] - MARGIN
  }
  get maxWidth(): number {
    return A4[0] - MARGIN * 2
  }
  newPage(): void {
    this.page = this.doc.addPage(A4)
    this.y = A4[1] - MARGIN
  }
  atPageTop(): boolean {
    return this.y >= A4[1] - MARGIN - 0.01
  }
}

function drawParagraph(L: Layout, para: Paragraph): void {
  const size = para.size ?? 11
  const runs: Run[] =
    para.runs && para.runs.length > 0
      ? para.runs
      : [{ text: para.text ?? '', bold: para.bold, italic: para.italic, mono: para.mono }]
  const lines = wrapRuns(runs, L.fonts, size, L.maxWidth)

  if (para.pageBreak && !L.atPageTop()) L.newPage()
  L.y -= para.spaceBefore ?? 0

  const rtl = lineIsRtl(lines[0]!)
  for (const line of lines) {
    if (L.y - line.height < MARGIN) L.newPage()
    L.y -= line.height
    const align = para.align ?? (rtl ? 'right' : 'left')
    const x =
      align === 'center'
        ? MARGIN + (L.maxWidth - line.width) / 2
        : align === 'right'
          ? MARGIN + (L.maxWidth - line.width)
          : MARGIN
    drawLine(L.page, line, x, L.y)
  }
}

const CELL_PAD = 4

function drawTable(L: Layout, table: TableBlock): void {
  const rows = table.rows
  if (rows.length === 0) return
  const cols = rows.reduce((m, r) => Math.max(m, r.length), 1)
  const colW = L.maxWidth / cols
  const innerW = colW - CELL_PAD * 2

  if (table.pageBreak && !L.atPageTop()) L.newPage()
  L.y -= table.spaceBefore ?? 0

  const cellSize = 10
  const drawRow = (cells: string[], bold: boolean) => {
    // Wrap every cell, then size the row to the tallest.
    const wrapped = Array.from({ length: cols }, (_, c) =>
      wrapRuns([{ text: cells[c] ?? '', bold }], L.fonts, cellSize, innerW),
    )
    const rowH = Math.max(...wrapped.map((w) => w.reduce((s, l) => s + l.height, 0))) + CELL_PAD * 2
    if (L.y - rowH < MARGIN) L.newPage()
    const top = L.y
    for (let c = 0; c < cols; c++) {
      const x = MARGIN + c * colW
      L.page.drawRectangle({
        x,
        y: top - rowH,
        width: colW,
        height: rowH,
        borderColor: BORDER,
        borderWidth: 0.75,
      })
      let ty = top - CELL_PAD
      for (const line of wrapped[c]!) {
        ty -= line.height
        const tx = lineIsRtl(line) ? x + colW - CELL_PAD - line.width : x + CELL_PAD
        drawLine(L.page, line, tx, ty)
      }
    }
    L.y = top - rowH
  }

  rows.forEach((cells, r) => drawRow(cells, Boolean(table.header) && r === 0))
}

async function loadFonts(doc: PDFDocument): Promise<FontSet> {
  const [regular, bold, italic, boldItalic, mono] = await Promise.all([
    doc.embedFont(StandardFonts.Helvetica),
    doc.embedFont(StandardFonts.HelveticaBold),
    doc.embedFont(StandardFonts.HelveticaOblique),
    doc.embedFont(StandardFonts.HelveticaBoldOblique),
    doc.embedFont(StandardFonts.Courier),
  ])
  return { regular, bold, italic, boldItalic, mono }
}

/** Lay out a mixed stream of paragraphs and tables onto A4 pages. */
export async function blocksToPdf(blocks: Block[], title?: string): Promise<PDFDocument> {
  const doc = await PDFDocument.create()
  if (title) doc.setTitle(title)
  doc.setProducer('Privacy PDF Tools — privacypdftools.com')
  const fonts = await loadFonts(doc)
  const L = new Layout(doc, fonts)
  for (const block of blocks) {
    if (isTable(block)) drawTable(L, block)
    else drawParagraph(L, block)
  }
  return doc
}

/** Lay out styled paragraphs onto A4 pages. Returns the finished document. */
export async function paragraphsToPdf(paras: Paragraph[], title?: string): Promise<PDFDocument> {
  return blocksToPdf(paras, title)
}

/** Plain text → PDF (used by TXT/MD conversion and OCR output helpers). */
export async function textToPdfDoc(text: string, title?: string): Promise<PDFDocument> {
  const paras: Paragraph[] = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => ({ text: line || ' ', size: 11 }))
  return paragraphsToPdf(paras, title)
}
