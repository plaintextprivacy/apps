import { isTrackingCategory } from '../data/categories'
import type { CompanySummary } from '../lib/types'
import { CategoryChip } from './CategoryChip'

export const CompanyList = ({ companies }: { companies: CompanySummary[] }) => {
  const tracking = companies.filter((c) => c.categories.some(isTrackingCategory))
  const other = companies.filter((c) => !c.categories.some(isTrackingCategory))

  const renderList = (list: CompanySummary[]) => (
    <ul className='mt-3 divide-y divide-[var(--color-border-default)] rounded-lg border border-default bg-bg-secondary'>
      {list.map((company) => (
        <li key={company.companyId} className='p-4'>
          <div className='flex flex-wrap items-center gap-2'>
            <h3 className='text-body-lg font-medium text-text-primary'>{company.name}</h3>
            {company.owner && (
              <span className='text-caption text-text-tertiary'>owned by {company.owner}</span>
            )}
            {company.categories.map((c) => (
              <CategoryChip key={c} id={c} />
            ))}
          </div>
          <p className='mt-1.5 text-body text-text-secondary'>
            Contacted by {company.apps.length} {company.apps.length === 1 ? 'app' : 'apps'}:{' '}
            {company.apps.map((a) => a.name).join(', ')}
          </p>
        </li>
      ))}
    </ul>
  )

  return (
    <div className='space-y-8'>
      {tracking.length > 0 && (
        <div>
          <h3 className='text-label font-medium uppercase tracking-wider text-text-tertiary'>
            Tracking companies
          </h3>
          {renderList(tracking)}
        </div>
      )}
      {other.length > 0 && (
        <div>
          <h3 className='text-label font-medium uppercase tracking-wider text-text-tertiary'>
            Other services
          </h3>
          {renderList(other)}
        </div>
      )}
    </div>
  )
}
