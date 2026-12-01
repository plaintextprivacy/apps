import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseCsvLine } from '../lib/csv'
import { domainSuffixes, normalizeHost, registrableDomain } from '../lib/domain'
import { parseIosReport } from '../lib/parseIos'
import { parsePcapdroidCsv } from '../lib/parsePcapdroid'
import { parseReport } from '../lib/parseReport'
import { ReportError } from '../lib/types'

const sampleIos = readFileSync(
  join(__dirname, '../sample/sample-app-privacy-report.ndjson'),
  'utf-8'
)
const samplePcap = readFileSync(join(process.cwd(), 'src/test/fixtures/pcapdroid.csv'), 'utf-8')

describe('normalizeHost', () => {
  it.each([
    ['Graph.Facebook.com.', 'graph.facebook.com'],
    ['https://api.example.com:443/v1?x=1', 'api.example.com'],
    ['  sdk.radar.io  ', 'sdk.radar.io']
  ])('%s → %s', (raw, expected) => expect(normalizeHost(raw)).toBe(expected))

  it.each([
    '',
    '142.250.72.142',
    '[2001:db8::1]',
    '2001:db8::1',
    'localhost',
    'not a host',
    null,
    42
  ])('rejects %s', (raw) => expect(normalizeHost(raw)).toBeNull())
})

describe('domain helpers', () => {
  it('finds the registrable domain', () => {
    expect(registrableDomain('a.b.example.com')).toBe('example.com')
    expect(registrableDomain('api.shop.example.co.uk')).toBe('example.co.uk')
    expect(registrableDomain('example.com')).toBe('example.com')
  })

  it('lists suffixes from most to least specific', () => {
    expect(domainSuffixes('a.b.example.com')).toEqual([
      'a.b.example.com',
      'b.example.com',
      'example.com'
    ])
  })
})

describe('parseCsvLine', () => {
  it('handles quoted fields and escaped quotes', () => {
    expect(parseCsvLine('a,"b, c","say ""hi""",')).toEqual(['a', 'b, c', 'say "hi"', ''])
  })
})

describe('parseIosReport', () => {
  const report = parseIosReport(sampleIos)

  it('reads network activity and access records', () => {
    expect(report.platform).toBe('ios')
    expect(report.contacts.some((c) => c.domain === 'api.radar.io' && c.hits === 88)).toBe(true)
    expect(report.access['com.example.photo-share']).toEqual(['camera', 'contacts', 'photos'])
  })

  it('keeps the domain owner the iPhone reports', () => {
    const owner = report.contacts.find((c) => c.domain === 'collect.tinymetrics.example')?.ownerHint
    expect(owner).toBe('Tiny Metrics Ltd')
  })

  it('drops browser activity and websites visited inside apps', () => {
    expect(report.dropped.browserEntries).toBe(2)
    expect(report.dropped.websiteEntries).toBe(1)
    expect(report.contacts.map((c) => c.appId)).not.toContain('com.apple.mobilesafari')
  })

  it('keeps no timestamps or visited websites', () => {
    const kept = JSON.stringify(report)
    expect(kept).not.toMatch(/2026-11-20/)
    expect(kept).not.toMatch(/timeStamp/i)
    expect(kept).not.toContain('newsdaily')
    expect(kept).not.toContain('recipes')
  })

  it('counts unreadable lines instead of failing', () => {
    const r = parseIosReport(`not json\n${sampleIos.split('\n')[0]}\n[1,2]`)
    expect(r.dropped.unreadable).toBe(2)
    expect(r.contacts).toHaveLength(1)
  })

  it('rejects JSON that is not an App Privacy Report', () => {
    expect(() => parseIosReport('{"hello":"world"}')).toThrow(ReportError)
  })
})

describe('parsePcapdroidCsv', () => {
  const report = parsePcapdroidCsv(samplePcap)

  it('reads package, app name and hostname', () => {
    expect(report.platform).toBe('android')
    expect(report.contacts).toContainEqual({
      appId: 'com.example.weather-now',
      appName: 'Weather Now',
      domain: 'googleads.g.doubleclick.net',
      hits: 1
    })
  })

  it('repairs app names that contain commas', () => {
    const transit = report.contacts.find((c) => c.appId === 'com.example.transit')
    expect(transit).toMatchObject({ appName: 'Maps, Bus & Train', domain: 'api.radar.io' })
  })

  it('drops browsers and connections with no hostname', () => {
    expect(report.dropped.browserEntries).toBe(1)
    expect(report.dropped.noHostname).toBe(1)
  })

  it('keeps no IP addresses, ports or timestamps', () => {
    const kept = JSON.stringify(report)
    expect(kept).not.toMatch(/\d+\.\d+\.\d+\.\d+/)
    expect(kept).not.toMatch(/2026-11-20/)
    expect(kept).not.toContain('40012')
  })

  it('rejects a CSV from something else', () => {
    expect(() => parsePcapdroidCsv('name,amount\nrent,1200')).toThrow(ReportError)
  })
})

describe('parseReport', () => {
  it('detects the file type', () => {
    expect(parseReport(sampleIos).platform).toBe('ios')
    expect(parseReport(samplePcap).platform).toBe('android')
  })

  it('explains empty and unknown files', () => {
    expect(() => parseReport('   \n')).toThrow(/empty/)
    expect(() => parseReport('hello world')).toThrow(/couldn't recognize/)
  })
})
