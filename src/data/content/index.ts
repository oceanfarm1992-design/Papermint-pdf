import { TOOLS } from '@/data/tools'
import type { ToolDef } from '@/types/tool'
import { CONVERT_CONTENT } from './convert'
import { EDIT_CONTENT } from './edit'
import { TOOL_EXTRAS } from './extras'
import { CONVERT_EXTRAS } from './extrasConvert'
import { EDIT_EXTRAS } from './extrasEdit'
import { OTHER_EXTRAS } from './extrasOther'
import { ORGANIZE_CONTENT } from './organize'
import { OTHER_CONTENT } from './other'
import type { ToolContent, ToolContentExtras, ToolFaq } from './types'

export type { ToolContent, ToolFaq } from './types'

const BASE: Record<string, ToolContent> = {
  ...ORGANIZE_CONTENT,
  ...EDIT_CONTENT,
  ...CONVERT_CONTENT,
  ...OTHER_CONTENT,
}

const EXTRAS: Record<string, ToolContentExtras> = {
  ...TOOL_EXTRAS,
  ...EDIT_EXTRAS,
  ...CONVERT_EXTRAS,
  ...OTHER_EXTRAS,
}

/** Base copy with any extras layered on (extra FAQs go after the base ones). */
const CONTENT: Record<string, ToolContent> = Object.fromEntries(
  Object.entries(BASE).map(([slug, base]) => {
    const extra = EXTRAS[slug]
    if (!extra) return [slug, base]
    return [
      slug,
      {
        ...base,
        useCases: extra.useCases ?? base.useCases,
        details: extra.details ?? base.details,
        faqs: [...base.faqs, ...(extra.faqs ?? [])],
      },
    ]
  }),
)

const RELATED_LIMIT = 6

/** The privacy answer every tool shares, phrased for that tool. */
function privacyFaq(tool: ToolDef): ToolFaq {
  const network = tool.offline
    ? 'It makes no network requests while processing and keeps working offline once the page has loaded.'
    : 'The only download is the open-source OCR language model, fetched once and cached — it contains nothing about your document.'
  return {
    q: `Is ${tool.name} safe for confidential files?`,
    a: `Yes. ${tool.name} runs entirely in your browser using JavaScript and WebAssembly — your files are never uploaded to a server. ${network}`,
  }
}

const COST_FAQ: ToolFaq = {
  q: 'Is it really free?',
  a: 'Yes — free with no signup, no watermarks, no daily limits and no ads on the tools. Privacy PDF Tools is open source under the MIT license.',
}

export function toolContent(slug: string): ToolContent | undefined {
  return CONTENT[slug]
}

/** Tool-specific FAQs followed by the shared privacy and cost answers. */
export function toolFaqs(tool: ToolDef): ToolFaq[] {
  return [...(CONTENT[tool.slug]?.faqs ?? []), privacyFaq(tool), COST_FAQ]
}

/** Other tools in the same category, for internal linking. */
export function relatedTools(tool: ToolDef): ToolDef[] {
  return TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug).slice(
    0,
    RELATED_LIMIT,
  )
}
