import { Link } from 'react-router-dom'
import { usePageTitle } from '@/lib/usePageTitle'

export const NotFoundPage = () => {
  usePageTitle('Page not found · Plaintext Privacy Apps')
  return (
    <section className='max-w-xl'>
      <h1 className='text-title-md font-medium text-text-primary'>Page not found</h1>
      <p className='mt-3 text-body-lg text-text-secondary'>
        That page doesn't exist.{' '}
        <Link to='/' className='text-accent underline decoration-dotted'>
          See all tools
        </Link>
      </p>
    </section>
  )
}
