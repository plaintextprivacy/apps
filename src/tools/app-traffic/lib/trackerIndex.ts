import type { CategoryId } from '../data/categories'
import { COMPANIES } from '../data/trackers'
import ADGUARD from '../data/adguard-trackers.json'
import { domainSuffixes } from './domain'

/**
 * Lookups from two lists:
 *
 * 1. data/trackers.ts: hand-curated, mobile-focused, with parent companies
 *    and location/data-broker categories. Always wins
 * 2. data/adguard-trackers.json: AdGuard's database (CC BY-SA 4.0),
 *    imported by scripts/import-trackers.mjs. Fills in everything else
 */

export interface CompanyRef {
  id: string
  name: string
  owner?: string
}

export interface Match {
  company: CompanyRef
  category: CategoryId
  source: 'curated' | 'adguard'
}

interface AdguardData {
  companies: [string, string][]
  domains: Record<string, [number, string]>
}

const curated = new Map<string, Match>()
for (const { id, name, owner, domains } of COMPANIES) {
  const company: CompanyRef = owner ? { id, name, owner } : { id, name }
  for (const [domain, category] of Object.entries(domains)) {
    curated.set(domain, { company, category, source: 'curated' })
  }
}

const normalizeName = (name: string) =>
  name
    .toLowerCase()
    .replace(
      /\b(inc|llc|ltd|limited|corp|corporation|co|gmbh|plc|sa|ag|platforms|technologies|group)\b/g,
      ''
    )
    .replace(/[^a-z0-9]/g, '')

const curatedById = new Map(COMPANIES.map((c) => [c.id, c]))
const curatedByName = new Map(COMPANIES.map((c) => [normalizeName(c.name), c]))

/**
 * When AdGuard and the curated list describe the same company (same id, or
 * the same name once legal suffixes are removed), use the curated entry
 */
const resolveCompany = (id: string, name: string): CompanyRef => {
  const same = curatedById.get(id) ?? curatedByName.get(normalizeName(name))
  if (same)
    return same.owner
      ? { id: same.id, name: same.name, owner: same.owner }
      : { id: same.id, name: same.name }
  return { id: `adguard-${id}`, name }
}

const adguardData = ADGUARD as unknown as AdguardData
const adguardCompanies = adguardData.companies.map(([id, name]) => resolveCompany(id, name))

const adguard = new Map<string, Match>()
for (const [domain, [companyIndex, category]] of Object.entries(adguardData.domains)) {
  const company = adguardCompanies[companyIndex]
  if (company) adguard.set(domain, { company, category: category as CategoryId, source: 'adguard' })
}

export const lookupDomain = (host: string): Match | undefined => {
  for (const suffix of domainSuffixes(host)) {
    const match = curated.get(suffix) ?? adguard.get(suffix)
    if (match) return match
  }
  return undefined
}

export const TRACKER_COUNTS = {
  curatedDomains: curated.size,
  adguardDomains: adguard.size
}
