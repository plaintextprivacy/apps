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
    expect(screen.getByRole('heading', { name: 'Weather Now' })).toBeInTheDocument()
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
    const card = (await screen.findByRole('heading', { name: 'Photo Share' })).closest('li')!
    await user.click(within(card).getByRole('button'))
    expect(within(card).getByText('collect.tinymetrics.example')).toBeInTheDocument()
    expect(within(card).getByText('Contacts')).toBeInTheDocument()
  })

  it('analyses a chosen file', async () => {
    const user = userEvent.setup()
    renderPage()
    const csv = readFileSync(join(process.cwd(), 'src/test/fixtures/pcapdroid.csv'), 'utf-8')
    const file = new File([csv], 'connections.csv', { type: 'text/csv' })
    await user.upload(screen.getByLabelText(/choose a file/i), file)
    expect(await screen.findByRole('heading', { name: 'Your results' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Maps, Bus & Train' })).toBeInTheDocument()
  })

  it('explains a file it cannot read', async () => {
    const user = userEvent.setup()
    renderPage()
    const file = new File(['just some notes'], 'notes.txt', { type: 'text/plain' })
    await user.upload(screen.getByLabelText(/choose a file/i), file)
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't recognise/)
  })
})
