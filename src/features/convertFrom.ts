import type { OutputFile, ProcessFn } from '@/types/tool'
import {
  canvasToBlob,
  canvasToBytes,
  openWithPdfJs,
  renderPageToCanvas,
  throwIfAborted,
} from '@/utils/pdf'
import {
  extractLines,
  pagesToPlainText,
  escapeHtml,
  spansToHtml,
  toBlocks,
  type TextBlock,
  type TextLine,
  type TextSpan,
} from '@/utils/pdfText'
import { baseName } from '@/utils/format'
import { UserError } from '@/utils/errors'
import type { DocxBlock, EpubChapter } from './officeBuilders'

const pad = (n: number, width: number) => String(n).padStart(width, '0')

// ─────────────────── Image renders (JPG / PNG / SVG / TIFF) ───────────────────

async function renderAllPages(
  file: File,
  scale: number,
  ctx: { onProgress: (f: number, s?: string) => void; signal: AbortSignal },
  perPage: (canvas: HTMLCanvasElement, pageNo: number, total: number) => Promise<void>,
): Promise<void> {
  const doc = await openWithPdfJs(file)
  try {
    const total = doc.numPages
    for (let i = 1; i <= total; i++) {
      throwIfAborted(ctx.signal)
      ctx.onProgress((i - 1) / total, `Rendering page ${i} of ${total}`)
      const page = await doc.getPage(i)
      const canvas = await renderPageToCanvas(page, scale)
      await perPage(canvas, i, total)
      canvas.width = 0 // release memory eagerly
      page.cleanup()
    }
  } finally {
    await doc.loadingTask.destroy()
  }
}

function makeImageConverter(type: 'image/jpeg' | 'image/png'): ProcessFn {
  return async (files, options, ctx) => {
    const dpi = Number(options.dpi ?? 150)
    const quality = type === 'image/jpeg' ? Number(options.quality ?? 90) / 100 : undefined
    const ext = type === 'image/jpeg' ? 'jpg' : 'png'
    const outputs: OutputFile[] = []
    for (const file of files) {
      const base = baseName(file.name)
      await renderAllPages(file, dpi / 72, ctx, async (canvas, pageNo, total) => {
        const blob = await canvasToBlob(canvas, type, quality)
        outputs.push({ name: `${base}-page-${pad(pageNo, String(total).length)}.${ext}`, blob })
      })
    }
    return outputs
  }
}

export const pdfToJpg: ProcessFn = makeImageConverter('image/jpeg')
export const pdfToPng: ProcessFn = makeImageConverter('image/png')

export const pdfToSvg: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  const base = baseName(file.name)
  const outputs: OutputFile[] = []
  await renderAllPages(file, 2, ctx, async (canvas, pageNo, total) => {
    const dataUrl = canvas.toDataURL('image/png')
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${canvas.width / 2}" height="${canvas.height / 2}" viewBox="0 0 ${canvas.width} ${canvas.height}">
  <image width="${canvas.width}" height="${canvas.height}" xlink:href="${dataUrl}"/>
</svg>`
    outputs.push({
      name: `${base}-page-${pad(pageNo, String(total).length)}.svg`,
      blob: new Blob([svg], { type: 'image/svg+xml' }),
    })
  })
  return outputs
}

export const pdfToTiff: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  const { encodeTiff } = await import('./tiff')
  const pages: { width: number; height: number; rgba: Uint8ClampedArray }[] = []
  await renderAllPages(file, 150 / 72, ctx, async (canvas) => {
    const c2d = canvas.getContext('2d')
    if (!c2d) throw new UserError('Canvas is unavailable in this browser.')
    const img = c2d.getImageData(0, 0, canvas.width, canvas.height)
    pages.push({ width: canvas.width, height: canvas.height, rgba: img.data })
  })
  ctx.onProgress(0.95, 'Encoding TIFF')
  return [{ name: `${baseName(file.name)}.tiff`, blob: encodeTiff(pages) }]
}

export const pdfToPowerPoint: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  const { buildPptx } = await import('./officeBuilders')
  const slides: { pngBytes: Uint8Array; width: number; height: number }[] = []
  await renderAllPages(file, 2, ctx, async (canvas) => {
    slides.push({
      pngBytes: await canvasToBytes(canvas, 'image/png'),
      width: Math.round(canvas.width / 2),
      height: Math.round(canvas.height / 2),
    })
  })
  ctx.onProgress(0.95, 'Building presentation')
  return [{ name: `${baseName(file.name)}.pptx`, blob: await buildPptx(slides) }]
}

// ─────────────────── Text-based conversions ───────────────────

export const pdfToTxt: ProcessFn = async (files, _options, ctx) => {
  const outputs: OutputFile[] = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    if (!file) continue
    ctx.onProgress(i / files.length, `Extracting text from ${file.name}`)
    const { pages } = await extractLines(file, undefined, ctx.signal)
    const text = pagesToPlainText(pages)
    if (!text.trim()) {
      throw new UserError(
        `No selectable text found in “${file.name}”. It is probably a scan — use OCR PDF instead.`,
      )
    }
    outputs.push({
      name: `${baseName(file.name)}.txt`,
      blob: new Blob([text], { type: 'text/plain;charset=utf-8' }),
    })
  }
  return outputs
}

function spansToMarkdown(spans: TextSpan[]): string {
  return spans
    .map((s) => {
      if (s.sup) return `<sup>${s.text}</sup>`
      const mark = `${s.bold ? '**' : ''}${s.italic ? '*' : ''}`
      if (!mark) return s.text
      // Markdown needs the marks to touch the words, not the spaces around them
      const [, before = '', core = '', after = ''] = /^(\s*)(.*?)(\s*)$/s.exec(s.text) ?? []
      return core ? `${before}${mark}${core}${[...mark].reverse().join('')}${after}` : s.text
    })
    .join('')
}

export const pdfToMarkdown: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  ctx.onProgress(0.1, 'Extracting text')
  const { pages, medianSize } = await extractLines(
    file,
    (f) => ctx.onProgress(0.1 + f * 0.8),
    ctx.signal,
  )
  const md: string[] = []
  for (const block of pages.flatMap((lines) => toBlocks(lines, medianSize))) {
    if (block.kind === 'heading') md.push(`${'#'.repeat(block.level)} ${block.text}`, '')
    else if (block.kind === 'paragraph') md.push(spansToMarkdown(block.spans), '')
    // Two spaces at the end keep the line break
    else md.push(...block.lines.map((l) => `${l.text}  `), '')
  }
  const text = md.join('\n')
  if (!text.trim())
    throw new UserError('No selectable text found — this looks like a scanned PDF. Use OCR PDF instead.')
  return [
    {
      name: `${baseName(file.name)}.md`,
      blob: new Blob([text], { type: 'text/markdown;charset=utf-8' }),
    },
  ]
}

function blockToHtml(block: TextBlock): string {
  if (block.kind === 'heading') return `<h${block.level}>${escapeHtml(block.text)}</h${block.level}>`
  if (block.kind === 'paragraph') return `<p>${spansToHtml(block.spans)}</p>`
  const rows = block.lines.map((l) => l.cells.map((c) => `<td>${escapeHtml(c)}</td>`).join(''))
  return `<table>${rows.map((r) => `<tr>${r}</tr>`).join('')}</table>`
}

export const pdfToHtml: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  ctx.onProgress(0.1, 'Extracting text')
  const { pages, medianSize } = await extractLines(
    file,
    (f) => ctx.onProgress(0.1 + f * 0.8),
    ctx.signal,
  )
  const body: string[] = []
  pages.forEach((lines, p) => {
    body.push(`<section data-page="${p + 1}">`)
    for (const block of toBlocks(lines, medianSize)) body.push(`  ${blockToHtml(block)}`)
    body.push('</section>')
  })
  const title = escapeHtml(baseName(file.name))
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  body{font-family:Georgia,serif;line-height:1.65;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1a1a1a}
  h1,h2{font-family:system-ui,sans-serif;line-height:1.25}
  section{margin-bottom:2.5rem;border-bottom:1px solid #eee;padding-bottom:1.5rem}
  p{margin:0 0 .7em}
  td{padding:.15em 1em .15em 0;vertical-align:top}
</style>
</head>
<body>
${body.join('\n')}
</body>
</html>`
  return [
    { name: `${baseName(file.name)}.html`, blob: new Blob([html], { type: 'text/html;charset=utf-8' }) },
  ]
}

export const pdfToWord: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  const { buildDocx } = await import('./officeBuilders')
  ctx.onProgress(0.1, 'Extracting text')
  const { pages, medianSize } = await extractLines(
    file,
    (f) => ctx.onProgress(0.1 + f * 0.7),
    ctx.signal,
  )

  const blocks: DocxBlock[] = []
  let hasText = false
  pages.forEach((lines, p) => {
    if (p > 0) blocks.push({ text: '' })
    for (const block of toBlocks(lines, medianSize)) {
      hasText = true
      if (block.kind === 'heading') blocks.push({ text: block.text, heading: block.level })
      else if (block.kind === 'paragraph') blocks.push({ text: block.text, spans: block.spans })
      else {
        // Enough rows and columns make a table; otherwise keep tab-separated columns
        const rows = block.lines.map((l) => l.cells)
        const cols = Math.max(...rows.map((r) => r.length))
        if (rows.length >= 2 && cols >= 3) blocks.push({ table: rows })
        else for (const l of block.lines) blocks.push({ text: l.text, columns: l.cells })
      }
    }
  })

  if (!hasText)
    throw new UserError('No selectable text found — this looks like a scanned PDF. Use OCR PDF instead.')
  ctx.onProgress(0.9, 'Building document')
  return [{ name: `${baseName(file.name)}.docx`, blob: await buildDocx(blocks, baseName(file.name)) }]
}

function linesToRows(pages: TextLine[][]): string[][] {
  const rows: string[][] = []
  for (const lines of pages) {
    for (const line of lines) {
      rows.push(line.cells.length > 1 ? line.cells : [line.text])
    }
  }
  return rows
}

export const pdfToExcel: ProcessFn = async (files, options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  ctx.onProgress(0.1, 'Extracting text')
  const { pages } = await extractLines(file, (f) => ctx.onProgress(0.1 + f * 0.7), ctx.signal)
  const rows = linesToRows(pages)
  if (rows.length === 0)
    throw new UserError('No selectable text found — this looks like a scanned PDF. Use OCR PDF instead.')

  if (String(options.format) === 'csv') {
    const csv = rows
      .map((cells) =>
        cells.map((c) => (/[",\n]/.test(c) ? `"${c.replaceAll('"', '""')}"` : c)).join(','),
      )
      .join('\r\n')
    // BOM so Excel opens UTF-8 correctly
    return [
      {
        name: `${baseName(file.name)}.csv`,
        blob: new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }),
      },
    ]
  }

  const { buildXlsx } = await import('./officeBuilders')
  ctx.onProgress(0.9, 'Building spreadsheet')
  return [{ name: `${baseName(file.name)}.xlsx`, blob: await buildXlsx(rows, baseName(file.name)) }]
}

export const pdfToEpub: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  const { buildEpub } = await import('./officeBuilders')
  ctx.onProgress(0.1, 'Extracting text')
  const { pages, medianSize } = await extractLines(
    file,
    (f) => ctx.onProgress(0.1 + f * 0.7),
    ctx.signal,
  )

  // Chapters start at level-1 headings; text before the first one is its own chapter
  const chapters: EpubChapter[] = []
  for (const block of pages.flatMap((lines) => toBlocks(lines, medianSize))) {
    if (block.kind === 'heading' && block.level === 1 && block.text.length < 120) {
      chapters.push({ title: block.text, body: [] })
      continue
    }
    if (chapters.length === 0) chapters.push({ title: baseName(file.name), body: [] })
    const html = block.kind === 'heading' ? `<h3>${escapeHtml(block.text)}</h3>` : blockToHtml(block)
    chapters[chapters.length - 1]!.body.push(html)
  }
  if (chapters.length === 0)
    throw new UserError('No selectable text found — this looks like a scanned PDF. Use OCR PDF instead.')
  ctx.onProgress(0.9, 'Packaging EPUB')
  return [{ name: `${baseName(file.name)}.epub`, blob: await buildEpub(chapters, baseName(file.name)) }]
}

export const pdfToRtf: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  ctx.onProgress(0.1, 'Extracting text')
  const { pages, medianSize } = await extractLines(
    file,
    (f) => ctx.onProgress(0.1 + f * 0.8),
    ctx.signal,
  )

  const rtfEscape = (s: string) => {
    let out = ''
    for (const ch of s) {
      const code = ch.codePointAt(0) ?? 63
      if (ch === '\\' || ch === '{' || ch === '}') out += `\\${ch}`
      else if (code < 128) out += ch
      else out += `\\u${code > 32767 ? code - 65536 : code}?`
    }
    return out
  }

  const rtfSpan = (s: TextSpan) => {
    const look = `${s.bold ? '\\b' : ''}${s.italic ? '\\i' : ''}${s.sup ? '\\super' : ''}`
    return look ? `{${look} ${rtfEscape(s.text)}}` : rtfEscape(s.text)
  }

  const parts: string[] = ['{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Helvetica;}}\\f0\\fs22']
  let hasText = false
  for (const lines of pages) {
    for (const block of toBlocks(lines, medianSize)) {
      hasText = true
      if (block.kind === 'heading')
        parts.push(`{\\b\\fs${block.level === 1 ? 36 : 28} ${rtfEscape(block.text)}}\\par`)
      else if (block.kind === 'paragraph') parts.push(`${block.spans.map(rtfSpan).join('')}\\sa120\\par`)
      else for (const l of block.lines) parts.push(`${l.cells.map(rtfEscape).join('\\tab ')}\\par`)
    }
    parts.push('\\par')
  }
  parts.push('}')
  if (!hasText)
    throw new UserError('No selectable text found — this looks like a scanned PDF. Use OCR PDF instead.')
  return [
    {
      name: `${baseName(file.name)}.rtf`,
      blob: new Blob([parts.join('\n')], { type: 'application/rtf' }),
    },
  ]
}
