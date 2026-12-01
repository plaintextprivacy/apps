import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { isTrackingCategory } from '../data/categories'
import type { AppResult, DomainHit, Platform } from '../lib/types'
import { CategoryChip, LEVEL_TEXT, levelChipClass } from './CategoryChip'

const ACCESS_LABELS: Record<string, string> = {
  location: 'Location',
  camera: 'Camera',
  microphone: 'Microphone',
  photos: 'Photos',
  contacts: 'Contacts',
  mediaLibrary: 'Media library',
  screenRecording: 'Screen recording'
}

const accessLabel = (id: string) =>
  ACCESS_LABELS[id] ?? id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^\w/, (c) => c.toUpperCase())

export const hitsLabel = (hits: number, platform: Platform) =>
  platform === 'ios'
    ? `${hits.toLocaleString()} ${hits === 1 ? 'contact' : 'contacts'}`
    : `${hits.toLocaleString()} ${hits === 1 ? 'connection' : 'connections'}`

const DomainList = ({ domains, platform }: { domains: DomainHit[]; platform: Platform }) => (
  <ul className='mt-1.5 space-y-1 border-l border-default pl-3'>
    {domains.map((d) => (
      <li key={d.domain} className='flex flex-wrap items-baseline gap-x-2 text-caption'>
        <span className='break-all font-mono text-text-secondary'>{d.domain}</span>
        <span className='text-text-tertiary'>· {hitsLabel(d.hits, platform)}</span>
      </li>
    ))}
  </ul>
)

export const AppCard = ({ app, platform }: { app: AppResult; platform: Platform }) => {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const tracking = app.thirdParties.filter((tp) => tp.categories.some(isTrackingCategory))
  const other = app.thirdParties.filter((tp) => !tp.categories.some(isTrackingCategory))

  const summary =
    app.trackerCount > 0
      ? `${app.trackerCount} tracking ${app.trackerCount === 1 ? 'company' : 'companies'}`
      : app.thirdParties.length + app.firstParty.length + app.unrecognized.length === 0
        ? 'No network activity in this report'
        : 'No known trackers'

  return (
    <li className='rounded-lg border border-default bg-bg-secondary'>
      {/* Accordion pattern: the heading holds the button, so screen readers get a
          real heading and a short button name. The button's ::after stretches
          over the whole header so any part of it can be clicked */}
      <div className='relative p-4'>
        <h3 className='text-body-lg font-medium text-text-primary'>
          <button
            type='button'
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="flex w-full items-start gap-3 text-left after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--color-accent)]"
          >
            <span className='flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1'>
              <span>{app.name}</span>
              <span
                className={`text-label font-normal ${app.trackerCount > 0 ? LEVEL_TEXT[app.level] : 'text-text-tertiary'}`}
              >
                {summary}
              </span>
            </span>
            <ChevronDown
              size={18}
              aria-hidden='true'
              className={`mt-1 shrink-0 text-text-tertiary transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            />
          </button>
        </h3>
        <p className='mt-0.5 break-all pr-8 font-mono text-micro text-text-tertiary'>{app.id}</p>
        {tracking.length > 0 && (
          <ul
            className='mt-3 flex flex-wrap gap-1.5 pr-8'
            aria-label={`Tracking companies for ${app.name}`}
          >
            {tracking.map((tp) => (
              <li
                key={tp.companyId}
                className={`rounded-sm border px-2 py-0.5 text-caption font-medium ${levelChipClass(tp.level)}`}
              >
                {tp.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {open && (
        <div id={panelId} className='space-y-5 border-t border-default px-4 pb-4 pt-4'>
          {app.access.length > 0 && (
            <div>
              <h4 className='text-label font-medium text-text-primary'>
                Data and sensors it accessed
              </h4>
              <ul className='mt-2 flex flex-wrap gap-1.5'>
                {app.access.map((a) => (
                  <li
                    key={a}
                    className='rounded-sm bg-bg-elevated px-2 py-0.5 text-caption text-text-secondary'
                  >
                    {accessLabel(a)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {[
            { title: 'Tracking companies', list: tracking },
            { title: 'Other services', list: other }
          ].map(
            ({ title, list }) =>
              list.length > 0 && (
                <div key={title}>
                  <h4 className='text-label font-medium text-text-primary'>{title}</h4>
                  <ul className='mt-2 space-y-3'>
                    {list.map((tp) => (
                      <li key={tp.companyId}>
                        <div className='flex flex-wrap items-center gap-2'>
                          <span className='text-body-md text-text-primary'>{tp.name}</span>
                          {tp.owner && (
                            <span className='text-caption text-text-tertiary'>
                              owned by {tp.owner}
                            </span>
                          )}
                          {tp.categories.map((c) => (
                            <CategoryChip key={c} id={c} />
                          ))}
                        </div>
                        <DomainList domains={tp.domains} platform={platform} />
                      </li>
                    ))}
                  </ul>
                </div>
              )
          )}

          {app.firstParty.length > 0 && (
            <div>
              <h4 className='text-label font-medium text-text-primary'>
                The app's own servers (best guess)
              </h4>
              <DomainList domains={app.firstParty} platform={platform} />
            </div>
          )}

          {app.unrecognized.length > 0 && (
            <div>
              <h4 className='text-label font-medium text-text-primary'>Not recognized yet</h4>
              <p className='mt-0.5 text-caption text-text-tertiary'>
                Could be the app's own servers or a service we haven't cataloged.
              </p>
              <DomainList domains={app.unrecognized} platform={platform} />
            </div>
          )}
        </div>
      )}
    </li>
  )
}
