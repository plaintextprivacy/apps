import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { MAIN_SITE } from '@/tools/app-traffic/data/guides'

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className='flex min-h-screen flex-col'>
    <a
      href='#main'
      className='sr-only focus:not-sr-only focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-bg-elevated focus:px-3 focus:py-2'
    >
      Skip to main content
    </a>
    <header className='sticky top-0 z-40 border-b border-default bg-[#09090b]'>
      <div className='mx-auto flex h-12 max-w-5xl items-center gap-3 px-6'>
        <Link to='/' aria-label='Plaintext Privacy Apps home' className='flex items-center gap-2'>
          <span className='text-title-sm font-medium text-text-primary'>Plaintext</span>
          <span className='text-title-sm font-medium text-text-elevated'>Privacy</span>
          <span className='ml-1 rounded-sm border border-default px-1.5 py-0.5 text-caption font-medium uppercase tracking-wider text-text-secondary'>
            Apps
          </span>
        </Link>
        <nav className='ml-auto'>
          <a
            href={`${MAIN_SITE}/guides`}
            className='flex items-center gap-1.5 whitespace-nowrap text-label text-text-secondary transition-colors hover:text-accent'
          >
            <span className='hidden sm:inline'>Privacy guides</span>
            <span className='sm:hidden'>Guides</span>
            <ExternalLink size={13} aria-hidden='true' />
          </a>
        </nav>
      </div>
    </header>

    <main id='main' className='mx-auto w-full max-w-5xl flex-1 px-6 py-10'>
      {children}
    </main>

    <footer className='border-t border-default'>
      <div className='mx-auto flex max-w-5xl flex-col gap-2 px-6 py-6 text-caption text-text-tertiary sm:flex-row sm:items-center sm:justify-between'>
        <p>These tools run in your browser. No uploads, no cookies, no analytics.</p>
        <p>
          A{' '}
          <a
            href={MAIN_SITE}
            className='text-text-secondary underline decoration-dotted hover:text-accent'
          >
            Plaintext Privacy
          </a>{' '}
          project
        </p>
      </div>
    </footer>
  </div>
)
