import { ArrowUpRight } from 'lucide-react'
import { isTrackingCategory } from '../data/categories'
import { GUIDES, guideUrl, type GuideLink } from '../data/guides'
import type { AnalysisResult } from '../lib/types'

const SOCIAL_COMPANIES = new Set(['meta', 'bytedance', 'snap', 'x', 'pinterest', 'linkedin'])

/** picks the guides that match what showed up in this person's results */
export const pickGuides = (result: AnalysisResult): GuideLink[] => {
  const tracking = result.companies.filter((c) => c.categories.some(isTrackingCategory))
  const has = (test: (c: (typeof tracking)[number]) => boolean) => tracking.some(test)

  const guides: GuideLink[] = [result.platform === 'ios' ? GUIDES.iphone : GUIDES.android]
  if (has((c) => SOCIAL_COMPANIES.has(c.companyId))) guides.push(GUIDES.socialMedia)
  if (has((c) => c.companyId === 'google')) guides.push(GUIDES.deGoogle)
  if (has((c) => c.categories.includes('location') || c.categories.includes('data-broker')))
    guides.push(GUIDES.dataBrokers)
  guides.push(GUIDES.appAlternatives)
  return guides
}

export const GuideLinks = ({ result }: { result: AnalysisResult }) => (
  <section aria-labelledby='next-steps-heading'>
    <h2 id='next-steps-heading' className='text-heading-md font-medium text-text-primary'>
      What you can do about it
    </h2>
    <ul className='mt-4 grid gap-3 sm:grid-cols-2'>
      {pickGuides(result).map((guide) => (
        <li key={guide.slug}>
          <a
            href={guideUrl(guide.slug)}
            className='group flex h-full flex-col rounded-lg border border-default bg-bg-secondary p-4 transition-colors hover:border-[var(--color-accent)]'
          >
            <span className='flex items-center gap-1 text-body-lg font-medium text-text-primary group-hover:text-accent'>
              {guide.title} guide
              <ArrowUpRight size={15} aria-hidden='true' />
            </span>
            <span className='mt-1 text-body text-text-secondary'>{guide.why}</span>
          </a>
        </li>
      ))}
    </ul>
  </section>
)
