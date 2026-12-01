/**
 * What kind of service a contacted domain belongs to. Each category has a
 * plain-language explanation shown in the legend, and a level that sets its
 * colour (reusing the main site's risk colours)
 */

export type CategoryId =
  | 'advertising'
  | 'attribution'
  | 'data-broker'
  | 'location'
  | 'session-replay'
  | 'social'
  | 'analytics'
  | 'engagement'
  | 'monitoring'
  | 'infrastructure'
  | 'unclassified'

export type Level = 'critical' | 'high' | 'medium' | 'low' | 'neutral'

export interface Category {
  id: CategoryId
  label: string
  description: string
  level: Level
}

export const CATEGORIES: Record<CategoryId, Category> = {
  'data-broker': {
    id: 'data-broker',
    label: 'Data broker',
    description:
      'Links your identity across apps, sites and offline records, or sells audience data to others.',
    level: 'critical'
  },
  location: {
    id: 'location',
    label: 'Location data',
    description: 'Collects or processes where you are and where you go.',
    level: 'critical'
  },
  advertising: {
    id: 'advertising',
    label: 'Advertising',
    description: 'Ad networks and ad tech that use your activity to target or measure ads.',
    level: 'high'
  },
  attribution: {
    id: 'attribution',
    label: 'Ad attribution',
    description:
      'Tracks which ad or link led you to install or open the app, usually by matching device identifiers.',
    level: 'high'
  },
  'session-replay': {
    id: 'session-replay',
    label: 'Session replay',
    description:
      'Records your taps, scrolls and sometimes what is on screen, so the company can replay how you used the app.',
    level: 'high'
  },
  social: {
    id: 'social',
    label: 'Social media',
    description:
      'Code or services from a social platform, often used for login, sharing and measuring ads.',
    level: 'high'
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics',
    description:
      'Records how you use the app: screens you open, buttons you tap, how long you stay.',
    level: 'medium'
  },
  engagement: {
    id: 'engagement',
    label: 'Marketing & messaging',
    description:
      'Push notifications, in-app messages and marketing email, usually driven by a profile of your activity.',
    level: 'medium'
  },
  monitoring: {
    id: 'monitoring',
    label: 'Crash & performance',
    description:
      'Crash reports and speed measurements. Usually lower risk, though reports can include device details.',
    level: 'low'
  },
  infrastructure: {
    id: 'infrastructure',
    label: 'Infrastructure',
    description:
      'Hosting, content delivery and operating system services. Usually needed for the app to work.',
    level: 'neutral'
  },
  unclassified: {
    id: 'unclassified',
    label: 'Not yet classified',
    description:
      "A company we haven't catalogued yet. Your iPhone named the owner, but we don't know what the service does.",
    level: 'neutral'
  }
}

const LEVEL_RANK: Record<Level, number> = { critical: 4, high: 3, medium: 2, low: 1, neutral: 0 }

export const levelRank = (level: Level): number => LEVEL_RANK[level]

/** the most serious category in a list, used to colour a company or sort results */
export const worstCategory = (ids: CategoryId[]): Category =>
  ids
    .map((id) => CATEGORIES[id])
    .reduce(
      (worst, c) => (levelRank(c.level) > levelRank(worst.level) ? c : worst),
      CATEGORIES.infrastructure
    )

/**
 * Categories that count as tracking. Crash reporting, infrastructure and
 * unclassified companies are still listed, under "Other services"
 */
const NOT_TRACKING = new Set<CategoryId>(['monitoring', 'infrastructure', 'unclassified'])

export const isTrackingCategory = (id: CategoryId): boolean => !NOT_TRACKING.has(id)
