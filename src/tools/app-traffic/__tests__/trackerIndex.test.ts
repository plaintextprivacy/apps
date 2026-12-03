import { describe, it, expect } from 'vitest'
import { lookupDomain, TRACKER_COUNTS } from '../lib/trackerIndex'
import { analyze } from '../lib/analyze'
import { CATEGORIES } from '../data/categories'
import ADGUARD from '../data/adguard-trackers.json'
import type { ParsedReport } from '../lib/types'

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
    expect(lookupDomain('mc.yandex.ru')).toMatchObject({
      company: { name: 'Yandex' },
      category: 'analytics',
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
    expect(lookupDomain('fbsbx.com')).toMatchObject({
      company: { id: 'meta', name: 'Meta' },
      source: 'adguard'
    })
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
    const r = analyze(
      report([
        { appId: 'a.b.app', domain: 'graph.facebook.com', hits: 1 },
        { appId: 'a.b.app', domain: 'staticxx.fbsbx.com', hits: 1 }
      ])
    )
    expect(r.apps[0]!.thirdParties.map((t) => t.name)).toEqual(['Meta'])
    expect(r.apps[0]!.thirdParties[0]!.domains).toHaveLength(2)
  })
})
