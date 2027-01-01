/**
 * "Smart tools" — deliberately boring, fully local text analysis.
 * No cloud AI, no model downloads: extractive summarization and frequency
 * analysis over the text pdf.js extracts.
 */
import type { ProcessFn } from '@/types/tool'
import { openWithPdfJs } from '@/utils/pdf'
import {
  extractLines,
  headingLevel,
  pagesToPlainText,
  toBlocks,
  type TextLine,
  type TextSpan,
} from '@/utils/pdfText'
import { baseName } from '@/utils/format'
import { UserError } from '@/utils/errors'

const STOPWORDS = new Set(
  `a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with you your yours yourself yourselves`.split(
    /\s+/,
  ),
)

function isTerm(word: string): boolean {
  const w = word.toLowerCase()
  if (STOPWORDS.has(w)) return false
  // Two letters are usually noise, unless they are an abbreviation such as AI or EU
  return w.length > 2 || /^\p{Lu}{2}$/u.test(word)
}

function wordsOf(text: string): string[] {
  return text.match(/[\p{L}\p{Nd}][\p{L}\p{Nd}'-]*/gu) ?? []
}

function tokenize(text: string): string[] {
  return wordsOf(text)
    .filter(isTerm)
    .map((w) => w.toLowerCase())
}

/** Abbreviations whose full stop does not end a sentence, above all before a number or name. */
const ABBREVIATION =
  /(?:^|[\s(“"'])(?:Nos?|Dr|Mrs?|Ms|Prof|Rev|Hon|St|Sr|Jr|vs?|cf|e\.g|i\.e|al|etc|eds?|Art|Arts|Sec|Ch|Fig|Figs|Vol|pp?|para|paras|Reg|Ref|Inc|Ltd|Co|Corp|Gen|Gov|approx|\p{Lu}|(?:\p{Lu}\.)+\p{Lu})\.$/u

export function splitSentences(text: string): string[] {
  const out: string[] = []
  let current = ''
  for (const part of text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?][”"')⁰¹²³⁴⁵⁶⁷⁸⁹]*)\s+(?=[\p{Lu}\d“"(])/u)) {
    current = current ? `${current} ${part}` : part
    if (ABBREVIATION.test(current)) continue
    out.push(current)
    current = ''
  }
  if (current) out.push(current)
  return out.map((s) => s.trim()).filter((s) => s.length > 25 && s.length < 600)
}

/** Sentences from the running text only: no headings, tables, contents or footnotes. */
function bodySentences(pages: TextLine[][], medianSize: number): string[] {
  const seen = new Set<string>()
  return pages
    .flatMap((lines) => toBlocks(lines, medianSize))
    .flatMap((b) => (b.kind === 'paragraph' && !b.spans[0]?.sup ? splitSentences(plain(b.spans)) : []))
    .filter((s) => {
      if (!/[.!?][”"')]*$/.test(s) || /\.{5,}/.test(s) || seen.has(s)) return false
      seen.add(s)
      return true
    })
}

/** Text without footnote numbers */
const plain = (spans: TextSpan[]) =>
  spans
    .filter((s) => !(s.sup && /^\d+$/.test(s.text.trim())))
    .map((s) => s.text)
    .join('')
    .trim()

async function requireText(
  file: File,
  onProgress: (f: number) => void,
  signal: AbortSignal,
): Promise<{ text: string; pages: TextLine[][]; medianSize: number }> {
  const { pages, medianSize } = await extractLines(file, onProgress, signal)
  const text = pagesToPlainText(pages)
  if (text.trim().length < 40) {
    throw new UserError('Not enough selectable text found. If this is a scanned PDF, run OCR PDF first.')
  }
  return { text, pages, medianSize }
}

export const summarize: ProcessFn = async (files, options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  ctx.onProgress(0.05, 'Extracting text')
  const { text, pages, medianSize } = await requireText(file, (f) => ctx.onProgress(f * 0.7), ctx.signal)

  ctx.onProgress(0.8, 'Scoring sentences')
  const joined = bodySentences(pages, medianSize)
  const sentences = joined.length > 0 ? joined : splitSentences(text)
  if (sentences.length === 0) throw new UserError('Could not find complete sentences to summarize.')

  const freq = new Map<string, number>()
  for (const w of tokenize(text)) freq.set(w, (freq.get(w) ?? 0) + 1)

  const scored = sentences.map((s, index) => {
    const words = tokenize(s)
    const score = words.reduce((acc, w) => acc + (freq.get(w) ?? 0), 0) / Math.max(6, words.length)
    return { s, index, score }
  })
  const wanted = Math.min(Number(options.sentences ?? 6), scored.length)
  const top = scored
    .toSorted((a, b) => b.score - a.score)
    .slice(0, wanted)
    .toSorted((a, b) => a.index - b.index)

  const summary = [
    `# Summary of ${file.name}`,
    '',
    `_Generated locally in your browser — extractive summary of the ${sentences.length} sentences found._`,
    '',
    ...top.map((t) => `- ${t.s}`),
  ].join('\n')

  return [
    {
      name: `${baseName(file.name)} (summary).md`,
      blob: new Blob([summary], { type: 'text/markdown;charset=utf-8' }),
    },
  ]
}

export const keywords: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')
  ctx.onProgress(0.05, 'Extracting text')
  const { text } = await requireText(file, (f) => ctx.onProgress(f * 0.7), ctx.signal)

  ctx.onProgress(0.85, 'Ranking terms')
  const uni = new Map<string, number>()
  const bi = new Map<string, number>()
  const label = (w: string) => (w.length === 2 ? w : w.toLowerCase())
  // A phrase is two words side by side: nothing skipped, no punctuation between
  for (const stretch of text.split(/[.,;:!?()[\]“”"|]+|\n{2,}/)) {
    let before: string | null = null
    for (const word of wordsOf(stretch)) {
      if (!isTerm(word)) {
        before = null
        continue
      }
      const w = label(word)
      uni.set(w, (uni.get(w) ?? 0) + 1)
      const isNumber = /^\d/.test(w)
      if (before && !isNumber) bi.set(`${before} ${w}`, (bi.get(`${before} ${w}`) ?? 0) + 1)
      before = isNumber ? null : w
    }
  }
  const topUni = [...uni.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25)
  const topBi = [...bi.entries()]
    .filter(([, c]) => c > 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)

  const out = [
    `# Keywords — ${file.name}`,
    '',
    '## Top terms',
    ...topUni.map(([w, c]) => `- ${w} (${c})`),
    '',
    ...(topBi.length > 0 ? ['## Common phrases', ...topBi.map(([w, c]) => `- ${w} (${c})`)] : []),
  ].join('\n')

  return [
    {
      name: `${baseName(file.name)} (keywords).md`,
      blob: new Blob([out], { type: 'text/markdown;charset=utf-8' }),
    },
  ]
}

export const outline: ProcessFn = async (files, _options, ctx) => {
  const file = files[0]
  if (!file) throw new UserError('No file selected.')

  ctx.onProgress(0.1, 'Reading bookmarks')
  const doc = await openWithPdfJs(file)
  const lines: string[] = [`# Outline — ${file.name}`, '']
  try {
    interface OutlineNode {
      title: string
      items?: OutlineNode[]
    }
    const walk = (items: OutlineNode[], depth: number): void => {
      for (const item of items) {
        lines.push(`${'  '.repeat(depth)}- ${item.title}`)
        if (item.items && item.items.length > 0) walk(item.items, depth + 1)
      }
    }
    const bookmarks = (await doc.getOutline()) as OutlineNode[] | null
    if (bookmarks && bookmarks.length > 0) {
      lines.push('_From the document’s embedded bookmarks._', '')
      walk(bookmarks, 0)
    } else {
      // No bookmarks — detect headings from font sizes
      await doc.loadingTask.destroy()
      ctx.onProgress(0.3, 'Detecting headings')
      const { pages, medianSize } = await extractLines(
        file,
        (f) => ctx.onProgress(0.3 + f * 0.6),
        ctx.signal,
      )
      lines.push(
        '_No embedded bookmarks — headings detected from their size, bold type and numbering._',
        '',
      )
      let found = 0
      pages.forEach((pageLines, p) => {
        for (const line of pageLines) {
          const level = headingLevel(line, medianSize)
          if (level > 0 && line.text.length < 200) {
            lines.push(`${level === 2 ? '  ' : ''}- ${line.text} _(p. ${p + 1})_`)
            found++
          }
        }
      })
      if (found === 0) lines.push('_No headings could be detected in this document._')
      return [
        {
          name: `${baseName(file.name)} (outline).md`,
          blob: new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }),
        },
      ]
    }
  } finally {
    await doc.loadingTask.destroy().catch(() => undefined)
  }
  return [
    {
      name: `${baseName(file.name)} (outline).md`,
      blob: new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }),
    },
  ]
}
