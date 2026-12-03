/**
 * Everything shown in the "Where this information comes from" section
 * Only list sources the tool uses
 * TODO When the APK catalog arrives in v2, add a row here and remove it from NOT_USED
 */

export const REPO_URL = 'https://github.com/plaintextprivacy/apps'

export const TRACKER_LIST_REVIEWED = '2026-12-01'

export interface SourceLink {
  label: string
  url: string
}

export interface SourceRow {
  shows: string
  source: string
  links: SourceLink[]
}

const APPLE_REPORT: SourceLink = {
  label: 'About App Privacy Report (Apple)',
  url: 'https://support.apple.com/102188'
}

export const SOURCE_ROWS: SourceRow[] = [
  {
    shows: 'Which apps contacted which domains, and how often',
    source:
      'Your file: Apple’s App Privacy Report on iPhone, or a connections export from PCAPdroid, a free, open-source app, on Android.',
    links: [APPLE_REPORT, { label: 'PCAPdroid', url: 'https://emanuele-f.github.io/PCAPdroid/' }]
  },
  {
    shows: 'Data and sensors each app used',
    source:
      'Your App Privacy Report (iPhone only). Apple says the report is encrypted and stored only on your device.',
    links: [
      {
        label: 'Report format (Apple Developer)',
        url: 'https://developer.apple.com/documentation/network/inspecting-app-activity-data'
      }
    ]
  },
  {
    shows: 'Which company owns a domain, and what kind of company it is',
    source:
      'Two lists, both built into this page. Plaintext Privacy keeps one by hand, focused on mobile apps, location data and data brokers. AdGuard’s companies database, which builds on WhoTracks.me, covers thousands more. Where the two disagree, ours wins.',
    links: [
      {
        label: 'Our list',
        url: `${REPO_URL}/blob/main/src/tools/app-traffic/data/trackers.ts`
      },
      { label: 'AdGuard companies database', url: 'https://github.com/AdguardTeam/companiesdb' },
      { label: 'WhoTracks.me', url: 'https://whotracks.me' }
    ]
  },
  {
    shows: 'Parent companies (“owned by …”)',
    source: 'Public acquisition announcements, recorded in the same list.',
    links: []
  },
  {
    shows: 'Companies marked “Not yet classified”',
    source:
      'Either AdGuard’s list names the company but not what the service does, or your App Privacy Report names the owner of a domain neither list knows.',
    links: [APPLE_REPORT]
  }
]

export const NOT_USED: string[] = [
  'Live lookups. Both lists ship with the page, so nothing about your file is checked against an outside service, and the page can’t make network requests once it has loaded.',
  'Anyone else’s files or results.',
  'App files (APKs) or hands-on testing of apps. Neither is used yet, so results show who an app contacted, not what it sent.'
]
