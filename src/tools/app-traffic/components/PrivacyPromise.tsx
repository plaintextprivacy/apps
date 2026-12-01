import { EyeOff, Lock, Trash2, WifiOff } from 'lucide-react'

const POINTS = [
  {
    icon: Lock,
    title: 'Read by your browser, not our server',
    body: "The file is opened on your device. It's never uploaded, and the site's security policy blocks it from making any network requests at all."
  },
  {
    icon: EyeOff,
    title: 'Only what the analysis needs',
    body: 'Websites you visited, browser activity and every timestamp are thrown away as the file is read.'
  },
  {
    icon: Trash2,
    title: 'Nothing is saved',
    body: 'Results live in this tab only. Clear them, or close the tab, and they are gone.'
  },
  {
    icon: WifiOff,
    title: 'Check it yourself',
    body: 'Once this page has loaded, turn on airplane mode and then add your file. It still works.'
  }
]

export const PrivacyPromise = () => (
  <section
    aria-labelledby='privacy-heading'
    className='rounded-lg border border-default bg-bg-secondary p-5'
  >
    <h2 id='privacy-heading' className='text-heading-sm font-medium text-text-primary'>
      Your file never leaves your device
    </h2>
    <ul className='mt-4 grid gap-4 sm:grid-cols-2'>
      {POINTS.map(({ icon: Icon, title, body }) => (
        <li key={title} className='flex gap-3'>
          <Icon size={17} className='mt-0.5 shrink-0 text-accent' aria-hidden='true' />
          <div>
            <p className='text-body-md font-medium text-text-primary'>{title}</p>
            <p className='mt-1 text-body text-text-secondary'>{body}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
)
