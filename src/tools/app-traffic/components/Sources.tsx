import { ArrowUpRight, Minus } from 'lucide-react'
import { NOT_USED, REPO_URL, SOURCE_ROWS, TRACKER_LIST_REVIEWED } from '../data/sources'
import ADGUARD_META from '../data/adguard-trackers.meta.json'

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

const linkClass =
  'inline-flex items-center gap-0.5 text-label text-text-secondary underline decoration-dotted underline-offset-2 transition-colors hover:text-accent'

export const Sources = () => (
  <section aria-labelledby='sources-heading' className='border-t border-default pt-10'>
    <h2 id='sources-heading' className='text-heading-md font-medium text-text-primary'>
      Where this information comes from
    </h2>

    <div className='mt-5 overflow-hidden rounded-lg border border-default'>
      <div
        aria-hidden='true'
        className='hidden grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 border-b border-default bg-bg-tertiary px-5 py-2.5 text-caption font-medium uppercase tracking-wider text-text-tertiary md:grid'
      >
        <span>What you see</span>
        <span>Where it comes from</span>
      </div>
      <dl className='divide-y divide-[var(--color-border-default)]'>
        {SOURCE_ROWS.map((row) => (
          <div
            key={row.shows}
            className='grid gap-1.5 px-5 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6'
          >
            <dt className='text-body-md font-medium text-text-primary'>{row.shows}</dt>
            <dd>
              <p className='text-body-md text-text-secondary'>{row.source}</p>
              {row.links.length > 0 && (
                <ul className='mt-1.5 flex flex-wrap gap-x-4 gap-y-1'>
                  {row.links.map((link) => (
                    <li key={link.url}>
                      <a href={link.url} className={linkClass}>
                        {link.label}
                        <ArrowUpRight size={13} aria-hidden='true' />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>

    <h3 className='mt-8 text-body-lg font-medium text-text-primary'>Not used</h3>
    <ul className='mt-3 space-y-2'>
      {NOT_USED.map((item) => (
        <li key={item} className='flex gap-2.5 text-body-md text-text-secondary'>
          <Minus size={16} className='mt-0.5 shrink-0 text-text-tertiary' aria-hidden='true' />
          {item}
        </li>
      ))}
    </ul>

    <p className='mt-8 text-caption text-text-tertiary'>
      Our list last reviewed {formatDate(TRACKER_LIST_REVIEWED)}. AdGuard data from{' '}
      {formatDate(ADGUARD_META.upstreamUpdated.slice(0, 10))}, used under{' '}
      <a
        href='https://creativecommons.org/licenses/by-sa/4.0/'
        className='text-text-secondary underline decoration-dotted hover:text-accent'
      >
        CC BY-SA 4.0
      </a>{' '}
      with categories adapted to this tool. Spotted a mistake or a missing company?{' '}
      <a
        href={`${REPO_URL}/issues`}
        className='text-text-secondary underline decoration-dotted hover:text-accent'
      >
        Open an issue
      </a>
      .
    </p>
  </section>
)
