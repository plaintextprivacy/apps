/** helpers for turning whatever a report contains into a clean hostname */

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/
const HOSTNAME = /^(?=.{1,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\.)+[a-z][a-z0-9-]{0,62}$/

export const isIpAddress = (value: string): boolean => IPV4.test(value) || value.includes(':')

/**
 * Lower-cases a host and strips anything around it (scheme, port, path,
 * trailing dot). Returns null for IP addresses and anything that isn't a hostname
 */
export const normalizeHost = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null
  let host = raw.trim().toLowerCase()
  if (!host) return null
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
  host = host.split(/[/?#\s]/)[0] ?? ''
  if (host.startsWith('[')) return null
  host = host.replace(/:\d+$/, '').replace(/\.$/, '')
  if (!host || isIpAddress(host)) return null
  return HOSTNAME.test(host) ? host : null
}

// enough second-level suffixes to get common country domains right. This
// only decides first-party matching, so an occasional miss is harmless
const TWO_PART_SUFFIXES = new Set([
  'co.uk',
  'org.uk',
  'ac.uk',
  'gov.uk',
  'com.au',
  'net.au',
  'org.au',
  'co.nz',
  'co.jp',
  'co.kr',
  'co.in',
  'co.za',
  'com.br',
  'com.mx',
  'com.cn',
  'com.tr',
  'com.sg',
  'com.hk',
  'com.tw',
  'com.ar',
  'co.il',
  'qc.ca'
])

/** "api.eu.example.co.uk" → "example.co.uk" */
export const registrableDomain = (host: string): string => {
  const labels = host.split('.')
  if (labels.length <= 2) return host
  const lastTwo = labels.slice(-2).join('.')
  return TWO_PART_SUFFIXES.has(lastTwo) ? labels.slice(-3).join('.') : lastTwo
}

/** "a.b.example.com" → ["a.b.example.com", "b.example.com", "example.com"] */
export const domainSuffixes = (host: string): string[] => {
  const labels = host.split('.')
  const out: string[] = []
  for (let i = 0; i < labels.length - 1; i++) out.push(labels.slice(i).join('.'))
  return out
}
