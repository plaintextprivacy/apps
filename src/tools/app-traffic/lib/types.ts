import type { CategoryId, Level } from '../data/categories'

export type Platform = 'ios' | 'android'

/** one app contacting one domain, as read from the user's file */
export interface Contact {
  appId: string
  /** Android exports include the app's display name; iPhone reports don't */
  appName?: string
  domain: string
  hits: number
  /** the iPhone report sometimes names who owns a domain ("Facebook, Inc.") */
  ownerHint?: string
}

/** what we deliberately threw away, reported to the user so they know */
export interface Dropped {
  /** websites visited inside apps (iPhone report) */
  websiteEntries: number
  /** everything a browser contacted, since that's browsing history */
  browserEntries: number
  /** connections with only an IP address and no hostname */
  noHostname: number
  /** lines we couldn't read */
  unreadable: number
}

/** the parsed file: only what the analysis needs. No timestamps survive parsing */
export interface ParsedReport {
  platform: Platform
  contacts: Contact[]
  /** iPhone only: data and sensors each app accessed (location, camera...) */
  access: Record<string, string[]>
  dropped: Dropped
}

export interface DomainHit {
  domain: string
  hits: number
}

export interface ThirdParty {
  companyId: string
  name: string
  owner?: string
  categories: CategoryId[]
  level: Level
  hits: number
  domains: DomainHit[]
}

export interface AppResult {
  id: string
  name: string
  thirdParties: ThirdParty[]
  /** count of third parties in a tracking category */
  trackerCount: number
  firstParty: DomainHit[]
  unrecognized: DomainHit[]
  access: string[]
  level: Level
}

export interface CompanySummary {
  companyId: string
  name: string
  owner?: string
  categories: CategoryId[]
  level: Level
  apps: { id: string; name: string }[]
}

export interface AnalysisResult {
  platform: Platform
  apps: AppResult[]
  companies: CompanySummary[]
  totals: {
    apps: number
    appsWithTrackers: number
    trackingCompanies: number
  }
  dropped: Dropped
}

/** an error whose message is safe and useful to show the user */
export class ReportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ReportError'
  }
}
