/**
 * Friendly names for common apps, keyed by iOS bundle ID or Android package.
 * The iPhone report only gives bundle IDs, so without this an app shows up as
 * e.g. "com.burbn.instagram". Unknown IDs fall back to a cleaned-up guess
 *
 * `companyId` (matching trackers.ts) marks the app's own company, so that
 * Instagram contacting facebook.com counts as first-party, not as a tracker
 */

export interface KnownApp {
  name: string
  companyId?: string
}

export const KNOWN_APPS: Record<string, KnownApp> = {
  // iOS
  'com.burbn.instagram': { name: 'Instagram', companyId: 'meta' },
  'com.facebook.Facebook': { name: 'Facebook', companyId: 'meta' },
  'com.facebook.Messenger': { name: 'Messenger', companyId: 'meta' },
  'net.whatsapp.WhatsApp': { name: 'WhatsApp', companyId: 'meta' },
  'com.burbn.barcelona': { name: 'Threads', companyId: 'meta' },
  'com.zhiliaoapp.musically': { name: 'TikTok', companyId: 'bytedance' },
  'com.toyopagroup.picaboo': { name: 'Snapchat', companyId: 'snap' },
  'com.atebits.Tweetie2': { name: 'X (Twitter)', companyId: 'x' },
  pinterest: { name: 'Pinterest', companyId: 'pinterest' },
  'com.linkedin.LinkedIn': { name: 'LinkedIn', companyId: 'linkedin' },
  'com.google.ios.youtube': { name: 'YouTube', companyId: 'google' },
  'com.google.Maps': { name: 'Google Maps', companyId: 'google' },
  'com.google.GoogleMobile': { name: 'Google', companyId: 'google' },
  'com.google.Gmail': { name: 'Gmail', companyId: 'google' },
  'com.amazon.Amazon': { name: 'Amazon Shopping', companyId: 'amazon' },
  'com.microsoft.Office.Outlook': { name: 'Outlook', companyId: 'microsoft' },
  'com.spotify.client': { name: 'Spotify' },
  'com.netflix.Netflix': { name: 'Netflix' },
  'com.reddit.Reddit': { name: 'Reddit' },
  'com.ubercab.UberClient': { name: 'Uber' },
  'com.weather.TWC': { name: 'The Weather Channel' },
  'org.whispersystems.signal': { name: 'Signal' },

  // Android
  'com.instagram.android': { name: 'Instagram', companyId: 'meta' },
  'com.facebook.katana': { name: 'Facebook', companyId: 'meta' },
  'com.facebook.orca': { name: 'Messenger', companyId: 'meta' },
  'com.whatsapp': { name: 'WhatsApp', companyId: 'meta' },
  'com.instagram.barcelona': { name: 'Threads', companyId: 'meta' },
  'com.ss.android.ugc.trill': { name: 'TikTok', companyId: 'bytedance' },
  'com.snapchat.android': { name: 'Snapchat', companyId: 'snap' },
  'com.twitter.android': { name: 'X (Twitter)', companyId: 'x' },
  'com.pinterest': { name: 'Pinterest', companyId: 'pinterest' },
  'com.linkedin.android': { name: 'LinkedIn', companyId: 'linkedin' },
  'com.google.android.youtube': { name: 'YouTube', companyId: 'google' },
  'com.google.android.apps.maps': { name: 'Google Maps', companyId: 'google' },
  'com.google.android.gm': { name: 'Gmail', companyId: 'google' },
  'com.amazon.mShop.android.shopping': { name: 'Amazon Shopping', companyId: 'amazon' },
  'com.microsoft.office.outlook': { name: 'Outlook', companyId: 'microsoft' },
  'com.spotify.music': { name: 'Spotify' },
  'com.netflix.mediaclient': { name: 'Netflix' },
  'com.reddit.frontpage': { name: 'Reddit' },
  'com.ubercab': { name: 'Uber' },
  'org.thoughtcrime.securesms': { name: 'Signal' }
}

/**
 * Browsers. Their network activity is the websites the person visited, which
 * is browsing history, not app tracking, so it's dropped before analysis
 */
export const BROWSER_IDS = new Set([
  'com.apple.mobilesafari',
  'com.apple.SafariViewService',
  'com.google.chrome.ios',
  'org.mozilla.ios.Firefox',
  'org.mozilla.ios.Focus',
  'com.brave.ios.browser',
  'com.duckduckgo.mobile.ios',
  'com.microsoft.msedge',
  'com.opera.OperaTouch',
  'com.vivaldi.browser',
  'com.android.chrome',
  'org.mozilla.firefox',
  'org.mozilla.focus',
  'com.brave.browser',
  'com.duckduckgo.mobile.android',
  'com.microsoft.emmx',
  'com.opera.browser',
  'com.sec.android.app.sbrowser',
  'com.vivaldi.browser',
  'org.torproject.torbrowser'
])

const GENERIC_PARTS = new Set([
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
  'iphone'
])

/** "com.example.coffee-rewards" → "Coffee Rewards" when the app isn't in KNOWN_APPS */
export const guessAppName = (id: string): string => {
  const parts = id.split('.').filter((p) => p && !GENERIC_PARTS.has(p.toLowerCase()))
  const last = parts[parts.length - 1] ?? id
  return last
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
