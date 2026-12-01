import { useState } from 'react'

type Tab = 'iphone' | 'android'

const STEPS: Record<Tab, { intro: string; steps: string[]; note: string }> = {
  iphone: {
    intro: "Your iPhone can log which domains each app contacts. It's off by default.",
    steps: [
      'Open `Settings` → `Privacy & Security` → `App Privacy Report`, and tap **Turn On App Privacy Report**.',
      'Use your phone normally for a few days. The report covers the last 7 days.',
      'Come back to the same screen, scroll to the bottom and tap **Save App Privacy Report**.',
      'Save it to Files. You can open this page on your iPhone and choose the file from there, or move it to a computer.'
    ],
    note: 'The report is kept on your phone. You choose if and where to save a copy.'
  },
  android: {
    intro:
      "Android doesn't have a built-in report, so this uses PCAPdroid: a free, open-source app that records which servers your apps connect to. It doesn't need root.",
    steps: [
      'Install **PCAPdroid** from F-Droid or Google Play.',
      'Tap **Start** and allow the VPN request. PCAPdroid uses a VPN that runs on your phone to watch connections, so nothing goes to an outside server.',
      'Use the apps you want to check for a while, then tap **Stop**.',
      'Open the **Connections** tab, then the ⋮ menu → **Save as CSV**.'
    ],
    note: "PCAPdroid only sees connections while it's running, so results cover what you did during the capture."
  }
}

/** renders `code` and **bold** in the short step strings above */
const renderInline = (text: string) =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    if (part.startsWith('**'))
      return (
        <strong key={i} className='font-medium text-text-primary'>
          {part.slice(2, -2)}
        </strong>
      )
    return part
  })

export const GetYourFile = () => {
  const [tab, setTab] = useState<Tab>('iphone')
  const content = STEPS[tab]

  return (
    <section aria-labelledby='get-file-heading'>
      <h2 id='get-file-heading' className='text-heading-md font-medium text-text-primary'>
        1. Get your file
      </h2>
      <div
        role='tablist'
        aria-label='Phone type'
        className='mt-4 inline-flex rounded-md border border-default p-0.5'
      >
        {(['iphone', 'android'] as const).map((id) => (
          <button
            key={id}
            role='tab'
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
            className={`rounded-sm px-4 py-1.5 text-label font-medium transition-colors ${
              tab === id
                ? 'bg-bg-elevated text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {id === 'iphone' ? 'iPhone' : 'Android'}
          </button>
        ))}
      </div>
      <div
        role='tabpanel'
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className='mt-4 max-w-[700px]'
      >
        <p className='text-body-md text-text-secondary'>{content.intro}</p>
        <ol className='mt-3 space-y-2'>
          {content.steps.map((step, i) => (
            <li key={i} className='flex gap-3 text-body-md text-text-secondary'>
              <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-bg-elevated text-micro font-medium text-text-primary'>
                {i + 1}
              </span>
              <span>{renderInline(step)}</span>
            </li>
          ))}
        </ol>
        <p className='mt-3 text-label text-text-tertiary'>{content.note}</p>
      </div>
    </section>
  )
}
