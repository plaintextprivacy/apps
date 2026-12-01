import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { analyze, lookupDomain } from '../lib/analyze'
import { analyzeInput } from '../lib/analyzeInput'
import { parseReport } from '../lib/parseReport'
import { pickGuides } from '../components/GuideLinks'
import { COMPANIES } from '../data/trackers'
import { CATEGORIES } from '../data/categories'
import type { ParsedReport } from '../lib/types'

const sampleIos = readFileSync(
  join(__dirname, '../sample/sample-app-privacy-report.ndjson'),
  'utf-8'
)
const result = analyze(parseReport(sampleIos))
const app = (id: string) => result.apps.find((a) => a.id === id)!

const report = (contacts: ParsedReport['contacts']): ParsedReport => ({
  platform: 'android',
  contacts,
  access: {},
  dropped: { websiteEntries: 0, browserEntries: 0, noHostname: 0, unreadable: 0 }
})

describe('tracker data', () => {
  it('has no domain listed twice', () => {
    const all = COMPANIES.flatMap((c) => Object.keys(c.domains))
    expect(all.length).toBe(new Set(all).size)
  })

  it('only uses known categories and unique ids', () => {
    for (const c of COMPANIES) {
      for (const category of Object.values(c.domains)) expect(CATEGORIES[category]).toBeDefined()
    }
    expect(new Set(COMPANIES.map((c) => c.id)).size).toBe(COMPANIES.length)
  })

  it('prefers the most specific match', () => {
    expect(lookupDomain('an.facebook.com')?.category).toBe('advertising')
    expect(lookupDomain('graph.facebook.com')?.category).toBe('social')
    expect(lookupDomain('www.facebook.com')?.category).toBe('social')
    expect(lookupDomain('notfacebook.com')).toBeUndefined()
  })
})

describe('analyze (sample report)', () => {
  it('lists apps with the most trackers first', () => {
    expect(result.apps.map((a) => [a.name, a.trackerCount])).toEqual([
      ['Coffee Rewards', 5],
      ['Weather Now', 5],
      ['Photo Share', 2],
      ['Bus Times', 0],
      ['Notes', 0]
    ])
  })

  it('groups domains by company and category', () => {
    const weather = app('com.example.weather-now')
    const names = weather.thirdParties.map((t) => t.name)
    expect(names).toEqual(
      expect.arrayContaining(['Google', 'AppLovin', 'Criteo', 'Foursquare', 'Mapbox'])
    )
    expect(weather.thirdParties.find((t) => t.name === 'Foursquare')!.level).toBe('critical')
    expect(weather.trackerCount).toBe(5)
  })

  it("treats the app's own domains as first-party", () => {
    expect(app('com.example.weather-now').firstParty.map((d) => d.domain)).toEqual([
      'tiles.weathernow.example',
      'api.weathernow.example'
    ])
  })

  it('uses the owner the iPhone names for uncataloged domains', () => {
    const tiny = app('com.example.photo-share').thirdParties.find(
      (t) => t.name === 'Tiny Metrics Ltd'
    )
    expect(tiny?.categories).toEqual(['unclassified'])
    expect(app('com.example.photo-share').trackerCount).toBe(2)
  })

  it('keeps unknown domains separate rather than guessing', () => {
    expect(app('com.example.photo-share').unrecognized.map((d) => d.domain)).toEqual([
      'edge-17.cdnpartner.example'
    ])
  })

  it('counts crash reporting as a service, not a tracker', () => {
    const bus = app('com.example.bus-times')
    expect(bus.thirdParties.map((t) => t.name)).toEqual(['Sentry'])
    expect(bus.trackerCount).toBe(0)
  })

  it('counts infrastructure as a service, not a tracker', () => {
    const notes = app('com.example.notes')
    expect(notes.thirdParties[0]!.name).toBe('Apple')
    expect(notes.trackerCount).toBe(0)
  })

  it('includes sensor access and totals', () => {
    expect(app('com.example.coffee-rewards').access).toEqual(['camera', 'location'])
    expect(result.totals).toEqual({ apps: 5, appsWithTrackers: 3, trackingCompanies: 9 })
    expect(result.companies[0]!.apps.length).toBeGreaterThanOrEqual(2)
  })
})

describe('analyze (rules)', () => {
  it("counts a platform's own app talking to itself as first-party", () => {
    const r = analyze(
      report([{ appId: 'com.instagram.android', domain: 'graph.instagram.com', hits: 1 }])
    )
    expect(r.apps[0]!.name).toBe('Instagram')
    expect(r.apps[0]!.thirdParties).toEqual([])
    expect(r.apps[0]!.firstParty).toHaveLength(1)
  })

  it('names unknown apps from their ID', () => {
    const r = analyze(
      report([{ appId: 'com.example.coffee-rewards', domain: 'sentry.io', hits: 2 }])
    )
    expect(r.apps[0]!.name).toBe('Coffee Rewards')
  })

  it('sums repeated contacts to the same domain', () => {
    const r = analyze(
      report([
        { appId: 'a.b.app', domain: 'sdk.foursquare.com', hits: 1 },
        { appId: 'a.b.app', domain: 'sdk.foursquare.com', hits: 1 }
      ])
    )
    expect(r.apps[0]!.thirdParties[0]!.domains).toEqual([{ domain: 'sdk.foursquare.com', hits: 2 }])
  })
})

describe('pickGuides', () => {
  it('suggests guides that match the results', () => {
    expect(pickGuides(result).map((g) => g.slug)).toEqual([
      'iphone',
      'social-media',
      'de-google',
      'data-brokers',
      'app-alternatives'
    ])
  })
})

describe('analyzeInput', () => {
  it('returns a friendly error instead of throwing', async () => {
    const response = await analyzeInput({ text: 'hello' })
    expect(response.ok).toBe(false)
    if (!response.ok) expect(response.error).toMatch(/couldn't recognize/)
  })

  it('refuses very large files before reading them', async () => {
    const big = {
      size: 60 * 1024 * 1024,
      text: () => Promise.reject(new Error('read'))
    } as unknown as File
    const response = await analyzeInput({ file: big })
    expect(response.ok).toBe(false)
    if (!response.ok) expect(response.error).toMatch(/50 MB/)
  })
})

describe('analyze (hostile input)', () => {
  it.each(['constructor', 'toString', '__proto__', 'hasOwnProperty'])(
    'treats an app called %s like any other app',
    (id) => {
      const r = analyze({
        ...report([{ appId: id, domain: 'sdk.radar.io', hits: 1 }]),
        platform: 'ios'
      })
      const app = r.apps.find((a) => a.id === id)!
      expect(app.access).toEqual([])
      expect(app.name).not.toBe('Object')
      expect(app.thirdParties.map((t) => t.name)).toEqual(['Radar'])
      expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    }
  )
})
