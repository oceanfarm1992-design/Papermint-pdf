import {
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFOperator,
  PDFOperatorNames,
  beginText,
  concatTransformationMatrix,
  degrees,
  drawObject,
  endText,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setFontAndSize,
  setGraphicsState,
  setTextMatrix,
  type PDFDict,
  type PDFDocument,
  type PDFFont,
  type PDFPage,
  type PDFRef,
  type RGB,
} from '@cantoo/pdf-lib'
import { canEncode, winAnsiNormalize, winAnsiSafe } from './winAnsi'

/**
 * Text in any script (Sinhala, Tamil, Arabic, Chinese, emoji…) for pdf-lib.
 *
 * The standard PDF fonts only cover Western European letters, and pdf-lib does
 * not shape complex scripts. The browser does both well, so text the standard
 * font cannot encode is drawn by the browser on a canvas with the device's own
 * fonts and placed as a sharp image mask. An invisible text layer behind it
 * keeps the words searchable and copyable. Nothing is downloaded.
 *
 * Text the standard font can encode is drawn as ordinary PDF text, as before.
 */

/** Canvas pixels per PDF point (72 pt × 5 = 360 dpi). */
const SCALE = 5
const MAX_PX = 6000
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/

export function isRtl(text: string): boolean {
  return RTL.test(text)
}

interface Rendered {
  /** advance width in points */
  width: number
  /** image box relative to the pen position, in points */
  left: number
  bottom: number
  w: number
  h: number
  ref: PDFRef
}

interface HiddenFont {
  ref: PDFRef
  toUnicode: PDFRef
  codes: Map<string, number>
}

interface DocState {
  rendered: Map<string, Rendered>
  hidden: HiddenFont[]
}

const states = new WeakMap<PDFDocument, DocState>()

function stateOf(doc: PDFDocument): DocState {
  let s = states.get(doc)
  if (!s) {
    s = { rendered: new Map(), hidden: [] }
    states.set(doc, s)
  }
  return s
}

let canvas: HTMLCanvasElement | null | undefined
function getContext(): CanvasRenderingContext2D | null {
  if (canvas === undefined) {
    canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
  }
  return canvas?.getContext('2d', { willReadFrequently: true }) ?? null
}

/** CSS font matching the look of a standard PDF font. */
function cssFont(font: PDFFont, px: number): string {
  const name = font.name
  const family = /courier/i.test(name) ? 'monospace' : /times/i.test(name) ? 'serif' : 'sans-serif'
  const style = /oblique|italic/i.test(name) ? 'italic ' : ''
  const weight = /bold/i.test(name) ? 'bold ' : ''
  return `${style}${weight}${px}px ${family}`
}

/** True when the standard font cannot draw this text and the browser has to. */
export function needsUnicode(font: PDFFont, text: string): boolean {
  for (const ch of winAnsiNormalize(text)) if (!canEncode(font, ch)) return getContext() !== null
  return false
}

export function textWidth(font: PDFFont, text: string, size: number): number {
  const c2d = needsUnicode(font, text) ? getContext() : null
  if (!c2d) return font.widthOfTextAtSize(winAnsiSafe(font, text), size)
  c2d.font = cssFont(font, 100)
  return (c2d.measureText(text).width / 100) * size
}

function render(
  doc: PDFDocument,
  c2d: CanvasRenderingContext2D,
  font: PDFFont,
  text: string,
  size: number,
  color: RGB,
): Rendered {
  const key = `${font.name}|${size}|${color.red},${color.green},${color.blue}|${text}`
  const { rendered } = stateOf(doc)
  const known = rendered.get(key)
  if (known) return known

  const width = textWidth(font, text, size)
  const scale = Math.min(SCALE, MAX_PX / Math.max(1, width))
  const px = size * scale
  const css = cssFont(font, px)
  const rtl = isRtl(text)
  c2d.font = css
  c2d.direction = rtl ? 'rtl' : 'ltr'
  c2d.textAlign = 'left'
  const m = c2d.measureText(text)
  const pad = 2
  const left = Math.ceil(Math.max(0, m.actualBoundingBoxLeft)) + pad
  const up = Math.ceil(m.actualBoundingBoxAscent) + pad
  const w = Math.max(1, left + Math.ceil(Math.max(m.actualBoundingBoxRight, m.width)) + pad)
  const h = Math.max(1, up + Math.ceil(Math.max(0, m.actualBoundingBoxDescent)) + pad)

  const cv = c2d.canvas
  cv.width = w // also resets the context state
  cv.height = h
  c2d.font = css
  c2d.direction = rtl ? 'rtl' : 'ltr'
  c2d.textAlign = 'left'
  c2d.fillStyle = '#000'
  c2d.fillText(text, left, up)
  const { data } = c2d.getImageData(0, 0, w, h)

  const alpha = new Uint8Array(w * h)
  let coloured = false // emoji bring their own colours
  for (let i = 0, j = 0; i < alpha.length; i++, j += 4) {
    alpha[i] = data[j + 3] ?? 0
    if ((data[j + 3] ?? 0) > 128 && (data[j] ?? 0) + (data[j + 1] ?? 0) + (data[j + 2] ?? 0) > 60)
      coloured = true
  }
  const image = (bytes: Uint8Array, iw: number, ih: number, space: string, mask?: PDFRef) =>
    doc.context.register(
      doc.context.flateStream(bytes, {
        Type: 'XObject',
        Subtype: 'Image',
        Width: iw,
        Height: ih,
        ColorSpace: space,
        BitsPerComponent: 8,
        ...(mask ? { SMask: mask } : {}),
      }),
    )
  const mask = image(alpha, w, h, 'DeviceGray')
  let ref: PDFRef
  if (coloured) {
    const bytes = new Uint8Array(w * h * 3)
    for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
      const ink = (data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0) === 0
      bytes[j] = ink ? color.red * 255 : (data[i] ?? 0)
      bytes[j + 1] = ink ? color.green * 255 : (data[i + 1] ?? 0)
      bytes[j + 2] = ink ? color.blue * 255 : (data[i + 2] ?? 0)
    }
    ref = image(bytes, w, h, 'DeviceRGB', mask)
  } else {
    // One pixel of ink, shaped by the full-size mask
    const ink = [color.red, color.green, color.blue].map((v) => Math.round(v * 255))
    ref = image(new Uint8Array(ink), 1, 1, 'DeviceRGB', mask)
  }
  const out: Rendered = {
    width,
    left: -left / scale,
    bottom: -(h - up) / scale,
    w: w / scale,
    h: h / scale,
    ref,
  }
  rendered.set(key, out)
  return out
}

// ─────────────────── invisible text layer ───────────────────

/** Width of every hidden glyph, in thousandths of the font size. */
const HIDDEN_WIDTH = 500

const hex = (n: number, len: number) => n.toString(16).toUpperCase().padStart(len, '0')

function toUnicodeCMap(codes: Map<string, number>): string {
  const rows = [...codes].map(([ch, code]) => {
    let u = ''
    for (let i = 0; i < ch.length; i++) u += hex(ch.charCodeAt(i), 4)
    return `<${hex(code, 2)}> <${u}>`
  })
  const chunks: string[] = []
  for (let i = 0; i < rows.length; i += 100) {
    const part = rows.slice(i, i + 100)
    chunks.push(`${part.length} beginbfchar\n${part.join('\n')}\nendbfchar`)
  }
  return `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<00> <FF>
endcodespacerange
${chunks.join('\n')}
endcmap
CMapName currentdict /CMap defineresource pop
end
end`
}

/** A Type 3 font whose glyphs draw nothing: pure text for search and copy. */
function newHiddenFont(doc: PDFDocument): HiddenFont {
  const { context } = doc
  const proc = context.register(context.stream(`${HIDDEN_WIDTH} 0 d0`))
  const toUnicode = context.nextRef()
  context.assign(toUnicode, context.stream(''))
  const ref = context.register(
    context.obj({
      Type: 'Font',
      Subtype: 'Type3',
      FontBBox: [0, -250, HIDDEN_WIDTH, 750],
      FontMatrix: [0.001, 0, 0, 0.001, 0, 0],
      FirstChar: 1,
      LastChar: 255,
      Widths: Array.from({ length: 255 }, () => HIDDEN_WIDTH),
      CharProcs: { e: proc },
      Encoding: { Type: 'Encoding', Differences: [1, ...Array.from({ length: 255 }, () => 'e')] },
      Resources: {},
      ToUnicode: toUnicode,
    }),
  )
  return { ref, toUnicode, codes: new Map() }
}

/** Readers expect right-to-left text in the order it appears from left to right. */
function visualOrder(text: string): string {
  if (!isRtl(text)) return text
  return orderRtl(text.split(' '), (w) => w)
    .map((w) => (isRtl(w) ? [...w].reverse().join('') : w))
    .join(' ')
}

/**
 * Put the words of one line into left-to-right display order. In a line that
 * starts right-to-left everything is mirrored except runs of other words;
 * otherwise only the runs of right-to-left words are.
 */
export function orderRtl<T>(words: T[], textOf: (w: T) => string): T[] {
  if (!words.some((w) => isRtl(textOf(w)))) return words
  const strong = (w: T) => /\p{L}/u.test(textOf(w))
  const base = isRtl(textOf(words.find(strong) ?? words[0]!))
  const runs: { rtl: boolean; items: T[] }[] = []
  for (const w of words) {
    const last = runs[runs.length - 1]
    const rtl = strong(w) ? isRtl(textOf(w)) : (last?.rtl ?? base)
    if (last && last.rtl === rtl) last.items.push(w)
    else runs.push({ rtl, items: [w] })
  }
  const ordered = runs.map((r) => (r.rtl ? r.items.toReversed() : r.items))
  return (base ? ordered.reverse() : ordered).flat()
}

function hiddenText(
  doc: PDFDocument,
  text: string,
  size: number,
  width: number,
  matrix: [number, number, number, number, number, number],
  fontKey: (ref: PDFRef) => PDFName,
): PDFOperator[] {
  const { hidden } = stateOf(doc)
  // Joiners travel with the letter before them: readers drop them when alone
  const chars = visualOrder(text).match(/[^][\u200c\u200d]*/gu) ?? []
  if (chars.length === 0) return []
  // One font holds 255 different characters; switch fonts within the text if needed
  const parts: { font: HiddenFont; codes: string }[] = []
  for (const ch of chars) {
    let font = hidden.find((f) => f.codes.has(ch)) ?? hidden.find((f) => f.codes.size < 255)
    if (!font) {
      font = newHiddenFont(doc)
      hidden.push(font)
    }
    if (!font.codes.has(ch)) {
      font.codes.set(ch, font.codes.size + 1)
      doc.context.assign(font.toUnicode, doc.context.stream(toUnicodeCMap(font.codes)))
    }
    const last = parts[parts.length - 1]
    const code = hex(font.codes.get(ch)!, 2)
    if (last?.font === font) last.codes += code
    else parts.push({ font, codes: code })
  }
  const stretch = (width / (chars.length * size * (HIDDEN_WIDTH / 1000))) * 100
  const ops = [
    beginText(),
    PDFOperator.of(PDFOperatorNames.SetTextRenderingMode, [PDFNumber.of(3)]),
    PDFOperator.of(PDFOperatorNames.SetTextHorizontalScaling, [PDFNumber.of(stretch)]),
    setTextMatrix(...matrix),
  ]
  for (const p of parts) {
    ops.push(setFontAndSize(fontKey(p.font.ref), size))
    ops.push(PDFOperator.of(PDFOperatorNames.ShowText, [PDFHexString.of(p.codes)]))
  }
  ops.push(endText())
  return ops
}

// ─────────────────── drawing ───────────────────

interface DrawOptions {
  x: number
  y: number
  size: number
  font: PDFFont
  color?: RGB
  opacity?: number
  /** counter-clockwise, in degrees */
  rotate?: number
}

function unicodeOperators(
  doc: PDFDocument,
  text: string,
  o: DrawOptions,
  keys: { image: (ref: PDFRef) => PDFName; font: (ref: PDFRef) => PDFName },
): PDFOperator[] {
  const c2d = getContext()
  if (!c2d) return []
  const r = render(doc, c2d, o.font, text, o.size, o.color ?? rgb(0, 0, 0))
  const a = ((o.rotate ?? 0) * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return [
    ...hiddenText(doc, text, o.size, r.width, [cos, sin, -sin, cos, o.x, o.y], keys.font),
    concatTransformationMatrix(cos, sin, -sin, cos, o.x, o.y),
    concatTransformationMatrix(r.w, 0, 0, r.h, r.left, r.bottom),
    drawObject(keys.image(r.ref)),
  ]
}

const pageKeys = new WeakMap<PDFPage, Map<PDFRef, PDFName>>()

/** Like `page.drawText`, for text in any script. Draws a single line. */
export function drawAnyText(page: PDFPage, text: string, o: DrawOptions): void {
  const { doc } = page
  if (!needsUnicode(o.font, text)) {
    page.drawText(winAnsiSafe(o.font, text), { ...o, rotate: degrees(o.rotate ?? 0) })
    return
  }
  let keys = pageKeys.get(page)
  if (!keys) {
    keys = new Map()
    pageKeys.set(page, keys)
  }
  const known = keys
  const key = (ref: PDFRef, make: () => PDFName) => {
    const name = known.get(ref) ?? make()
    known.set(ref, name)
    return name
  }
  const ops = unicodeOperators(doc, text, o, {
    image: (ref) => key(ref, () => page.node.newXObject('UText', ref)),
    font: (ref) => key(ref, () => page.node.newFontDictionary('UHidden', ref)),
  })
  const gs =
    o.opacity !== undefined && o.opacity < 1
      ? [
          setGraphicsState(
            page.node.newExtGState('UGS', doc.context.obj({ Type: 'ExtGState', ca: o.opacity })),
          ),
        ]
      : []
  page.pushOperators(pushGraphicsState(), ...gs, ...ops, popGraphicsState())
}

/**
 * An appearance stream (what a form field shows) holding lines of text in any
 * script, for a field box of `w` × `h` points.
 */
export function textAppearance(
  doc: PDFDocument,
  font: PDFFont,
  lines: string[],
  box: { w: number; h: number; size: number; multiline: boolean },
  /** drawn first, such as the field's border and background */
  background: PDFOperator[] = [],
): PDFRef {
  const XObject: Record<string, PDFRef> = {}
  const Font: Record<string, PDFRef> = {}
  const add = (into: Record<string, PDFRef>, prefix: string) => (ref: PDFRef) => {
    const name = `${prefix}${ref.objectNumber}`
    into[name] = ref
    return PDFName.of(name)
  }
  const keys = { image: add(XObject, 'I'), font: add(Font, 'F') }
  const { w, h, size, multiline } = box
  const textOps = lines.flatMap((line, i) => {
    if (!line.trim()) return []
    const y = multiline ? h - 2 - size - i * size * 1.3 : (h - size) / 2 + size * 0.22
    return [
      pushGraphicsState(),
      ...unicodeOperators(
        doc,
        line,
        { x: isRtl(line) ? w - 2 - textWidth(font, line, size) : 2, y, size, font },
        keys,
      ),
      popGraphicsState(),
    ]
  })
  const stream = doc.context.formXObject([...background, ...textOps], {
    BBox: [0, 0, w, h],
    Resources: { XObject, Font } as unknown as PDFDict,
  })
  return doc.context.register(stream)
}
