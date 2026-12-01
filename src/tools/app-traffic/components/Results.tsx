import { useState } from 'react'
import { CATEGORIES } from '../data/categories'
import type { AnalysisResult } from '../lib/types'
import { AppCard } from './AppCard'
import { CategoryChip } from './CategoryChip'
import { CompanyList } from './CompanyList'
import { GuideLinks } from './GuideLinks'

type View = 'apps' | 'companies'

const Stat = ({ value, label }: { value: number; label: string }) => (
  <div className='rounded-lg border border-default bg-bg-secondary p-3 sm:p-4'>
    <p className='text-title-sm font-medium text-text-primary sm:text-title-md'>
      {value.toLocaleString()}
    </p>
    <p className='mt-0.5 text-caption text-text-secondary sm:text-label'>{label}</p>
  </div>
)

const plural = (n: number, one: string, many: string) =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`

export const Results = ({ result, isSample }: { result: AnalysisResult; isSample: boolean }) => {
  const [view, setView] = useState<View>('apps')
  const { totals, dropped } = result

  const droppedNotes = [
    dropped.browserEntries > 0 &&
      plural(dropped.browserEntries, 'browser entry', 'browser entries'),
    dropped.websiteEntries > 0 &&
      plural(dropped.websiteEntries, 'in-app website entry', 'in-app website entries'),
    dropped.noHostname > 0 &&
      plural(dropped.noHostname, 'connection with no hostname', 'connections with no hostname'),
    dropped.unreadable > 0 && plural(dropped.unreadable, 'unreadable line', 'unreadable lines')
  ].filter(Boolean)

  return (
    <div className='space-y-10'>
      <section aria-labelledby='results-heading'>
        <h2
          id='results-heading'
          className='scroll-mt-28 text-heading-md font-medium text-text-primary'
        >
          {isSample ? 'Sample results (made-up apps)' : 'Your results'}
        </h2>
        <div className='mt-4 grid grid-cols-3 gap-2 sm:gap-3'>
          <Stat value={totals.apps} label='apps in the report' />
          <Stat value={totals.appsWithTrackers} label='contacted tracking companies' />
          <Stat value={totals.trackingCompanies} label='different tracking companies' />
        </div>
        <p className='mt-3 text-caption text-text-tertiary'>
          {result.platform === 'ios'
            ? 'From your iPhone App Privacy Report. Timestamps were discarded.'
            : 'From your PCAPdroid export. IP addresses, ports and timestamps were discarded.'}
          {droppedNotes.length > 0 && ` Also left out: ${droppedNotes.join(', ')}.`}
        </p>
      </section>

      <section aria-label='Results'>
        <div
          role='tablist'
          aria-label='Group results'
          className='inline-flex rounded-md border border-default p-0.5'
        >
          {(
            [
              ['apps', 'By app'],
              ['companies', 'By company']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role='tab'
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`rounded-sm px-4 py-1.5 text-label font-medium transition-colors ${
                view === id
                  ? 'bg-bg-elevated text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className='mt-4' role='tabpanel'>
          {view === 'apps' ? (
            <ul className='space-y-3'>
              {result.apps.map((app) => (
                <AppCard key={app.id} app={app} platform={result.platform} />
              ))}
            </ul>
          ) : (
            <CompanyList companies={result.companies} />
          )}
        </div>
      </section>

      <GuideLinks result={result} />

      <section aria-labelledby='legend-heading'>
        <h2 id='legend-heading' className='text-heading-md font-medium text-text-primary'>
          What the labels mean
        </h2>
        <dl className='mt-4 grid gap-3 sm:grid-cols-2'>
          {Object.values(CATEGORIES).map((c) => (
            <div key={c.id}>
              <dt>
                <CategoryChip id={c.id} />
              </dt>
              <dd className='mt-1 text-body text-text-secondary'>{c.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-labelledby='limits-heading'
        className='rounded-lg border border-default bg-bg-secondary p-5'
      >
        <h2 id='limits-heading' className='text-heading-sm font-medium text-text-primary'>
          What this can't tell you
        </h2>
        <ul className='mt-3 list-disc space-y-1.5 pl-5 text-body text-text-secondary'>
          <li>
            <strong className='font-medium text-text-primary'>What was sent.</strong> These files
            show which servers an app contacted, not the data inside. Contacting a company doesn't
            prove personal data went to it.
          </li>
          <li>
            <strong className='font-medium text-text-primary'>Sharing between servers.</strong> Many
            companies pass data to partners from their own servers. That never shows up on your
            phone.
          </li>
          <li>
            <strong className='font-medium text-text-primary'>Every company.</strong> Our list is
            still growing, and some trackers hide behind the app's own domain.
          </li>
        </ul>
      </section>
    </div>
  )
}
