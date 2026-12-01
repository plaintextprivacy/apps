/**
 * Everything shown in the "Where this information comes from" section.
 * Only list sources the tool actually uses. When the APK catalog arrives in
 * v2, add a row here and remove it from NOT_USED
 */

/** the public repo for this site. Change it if you named the repo differently */
export const REPO_URL = 'https://github.com/plaintextprivacy/apps'

/** bump this whenever data/trackers.ts is reviewed or extended */
export const TRACKER_LIST_REVIEWED = '2026-12-01'

export interface SourceLink {
  label: string
  url: string
}

export interface SourceRow {
  /** what the person sees in their results */
  shows: string
  /** where it comes from, in one or two short sentences */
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
      'A tracker list that Plaintext Privacy maintains by hand. It’s a starting point, not a complete catalog.',
    links: [
      {
        label: 'View the list',
        url: `${REPO_URL}/blob/main/src/tools/app-traffic/data/trackers.ts`
      }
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
      'Your App Privacy Report names who owns some domains. We show that name when our list doesn’t know the domain.',
    links: [APPLE_REPORT]
  }
]

export const NOT_USED: string[] = [
  'Outside websites or tracking databases. The page can’t make network requests once it has loaded.',
  'Anyone else’s files or results.',
  'App files (APKs) or hands-on testing of apps. Neither is used yet, so results show who an app contacted, not what it sent.'
]
