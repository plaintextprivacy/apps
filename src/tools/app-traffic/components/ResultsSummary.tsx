import type { Level } from '../data/categories'
import type { AnalysisResult } from '../lib/types'

const SEGMENT_BG: Record<Level, string> = {
  critical: 'bg-risk-critical',
  high: 'bg-risk-high',
  medium: 'bg-risk-medium',
  low: 'bg-risk-low',
  neutral: 'bg-[var(--color-border-default)]'
}

const LEGEND: { level: Level; label: string }[] = [
  { level: 'critical', label: 'Location or data broker' },
  { level: 'high', label: 'Ads, attribution or social' },
  { level: 'medium', label: 'Analytics or marketing' },
  { level: 'neutral', label: 'No known trackers' }
]

/**
 * One sentence with the headline numbers, then a strip with one segment per
 * app, colored by the most serious tracker that app contacted
 */
export const ResultsSummary = ({ result }: { result: AnalysisResult }) => {
  const { apps, appsWithTrackers, trackingCompanies } = result.totals
  // apps with no tracker are gray, whatever else they contacted
  const levelOf = (app: AnalysisResult['apps'][number]): Level =>
    app.trackerCount > 0 ? app.level : 'neutral'

  return (
    <div className='rounded-xl border border-default bg-bg-secondary p-5 sm:p-6'>
      <p className='text-heading-md text-text-primary sm:text-heading-lg'>
        <span className='text-title-md font-medium text-risk-high sm:text-title-lg'>
          {appsWithTrackers.toLocaleString()}
        </span>{' '}
        of {apps.toLocaleString()} {apps === 1 ? 'app' : 'apps'} contacted tracking companies
      </p>
      <p className='mt-1 text-body-md text-text-secondary'>
        {trackingCompanies.toLocaleString()} different tracking{' '}
        {trackingCompanies === 1 ? 'company' : 'companies'} in total
      </p>

      <ul className='mt-5 flex h-2.5 gap-0.5' aria-label='Each app, by its most serious tracker'>
        {apps > 0 &&
          result.apps.map((app) => (
            <li
              key={app.id}
              title={app.name}
              className={`min-w-[3px] flex-1 first:rounded-l-full last:rounded-r-full ${SEGMENT_BG[levelOf(app)]}`}
            >
              <span className='sr-only'>
                {app.name}: {app.trackerCount} tracking{' '}
                {app.trackerCount === 1 ? 'company' : 'companies'}
              </span>
            </li>
          ))}
      </ul>
      <ul className='mt-3 flex flex-wrap gap-x-4 gap-y-1.5' aria-label='Color key'>
        {LEGEND.map(({ level, label }) => (
          <li key={level} className='flex items-center gap-1.5 text-caption text-text-secondary'>
            <span className={`h-2 w-2 rounded-full ${SEGMENT_BG[level]}`} aria-hidden='true' />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
