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
  <ul className='mt-1 space-y-0.5'>
    {domains.map((d) => (
      <li key={d.domain} className='flex items-baseline justify-between gap-3 text-caption'>
        <span className='break-all font-mono text-text-secondary'>{d.domain}</span>
        <span className='shrink-0 text-text-tertiary'>{hitsLabel(d.hits, platform)}</span>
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
      <button
        type='button'
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className='flex w-full items-start gap-3 p-4 text-left'
      >
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
            <h3 className='text-body-lg font-medium text-text-primary'>{app.name}</h3>
            <span
              className={`text-label ${app.trackerCount > 0 ? LEVEL_TEXT[app.level] : 'text-text-tertiary'}`}
            >
              {summary}
            </span>
          </div>
          <p className='mt-0.5 break-all font-mono text-micro text-text-tertiary'>{app.id}</p>
          {tracking.length > 0 && (
            <ul className='mt-3 flex flex-wrap gap-1.5' aria-label='Tracking companies'>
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
        <ChevronDown
          size={18}
          aria-hidden='true'
          className={`mt-1 shrink-0 text-text-tertiary transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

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
              <h4 className='text-label font-medium text-text-primary'>Not recognised yet</h4>
              <p className='mt-0.5 text-caption text-text-tertiary'>
                Could be the app's own servers or a service we haven't catalogued.
              </p>
              <DomainList domains={app.unrecognized} platform={platform} />
            </div>
          )}
        </div>
      )}
    </li>
  )
}
