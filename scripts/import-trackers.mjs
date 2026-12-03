#!/usr/bin/env node
/**
 * Imports AdGuard's companies database (CC BY-SA 4.0) and writes a compact
 * copy for the app-traffic tool:
 *
 *   src/tools/app-traffic/data/adguard-trackers.json
 *   src/tools/app-traffic/data/adguard-trackers.meta.json
 *
 * Usage:
 *   npm run import-trackers                 download the latest from GitHub
 *   npm run import-trackers -- ./companiesdb use a local clone instead
 *
 * Review the diff before committing: it changes what the tool tells people.
 * The hand-curated list in data/trackers.ts takes priority over this file,
 * so fix entries by adding the domain there.
 *
 * Source: https://github.com/AdguardTeam/companiesdb (built on WhoTracks.me)
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const RAW = 'https://raw.githubusercontent.com/AdguardTeam/companiesdb/main/dist'
const OUT = 'src/tools/app-traffic/data/adguard-trackers.json'
const META_OUT = 'src/tools/app-traffic/data/adguard-trackers.meta.json'

/** AdGuard category name → this tool's category id */
const CATEGORY_MAP = {
  advertising: 'advertising',
  pornvertising: 'advertising',
  site_analytics: 'analytics',
  mobile_analytics: 'analytics',
  telemetry: 'analytics',
  social_media: 'social',
  comments: 'social',
  customer_interaction: 'engagement',
  email: 'engagement',
  essential: 'infrastructure',
  cdn: 'infrastructure',
  hosting: 'infrastructure',
  consent: 'infrastructure',
  audio_video_player: 'infrastructure',
  extensions: 'unclassified',
  misc: 'unclassified',
  unknown: 'unclassified'
}

const load = async (name) => {
  const localDir = process.argv[2]
  if (localDir) return JSON.parse(await readFile(join(localDir, 'dist', name), 'utf-8'))
  const response = await fetch(`${RAW}/${name}`)
  if (!response.ok) throw new Error(`Downloading ${name} failed: HTTP ${response.status}`)
  return response.json()
}

const HOSTNAME = /^([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}$/

/** one company and one domain per line, so PR diffs show each change */
const serialize = ({ source, companies, domains }) =>
  [
    '{',
    `  "source": ${JSON.stringify(source)},`,
    '  "companies": [',
    companies.map((company) => `    ${JSON.stringify(company)}`).join(',\n'),
    '  ],',
    '  "domains": {',
    Object.entries(domains)
      .map(([domain, value]) => `    ${JSON.stringify(domain)}: ${JSON.stringify(value)}`)
      .join(',\n'),
    '  }',
    '}',
    ''
  ].join('\n')

const main = async () => {
  const trackersDb = await load('trackers.json')
  const companiesDb = await load('companies.json')

  const unmapped = new Set()
  const companyIndex = new Map()
  const companies = []
  const domains = {}
  let skipped = 0

  const companyFor = (tracker, trackerId) => {
    const id = tracker.companyId ?? `tracker-${trackerId}`
    if (!companyIndex.has(id)) {
      const name =
        companiesDb.companies[tracker.companyId]?.name?.trim() || tracker.name?.trim() || id
      companyIndex.set(id, companies.length)
      companies.push([id, name])
    }
    return companyIndex.get(id)
  }

  for (const [rawDomain, trackerId] of Object.entries(trackersDb.trackerDomains)) {
    const domain = rawDomain.trim().toLowerCase().replace(/\.$/, '')
    const tracker = trackersDb.trackers[trackerId]
    if (!tracker || !HOSTNAME.test(domain)) {
      skipped++
      continue
    }
    const categoryName = trackersDb.categories[String(tracker.categoryId)] ?? 'unknown'
    const category = CATEGORY_MAP[categoryName]
    if (!category) {
      unmapped.add(categoryName)
      continue
    }
    domains[domain] = [companyFor(tracker, trackerId), category]
  }

  if (unmapped.size > 0) {
    throw new Error(
      `AdGuard added categories this script doesn't know: ${[...unmapped].join(', ')}. ` +
        'Add them to CATEGORY_MAP and run again.'
    )
  }

  const sortedDomains = Object.fromEntries(
    Object.entries(domains).sort(([a], [b]) => a.localeCompare(b))
  )
  const output = {
    source: {
      name: 'AdGuard companies database',
      url: 'https://github.com/AdguardTeam/companiesdb',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      upstreamUpdated: trackersDb.timeUpdated,
      changes:
        "Categories mapped to this tool's categories; fields other than company and category removed"
    },
    companies,
    domains: sortedDomains
  }
  await writeFile(OUT, serialize(output))
  const meta = {
    upstreamUpdated: trackersDb.timeUpdated,
    domains: Object.keys(sortedDomains).length,
    companies: companies.length
  }
  await writeFile(META_OUT, JSON.stringify(meta, null, 2) + '\n')
  console.log(
    `Wrote ${OUT}: ${Object.keys(sortedDomains).length} domains, ${companies.length} companies` +
      ` (AdGuard data updated ${trackersDb.timeUpdated}${skipped ? `, ${skipped} invalid entries skipped` : ''})`
  )
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
