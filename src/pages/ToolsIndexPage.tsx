import { Link } from 'react-router-dom'
import { ArrowRight, RadioTower, ShieldCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { usePageTitle } from '@/lib/usePageTitle'

interface Tool {
  path: string
  title: string
  description: string
  icon: LucideIcon
  status?: string
}

/** add new tools here; each one gets its own route in App.tsx */
const TOOLS: Tool[] = [
  {
    path: '/app-traffic',
    title: 'Who are your apps talking to?',
    description:
      "Load your iPhone's App Privacy Report or an Android PCAPdroid export to see which companies your apps contact, and what kind of companies they are.",
    icon: RadioTower,
    status: 'Beta'
  }
]

export const ToolsIndexPage = () => {
  usePageTitle('Plaintext Privacy Apps')

  return (
    <>
      <section className='max-w-2xl'>
        <h1 className='text-title-lg font-medium text-text-primary sm:text-display-sm'>
          Privacy tools that keep your data <span className='text-gradient'>on your device</span>
        </h1>
        <p className='mt-4 text-body-lg text-text-secondary'>
          Small tools from Plaintext Privacy. Everything runs in your browser: files you open here
          are never uploaded, and this site can't send them anywhere even if it tried.
        </p>
        <p className='mt-3 flex items-center gap-2 text-label text-text-tertiary'>
          <ShieldCheck size={15} className='text-accent' aria-hidden='true' />
          No accounts, cookies or analytics
        </p>
      </section>

      <section aria-labelledby='tools-heading' className='mt-12'>
        <h2
          id='tools-heading'
          className='text-label font-medium uppercase tracking-wider text-text-tertiary'
        >
          Tools
        </h2>
        <ul className='mt-4 grid gap-4 sm:grid-cols-2'>
          {TOOLS.map((tool) => (
            <li key={tool.path}>
              <Link
                to={tool.path}
                className='group flex h-full flex-col rounded-lg border border-default bg-bg-secondary p-5 transition-colors hover:border-[var(--color-accent)]'
              >
                <div className='flex items-center gap-3'>
                  <span className='flex h-9 w-9 items-center justify-center rounded-md bg-accent-muted text-accent'>
                    <tool.icon size={18} aria-hidden='true' />
                  </span>
                  {tool.status && (
                    <span className='rounded-sm border border-default px-1.5 py-0.5 text-micro uppercase tracking-wider text-text-secondary'>
                      {tool.status}
                    </span>
                  )}
                </div>
                <h3 className='mt-4 text-heading-sm font-medium text-text-primary'>{tool.title}</h3>
                <p className='mt-2 flex-1 text-body text-text-secondary'>{tool.description}</p>
                <span className='mt-4 flex items-center gap-1.5 text-label font-medium text-accent'>
                  Open tool
                  <ArrowRight
                    size={14}
                    className='transition-transform group-hover:translate-x-0.5'
                    aria-hidden='true'
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
