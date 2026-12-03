import { describe, it, expect } from 'vitest'
import { lookupDomain, TRACKER_COUNTS } from '../lib/trackerIndex'
import { analyze } from '../lib/analyze'
import { CATEGORIES } from '../data/categories'
import { COMPANIES } from '../data/trackers'
import ADGUARD from '../data/adguard-trackers.json'
import type { ParsedReport } from '../lib/types'

// examples come from the current AdGuard data, so upstream changes don't break tests
const adguardEntries = Object.entries(ADGUARD.domains) as [string, [number, string]][]
const curatedIds = new Set(COMPANIES.map((c) => c.id))

/** an AdGuard domain whose company isn't one we curate */
const adguardOnly = adguardEntries.find(([domain]) =>
  lookupDomain(domain)?.company.id.startsWith('adguard-')
)

/** an AdGuard domain whose company we also curate, without the domain itself being curated */
const merged = adguardEntries.find(([domain]) => {
  const match = lookupDomain(domain)
  return match?.source === 'adguard' && curatedIds.has(match.company.id)
})

const report = (contacts: ParsedReport['contacts']): ParsedReport => ({
  platform: 'ios',
  contacts,
  access: {},
  dropped: { websiteEntries: 0, browserEntries: 0, noHostname: 0, unreadable: 0 }
})

describe('AdGuard data file', () => {
  it('credits its source and license', () => {
    expect(ADGUARD.source).toMatchObject({
      url: 'https://github.com/AdguardTeam/companiesdb',
      license: 'CC BY-SA 4.0'
    })
    expect(ADGUARD.source.upstreamUpdated).toMatch(/^\d{4}-\d{2}-\d{2}/)
  })

  it('only uses categories this tool knows', () => {
    const used = new Set(Object.values(ADGUARD.domains).map(([, category]) => String(category)))
    for (const category of used) expect(CATEGORIES).toHaveProperty(category)
  })

  it('points every domain at a real company', () => {
    for (const [, [index]] of Object.entries(ADGUARD.domains)) {
      expect(ADGUARD.companies[index as number]).toBeDefined()
    }
  })

  it('is loaded alongside the curated list', () => {
    expect(TRACKER_COUNTS.adguardDomains).toBeGreaterThan(4000)
    expect(TRACKER_COUNTS.curatedDomains).toBeGreaterThan(150)
  })
})

describe('lookupDomain', () => {
  it('finds companies only AdGuard knows', () => {
    expect(adguardOnly).toBeDefined()
    const [domain, [index, category]] = adguardOnly!
    expect(lookupDomain(`sub.${domain}`)).toMatchObject({
      company: { name: ADGUARD.companies[index]![1] },
      category,
      source: 'adguard'
    })
  })

  it('prefers the curated list when both have the same domain', () => {
    expect(lookupDomain('graph.facebook.com')).toMatchObject({
      category: 'social',
      source: 'curated'
    })
  })

  it('keeps the most specific entry from either list', () => {
    expect(lookupDomain('an.facebook.com')).toMatchObject({
      category: 'advertising',
      source: 'curated'
    })
  })

  it('merges a company both lists know into the curated entry', () => {
    expect(merged).toBeDefined()
    const match = lookupDomain(merged![0])!
    const curated = COMPANIES.find((c) => c.id === match.company.id)!
    expect(match.company.name).toBe(curated.name)
    expect(lookupDomain('cloudfront.net')?.company.name).toBe('Amazon Web Services')
  })
})

describe('analyze with the full list', () => {
  it("treats an app's own company as first-party, not a tracker", () => {
    const r = analyze(
      report([{ appId: 'com.spotify.client', domain: 'spclient.spotify.com', hits: 3 }])
    )
    expect(r.apps[0]!.firstParty.map((d) => d.domain)).toEqual(['spclient.spotify.com'])
    expect(r.apps[0]!.thirdParties).toEqual([])
  })

  it('shows one entry per company even when domains come from both lists', () => {
    const company = lookupDomain(merged![0])!.company
    const curatedDomain = Object.keys(COMPANIES.find((c) => c.id === company.id)!.domains)[0]!
    const r = analyze(
      report([
        { appId: 'a.b.app', domain: curatedDomain, hits: 1 },
        { appId: 'a.b.app', domain: merged![0], hits: 1 }
      ])
    )
    const entries = r.apps[0]!.thirdParties.filter((t) => t.companyId === company.id)
    expect(entries).toHaveLength(1)
    expect(entries[0]!.domains).toHaveLength(2)
  })
})
