import { BROWSER_IDS } from '../data/apps'
import { normalizeHeader, parseCsvLine } from './csv'
import { normalizeHost } from './domain'
import { ReportError, type Contact, type Dropped, type ParsedReport } from './types'

/**
 * Reads a PCAPdroid connections export (Connections → ⋮ → Save as CSV).
 * PCAPdroid writes this header:
 *
 *   IPProto,SrcIP,SrcPort,DstIp,DstPort,UID,App,PackageName,Proto,Status,Info,
 *   BytesSent,BytesRcvd,PktsSent,PktsRcvd,FirstSeen,LastSeen[,Malicious]
 *
 * `Info` holds the hostname (from TLS SNI, HTTP Host or the DNS query).
 * Only App, PackageName, UID and Info are read. IP addresses, ports, byte
 * counts and timestamps are never copied
 *
 * PCAPdroid doesn't quote fields, so an app name containing a comma spills
 * into extra columns. Those are folded back into the App field
 */
export const parsePcapdroidCsv = (text: string): ParsedReport => {
  const lines = text.split(/\r?\n/)
  const headerIndex = lines.findIndex((l) => l.trim() !== '')
  if (headerIndex === -1) throw new ReportError('This file is empty.')

  const header = parseCsvLine(lines[headerIndex]!).map(normalizeHeader)
  const col = (...names: string[]) => header.findIndex((h) => names.includes(h))
  const appCol = col('app', 'appname')
  const packageCol = col('packagename', 'package')
  const uidCol = col('uid')
  const infoCol = col('info', 'host', 'hostname', 'domain')

  if (infoCol === -1 || (appCol === -1 && packageCol === -1)) {
    throw new ReportError(
      "This CSV doesn't look like a PCAPdroid export. In PCAPdroid, open Connections, then the ⋮ menu → Save as CSV."
    )
  }

  const contacts: Contact[] = []
  const dropped: Dropped = { websiteEntries: 0, browserEntries: 0, noHostname: 0, unreadable: 0 }

  for (const line of lines.slice(headerIndex + 1)) {
    if (!line.trim()) continue
    let fields = parseCsvLine(line)

    const extra = fields.length - header.length
    if (extra > 0 && appCol !== -1) {
      fields = [
        ...fields.slice(0, appCol),
        fields.slice(appCol, appCol + extra + 1).join(','),
        ...fields.slice(appCol + extra + 1)
      ]
    } else if (extra < 0 && fields.length <= infoCol) {
      dropped.unreadable++
      continue
    }

    const pkg = packageCol === -1 ? '' : (fields[packageCol] ?? '').trim()
    const appName = appCol === -1 ? '' : (fields[appCol] ?? '').trim()
    const uid = uidCol === -1 ? '' : (fields[uidCol] ?? '').trim()
    const appId = pkg || appName || (uid ? `uid ${uid}` : '')
    if (!appId) {
      dropped.unreadable++
      continue
    }
    if (BROWSER_IDS.has(pkg)) {
      dropped.browserEntries++
      continue
    }
    const domain = normalizeHost(fields[infoCol])
    if (!domain) {
      dropped.noHostname++
      continue
    }
    contacts.push({ appId, domain, hits: 1, ...(appName ? { appName } : {}) })
  }

  return { platform: 'android', contacts, access: {}, dropped }
}
