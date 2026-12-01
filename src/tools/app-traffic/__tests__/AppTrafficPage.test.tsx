import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MemoryRouter } from 'react-router-dom'
import { AppTrafficPage } from '../AppTrafficPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AppTrafficPage />
    </MemoryRouter>
  )

describe('AppTrafficPage', () => {
  it('shows results for the sample data and clears them', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: /sample data/i }))

    expect(await screen.findByRole('heading', { name: /sample results/i })).toBeInTheDocument()
    expect(screen.getByText(/of 5 apps contacted tracking companies/)).toHaveTextContent(/^3 of 5/)
    expect(screen.getByText('9 different tracking companies in total')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: /each app/i }).children).toHaveLength(5)
    expect(screen.getByRole('heading', { name: /^Weather Now/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /data brokers guide/i })).toHaveAttribute(
      'href',
      'https://plaintextprivacy.org/guides/data-brokers'
    )

    await user.click(screen.getByRole('tab', { name: 'By company' }))
    expect(screen.getByRole('heading', { name: 'Foursquare' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear results/i }))
    expect(screen.queryByRole('heading', { name: /sample results/i })).not.toBeInTheDocument()
  })

  it('expands an app to show its domains', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: /sample data/i }))
    const toggle = await screen.findByRole('button', { name: /^Photo Share/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAccessibleName('Photo Share 2 tracking companies')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const card = toggle.closest('li')!
    expect(within(card).getByText('collect.tinymetrics.example')).toBeInTheDocument()
    expect(within(card).getByText('Contacts')).toBeInTheDocument()
  })

  it('analyzes a chosen file', async () => {
    const user = userEvent.setup()
    renderPage()
    const csv = readFileSync(join(process.cwd(), 'src/test/fixtures/pcapdroid.csv'), 'utf-8')
    const file = new File([csv], 'connections.csv', { type: 'text/csv' })
    await user.upload(screen.getByLabelText(/choose a file/i), file)
    expect(await screen.findByRole('heading', { name: 'Your results' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /^Maps, Bus & Train/ })).toBeInTheDocument()
  })

  it('explains a file it cannot read', async () => {
    const user = userEvent.setup()
    renderPage()
    const file = new File(['just some notes'], 'notes.txt', { type: 'text/plain' })
    await user.upload(screen.getByLabelText(/choose a file/i), file)
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't recognize/)
  })

  it('lists its sources, even before a file is opened', () => {
    renderPage()
    const sources = screen.getByRole('region', { name: /where this information comes from/i })
    expect(
      within(sources).getAllByRole('link', { name: /about app privacy report/i })[0]
    ).toHaveAttribute('href', 'https://support.apple.com/102188')
    expect(within(sources).getByRole('link', { name: /^pcapdroid$/i })).toBeInTheDocument()
    expect(within(sources).getByText(/App files \(APKs\)/)).toBeInTheDocument()
  })

  it('has keyboard-operable tabs with labelled panels', async () => {
    const user = userEvent.setup()
    renderPage()
    const iphone = screen.getByRole('tab', { name: 'iPhone' })
    expect(iphone).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Android' })).toHaveAttribute('tabindex', '-1')
    iphone.focus()
    await user.keyboard('{ArrowRight}')
    const android = screen.getByRole('tab', { name: 'Android' })
    expect(android).toHaveFocus()
    expect(android).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Android' })).toHaveTextContent(/PCAPdroid/)
  })

  it('moves focus to the results heading and announces errors', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: /sample data/i }))
    expect(await screen.findByRole('heading', { name: /sample results/i })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: /clear results/i }))
    await user.upload(
      screen.getByLabelText(/choose a file/i),
      new File(['nope'], 'x.txt', { type: 'text/plain' })
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't recognize/)
  })
})
