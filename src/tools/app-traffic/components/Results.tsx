import { useState } from 'react'
import { Tabs } from '@/components/Tabs'
import { CATEGORIES } from '../data/categories'
import type { AnalysisResult } from '../lib/types'
import { AppCard } from './AppCard'
import { CategoryChip } from './CategoryChip'
import { CompanyList } from './CompanyList'
import { GuideLinks } from './GuideLinks'
import { ResultsSummary } from './ResultsSummary'

type View = 'apps' | 'companies'

const plural = (n: number, one: string, many: string) =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`

export const Results = ({ result, isSample }: { result: AnalysisResult; isSample: boolean }) => {
  const [view, setView] = useState<View>('apps')
  const { dropped } = result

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
          tabIndex={-1}
          className='scroll-mt-28 text-heading-md font-medium text-text-primary focus:outline-none'
        >
          {isSample ? 'Sample results (made-up apps)' : 'Your results'}
        </h2>
        <div className='mt-4'>
          <ResultsSummary result={result} />
        </div>
        <p className='mt-3 text-caption text-text-tertiary'>
          {result.platform === 'ios'
            ? 'From your iPhone App Privacy Report. Timestamps were discarded.'
            : 'From your PCAPdroid export. IP addresses, ports and timestamps were discarded.'}
          {droppedNotes.length > 0 && ` Also left out: ${droppedNotes.join(', ')}.`}
        </p>
      </section>

      <section aria-label='Results'>
        <Tabs
          label='Group results'
          items={[
            { id: 'apps', label: 'By app' },
            { id: 'companies', label: 'By company' }
          ]}
          selected={view}
          onSelect={setView}
          panelClassName='mt-4'
          panelFocusable={false}
        >
          {view === 'apps' ? (
            <ul className='space-y-3'>
              {result.apps.map((app) => (
                <AppCard key={app.id} app={app} platform={result.platform} />
              ))}
            </ul>
          ) : (
            <CompanyList companies={result.companies} />
          )}
        </Tabs>
      </section>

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

      <GuideLinks result={result} />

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
