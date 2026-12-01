import { BROWSER_IDS } from '../data/apps'
import { normalizeHost } from './domain'
import { ReportError, type Contact, type Dropped, type ParsedReport } from './types'

/**
 * Reads an iPhone App Privacy Report (Settings → Privacy & Security → App
 * Privacy Report → Save). The file is newline-delimited JSON with two kinds of
 * record that matter here:
 *
 *   { "type": "networkActivity", "bundleID": "...", "domain": "...", "hits": 3,
 *     "domainOwner": "...", "context": "", "initiatedType": "AppInitiated", ... }
 *   { "type": "access", "accessor": { "identifier": "..." }, "category": "location", ... }
 *
 * Only app IDs, domains, hit counts, owner names and access categories are kept.
 * Timestamps and anything describing websites the person visited are never copied
 */
export const parseIosReport = (text: string): ParsedReport => {
  const contacts: Contact[] = []
  const access = new Map<string, Set<string>>()
  const dropped: Dropped = { websiteEntries: 0, browserEntries: 0, noHostname: 0, unreadable: 0 }
  let recognized = 0

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue

    let record: Record<string, unknown>
    try {
      const parsed: unknown = JSON.parse(trimmed)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
      record = parsed as Record<string, unknown>
    } catch {
      dropped.unreadable++
      continue
    }

    if (record.type === 'networkActivity') {
      recognized++
      const appId = typeof record.bundleID === 'string' ? record.bundleID.trim() : ''
      if (!appId) {
        dropped.unreadable++
        continue
      }
      if (BROWSER_IDS.has(appId)) {
        dropped.browserEntries++
        continue
      }
      // `context` holds the website when the request came from web content
      // loaded inside the app, e.g. an in-app browser. That's browsing history
      const context = typeof record.context === 'string' ? record.context.trim() : ''
      if (context || record.initiatedType === 'NonAppInitiated') {
        dropped.websiteEntries++
        continue
      }
      const domain = normalizeHost(record.domain)
      if (!domain) {
        dropped.noHostname++
        continue
      }
      const hits = Number(record.hits)
      const owner = typeof record.domainOwner === 'string' ? record.domainOwner.trim() : ''
      contacts.push({
        appId,
        domain,
        hits: Number.isFinite(hits) && hits > 0 ? Math.round(hits) : 1,
        ...(owner ? { ownerHint: owner } : {})
      })
    } else if (record.type === 'access') {
      recognized++
      const accessor = record.accessor as Record<string, unknown> | undefined
      const appId = typeof accessor?.identifier === 'string' ? accessor.identifier.trim() : ''
      const category = typeof record.category === 'string' ? record.category.trim() : ''
      if (!appId || !category) continue
      if (!access.has(appId)) access.set(appId, new Set())
      access.get(appId)!.add(category)
    }
  }

  if (recognized === 0) {
    throw new ReportError(
      "This doesn't look like an App Privacy Report. On your iPhone, go to Settings → Privacy & Security → App Privacy Report and use Save App Privacy Report."
    )
  }

  return {
    platform: 'ios',
    contacts,
    access: Object.fromEntries([...access].map(([id, set]) => [id, [...set].sort()])),
    dropped
  }
}
