import { Link } from 'react-router-dom'
import type { ToolDef } from '@/types/tool'
import { relatedTools, toolContent, toolFaqs } from '@/data/content'
import { seoName } from '@/data/seo'
import { guidesForTool } from '@/data/guides'

/**
 * How-to, FAQ and related-tool links shown below every tool.
 *
 * Also rendered to static HTML by scripts/prerender.mjs, so it must stay free of
 * browser-only APIs and effects: pure props → markup.
 */
export default function ToolGuide({ tool }: { tool: ToolDef }) {
  const content = toolContent(tool.slug)
  const faqs = toolFaqs(tool)
  const related = relatedTools(tool)
  const guides = guidesForTool(tool.slug)

  return (
    <section
      aria-labelledby="tool-guide-heading"
      className="mx-auto mt-16 max-w-3xl border-t border-neutral-200 px-4 pt-10 pb-4 leading-relaxed text-neutral-700 dark:border-neutral-800 dark:text-neutral-300"
    >
      {content && (
        <>
          <h2 id="tool-guide-heading" className="text-xl font-semibold text-neutral-900 dark:text-white">
            {content.headings?.about ?? `About ${seoName(tool)}`}
          </h2>
          <p className="mt-3">{content.intro}</p>

          {content.useCases && content.useCases.length > 0 && (
            <>
              <h2 className="mt-8 text-xl font-semibold text-neutral-900 dark:text-white">
                {content.headings?.useCases ?? `When to use ${seoName(tool)}`}
              </h2>
              <ul className="mt-3 list-disc space-y-1 pl-6">
                {content.useCases.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mt-8 text-xl font-semibold text-neutral-900 dark:text-white">
            {content.headings?.steps ?? `How to use ${seoName(tool)}`}
          </h2>
          <ol className="mt-3 list-decimal space-y-1 pl-6">
            {content.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          {content.details?.map((d) => (
            <div key={d.heading}>
              <h2 className="mt-8 text-xl font-semibold text-neutral-900 dark:text-white">
                {d.heading}
              </h2>
              <p className="mt-3">{d.text}</p>
            </div>
          ))}
        </>
      )}

      <h2
        id={content ? undefined : 'tool-guide-heading'}
        className="mt-8 text-xl font-semibold text-neutral-900 dark:text-white"
      >
        Frequently asked questions
      </h2>
      <dl className="mt-3 space-y-4">
        {faqs.map((faq) => (
          <div key={faq.q}>
            <dt className="font-medium text-neutral-900 dark:text-white">{faq.q}</dt>
            <dd className="mt-1">{faq.a}</dd>
          </div>
        ))}
      </dl>

      {related.length > 0 && (
        <nav aria-label="Related tools" className="mt-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Related tools</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/tool/${t.slug}`}
                  className="inline-block rounded-full border border-neutral-200 px-3 py-1 text-sm hover:border-brand-500 hover:text-brand-600 dark:border-neutral-700 dark:hover:text-brand-400"
                >
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {guides.length > 0 && (
        <nav aria-label="Related guides" className="mt-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Related guides</h2>
          <ul className="mt-3 space-y-1.5">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link to={`/guides/${g.slug}`} className="text-brand-700 underline dark:text-brand-400">
                  {g.h1}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  )
}
