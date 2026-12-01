import { isTrackingCategory, levelRank, worstCategory, type CategoryId } from '../data/categories'
import { COMPANIES, type Company } from '../data/trackers'
import { KNOWN_APPS, guessAppName } from '../data/apps'
import { domainSuffixes, registrableDomain } from './domain'
import type {
  AnalysisResult,
  AppResult,
  CompanySummary,
  Contact,
  DomainHit,
  ParsedReport,
  ThirdParty
} from './types'

// ── domain lookup ──────────────────────────────────────────────────────────

interface Match {
  company: Company
  category: CategoryId
}

const DOMAIN_INDEX = new Map<string, Match>()
for (const company of COMPANIES) {
  for (const [domain, category] of Object.entries(company.domains)) {
    DOMAIN_INDEX.set(domain, { company, category })
  }
}

/** finds the most specific cataloged entry for a host */
export const lookupDomain = (host: string): Match | undefined => {
  for (const suffix of domainSuffixes(host)) {
    const match = DOMAIN_INDEX.get(suffix)
    if (match) return match
  }
  return undefined
}

// ── first-party guess ──────────────────────────────────────────────────────

const IGNORED_TOKENS = new Set([
  'com',
  'net',
  'org',
  'co',
  'io',
  'app',
  'apps',
  'ios',
  'android',
  'mobile',
  'client',
  'the',
  'inc',
  'llc',
  'ltd',
  'corp',
  'corporation',
  'company',
  'limited'
])

const tokensOf = (...values: (string | undefined)[]): string[] =>
  values
    .flatMap((v) => (v ?? '').toLowerCase().split(/[^a-z0-9]+/))
    .filter((t) => t.length >= 3 && !IGNORED_TOKENS.has(t))

/**
 * Guesses whether an uncataloged domain belongs to the app's own developer,
 * e.g. com.example.coffeerewards → api.coffeerewards.com or example.com.
 * The check is deliberately loose. Getting it wrong only moves a domain
 * between "the app's own servers" and "not recognized", never into a tracker list
 */
const looksFirstParty = (appId: string, appName: string, host: string): boolean => {
  const label = registrableDomain(host).split('.')[0] ?? ''
  if (label.length < 4) return false
  const tokens = tokensOf(appId, appName)
  return tokens.some(
    (t) => t === label || (t.length >= 4 && (t.includes(label) || label.includes(t)))
  )
}

const ownerLooksFirstParty = (appId: string, appName: string, owner: string): boolean => {
  const squashed = owner.toLowerCase().replace(/[^a-z0-9]/g, '')
  return tokensOf(appId, appName).some((t) => t.length >= 4 && squashed.includes(t))
}

// ── safe lookups ───────────────────────────────────────────────────────────

/**
 * App IDs come from the user's file, so they can be anything, including
 * "constructor" or "__proto__". A plain `object[id]` lookup would then return
 * a built-in JavaScript property instead of nothing. Only own keys count
 */
const ownValue = <T>(record: Record<string, T>, key: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined

// ── aggregation ────────────────────────────────────────────────────────────

const addHit = (list: Map<string, number>, domain: string, hits: number) =>
  list.set(domain, (list.get(domain) ?? 0) + hits)

const toHits = (map: Map<string, number>): DomainHit[] =>
  [...map]
    .map(([domain, hits]) => ({ domain, hits }))
    .sort((a, b) => b.hits - a.hits || a.domain.localeCompare(b.domain))

interface ThirdPartyBuilder {
  companyId: string
  name: string
  owner?: string
  categories: Set<CategoryId>
  domains: Map<string, number>
}

interface AppBuilder {
  id: string
  name: string
  thirdParties: Map<string, ThirdPartyBuilder>
  firstParty: Map<string, number>
  unrecognized: Map<string, number>
}

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const analyze = (report: ParsedReport): AnalysisResult => {
  const apps = new Map<string, AppBuilder>()

  const appFor = (appId: string, appName?: string): AppBuilder => {
    let app = apps.get(appId)
    if (!app) {
      const name = ownValue(KNOWN_APPS, appId)?.name ?? appName ?? guessAppName(appId)
      app = {
        id: appId,
        name,
        thirdParties: new Map(),
        firstParty: new Map(),
        unrecognized: new Map()
      }
      apps.set(appId, app)
    }
    return app
  }

  const addThirdParty = (
    app: AppBuilder,
    key: Omit<ThirdPartyBuilder, 'categories' | 'domains'>,
    category: CategoryId,
    domain: string,
    hits: number
  ) => {
    let tp = app.thirdParties.get(key.companyId)
    if (!tp) {
      tp = { ...key, categories: new Set(), domains: new Map() }
      app.thirdParties.set(key.companyId, tp)
    }
    tp.categories.add(category)
    addHit(tp.domains, domain, hits)
  }

  const classify = (contact: Contact) => {
    const app = appFor(contact.appId, contact.appName)
    const ownCompany = ownValue(KNOWN_APPS, contact.appId)?.companyId
    const match = lookupDomain(contact.domain)

    if (match) {
      if (match.company.id === ownCompany) addHit(app.firstParty, contact.domain, contact.hits)
      else
        addThirdParty(
          app,
          { companyId: match.company.id, name: match.company.name, owner: match.company.owner },
          match.category,
          contact.domain,
          contact.hits
        )
      return
    }

    if (looksFirstParty(app.id, app.name, contact.domain)) {
      addHit(app.firstParty, contact.domain, contact.hits)
      return
    }

    if (contact.ownerHint) {
      if (ownerLooksFirstParty(app.id, app.name, contact.ownerHint)) {
        addHit(app.firstParty, contact.domain, contact.hits)
      } else {
        addThirdParty(
          app,
          { companyId: `owner-${slug(contact.ownerHint)}`, name: contact.ownerHint },
          'unclassified',
          contact.domain,
          contact.hits
        )
      }
      return
    }

    addHit(app.unrecognized, contact.domain, contact.hits)
  }

  report.contacts.forEach(classify)
  // apps that only show up in the access records (iPhone) still get listed
  Object.keys(report.access).forEach((id) => appFor(id))

  const appResults: AppResult[] = [...apps.values()].map((app) => {
    const thirdParties: ThirdParty[] = [...app.thirdParties.values()]
      .map((tp) => {
        const categories = [...tp.categories]
        const domains = toHits(tp.domains)
        return {
          companyId: tp.companyId,
          name: tp.name,
          ...(tp.owner ? { owner: tp.owner } : {}),
          categories,
          level: worstCategory(categories).level,
          hits: domains.reduce((sum, d) => sum + d.hits, 0),
          domains
        }
      })
      .sort(
        (a, b) =>
          levelRank(b.level) - levelRank(a.level) || b.hits - a.hits || a.name.localeCompare(b.name)
      )
    return {
      id: app.id,
      name: app.name,
      thirdParties,
      trackerCount: thirdParties.filter((tp) => tp.categories.some(isTrackingCategory)).length,
      firstParty: toHits(app.firstParty),
      unrecognized: toHits(app.unrecognized),
      access: ownValue(report.access, app.id) ?? [],
      level: worstCategory(thirdParties.flatMap((tp) => tp.categories)).level
    }
  })

  appResults.sort(
    (a, b) =>
      b.trackerCount - a.trackerCount ||
      levelRank(b.level) - levelRank(a.level) ||
      a.name.localeCompare(b.name)
  )

  const companyMap = new Map<string, CompanySummary & { categorySet: Set<CategoryId> }>()
  for (const app of appResults) {
    for (const tp of app.thirdParties) {
      let summary = companyMap.get(tp.companyId)
      if (!summary) {
        summary = {
          companyId: tp.companyId,
          name: tp.name,
          ...(tp.owner ? { owner: tp.owner } : {}),
          categories: [],
          categorySet: new Set(),
          level: 'neutral',
          apps: []
        }
        companyMap.set(tp.companyId, summary)
      }
      tp.categories.forEach((c) => summary!.categorySet.add(c))
      summary.apps.push({ id: app.id, name: app.name })
    }
  }

  const companies: CompanySummary[] = [...companyMap.values()]
    .map(({ categorySet, ...summary }) => {
      const categories = [...categorySet]
      return { ...summary, categories, level: worstCategory(categories).level }
    })
    .sort(
      (a, b) =>
        b.apps.length - a.apps.length ||
        levelRank(b.level) - levelRank(a.level) ||
        a.name.localeCompare(b.name)
    )

  return {
    platform: report.platform,
    apps: appResults,
    companies,
    totals: {
      apps: appResults.length,
      appsWithTrackers: appResults.filter((a) => a.trackerCount > 0).length,
      trackingCompanies: companies.filter((c) => c.categories.some(isTrackingCategory)).length
    },
    dropped: report.dropped
  }
}
