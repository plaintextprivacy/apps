import type { CategoryId } from './categories'

/**
 * STARTER LIST, hand-curated for v1. Replace or extend it with a maintained
 * list once you've chosen one whose license fits (see README). The shape is
 * deliberately simple so an import script can generate this file later
 *
 * Each domain matches itself and every subdomain under it. The most specific
 * entry wins, so `an.facebook.com` (advertising) beats `facebook.com` (social)
 *
 * `owner` is the parent company, shown as "AppLovin (owned by ...)". Leave it
 * out when the company is independent
 */

export interface Company {
  id: string
  name: string
  owner?: string
  domains: Record<string, CategoryId>
}

export const COMPANIES: Company[] = [
  // ── platforms ────────────────────────────────────────────────────────────
  {
    id: 'google',
    name: 'Google',
    domains: {
      'doubleclick.net': 'advertising',
      'googlesyndication.com': 'advertising',
      'googleadservices.com': 'advertising',
      'admob.com': 'advertising',
      'google-analytics.com': 'analytics',
      'googletagmanager.com': 'analytics',
      'app-measurement.com': 'analytics',
      'firebaselogging-pa.googleapis.com': 'analytics',
      'firebaseinstallations.googleapis.com': 'analytics',
      'crashlytics.com': 'monitoring',
      'firebaseperf-pa.googleapis.com': 'monitoring',
      'googleapis.com': 'infrastructure',
      'gstatic.com': 'infrastructure',
      'gvt1.com': 'infrastructure',
      'gvt2.com': 'infrastructure',
      'google.com': 'infrastructure',
      'youtube.com': 'social',
      'ytimg.com': 'infrastructure'
    }
  },
  {
    id: 'apple',
    name: 'Apple',
    domains: {
      'iadsdk.apple.com': 'attribution',
      'api-adservices.apple.com': 'attribution',
      'apple.com': 'infrastructure',
      'icloud.com': 'infrastructure',
      'mzstatic.com': 'infrastructure',
      'apple-cloudkit.com': 'infrastructure',
      'cdn-apple.com': 'infrastructure'
    }
  },
  {
    id: 'meta',
    name: 'Meta',
    domains: {
      'an.facebook.com': 'advertising',
      'graph.facebook.com': 'social',
      'facebook.com': 'social',
      'facebook.net': 'social',
      'graph.instagram.com': 'social',
      'instagram.com': 'social',
      'fbcdn.net': 'infrastructure',
      'cdninstagram.com': 'infrastructure',
      'whatsapp.net': 'infrastructure',
      'whatsapp.com': 'infrastructure'
    }
  },
  {
    id: 'bytedance',
    name: 'TikTok',
    owner: 'ByteDance',
    domains: {
      'analytics.tiktok.com': 'advertising',
      'business-api.tiktok.com': 'advertising',
      'pangle.io': 'advertising',
      'pangleglobal.com': 'advertising',
      'byteoversea.com': 'analytics',
      'tiktokv.com': 'social',
      'tiktok.com': 'social',
      'tiktokcdn.com': 'infrastructure'
    }
  },
  {
    id: 'snap',
    name: 'Snap',
    domains: {
      'tr.snapchat.com': 'advertising',
      'snapkit.com': 'social',
      'snapchat.com': 'social',
      'sc-static.net': 'infrastructure'
    }
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    domains: {
      'ads-api.twitter.com': 'advertising',
      'analytics.twitter.com': 'analytics',
      'twitter.com': 'social',
      'x.com': 'social',
      'twimg.com': 'infrastructure'
    }
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    domains: { 'ct.pinterest.com': 'advertising', 'pinterest.com': 'social' }
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    owner: 'Microsoft',
    domains: { 'ads.linkedin.com': 'advertising', 'linkedin.com': 'social' }
  },
  {
    id: 'amazon',
    name: 'Amazon',
    domains: {
      'amazon-adsystem.com': 'advertising',
      'device-metrics-us.amazon.com': 'analytics'
    }
  },
  {
    id: 'aws',
    name: 'Amazon Web Services',
    owner: 'Amazon',
    domains: { 'amazonaws.com': 'infrastructure', 'cloudfront.net': 'infrastructure' }
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    domains: {
      'bat.bing.com': 'advertising',
      'adnxs.com': 'advertising',
      'clarity.ms': 'session-replay',
      'appcenter.ms': 'monitoring',
      'events.data.microsoft.com': 'analytics',
      'azureedge.net': 'infrastructure'
    }
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    domains: { 'flurry.com': 'analytics' }
  },

  // ── ad networks and exchanges ────────────────────────────────────────────
  {
    id: 'applovin',
    name: 'AppLovin',
    domains: { 'applovin.com': 'advertising', 'applvn.com': 'advertising' }
  },
  {
    id: 'unity',
    name: 'Unity',
    domains: {
      'unityads.unity3d.com': 'advertising',
      'supersonicads.com': 'advertising',
      'ironsrc.mobi': 'advertising',
      'unity3d.com': 'analytics'
    }
  },
  {
    id: 'liftoff',
    name: 'Liftoff (Vungle)',
    domains: { 'vungle.com': 'advertising', 'liftoff.io': 'advertising' }
  },
  { id: 'chartboost', name: 'Chartboost', domains: { 'chartboost.com': 'advertising' } },
  { id: 'inmobi', name: 'InMobi', domains: { 'inmobi.com': 'advertising' } },
  {
    id: 'mintegral',
    name: 'Mintegral',
    domains: { 'mintegral.com': 'advertising', 'rayjump.com': 'advertising' }
  },
  {
    id: 'digital-turbine',
    name: 'Digital Turbine (Fyber)',
    domains: { 'fyber.com': 'advertising', 'inner-active.mobi': 'advertising' }
  },
  { id: 'pubmatic', name: 'PubMatic', domains: { 'pubmatic.com': 'advertising' } },
  { id: 'magnite', name: 'Magnite', domains: { 'rubiconproject.com': 'advertising' } },
  { id: 'openx', name: 'OpenX', domains: { 'openx.net': 'advertising' } },
  {
    id: 'criteo',
    name: 'Criteo',
    domains: { 'criteo.com': 'advertising', 'criteo.net': 'advertising' }
  },
  { id: 'trade-desk', name: 'The Trade Desk', domains: { 'adsrvr.org': 'advertising' } },
  { id: 'taboola', name: 'Taboola', domains: { 'taboola.com': 'advertising' } },
  { id: 'outbrain', name: 'Outbrain', domains: { 'outbrain.com': 'advertising' } },
  {
    id: 'adobe',
    name: 'Adobe',
    domains: {
      'demdex.net': 'advertising',
      'everesttech.net': 'advertising',
      'omtrdc.net': 'analytics',
      '2o7.net': 'analytics',
      'adobedtm.com': 'analytics'
    }
  },
  {
    id: 'oracle',
    name: 'Oracle',
    domains: { 'bluekai.com': 'data-broker', 'moatads.com': 'advertising' }
  },
  {
    id: 'quantcast',
    name: 'Quantcast',
    domains: { 'quantserve.com': 'advertising', 'quantcount.com': 'advertising' }
  },

  // ── identity and location data ───────────────────────────────────────────
  {
    id: 'liveramp',
    name: 'LiveRamp',
    domains: { 'rlcdn.com': 'data-broker', 'liveramp.com': 'data-broker' }
  },
  { id: 'foursquare', name: 'Foursquare', domains: { 'foursquare.com': 'location' } },
  { id: 'radar', name: 'Radar', domains: { 'radar.io': 'location' } },
  { id: 'cuebiq', name: 'Cuebiq', domains: { 'cuebiq.com': 'location' } },
  { id: 'huq', name: 'Huq', domains: { 'huq.io': 'location' } },
  {
    id: 'mapbox',
    name: 'Mapbox',
    domains: { 'events.mapbox.com': 'location', 'mapbox.com': 'infrastructure' }
  },

  // ── attribution ──────────────────────────────────────────────────────────
  {
    id: 'appsflyer',
    name: 'AppsFlyer',
    domains: {
      'appsflyer.com': 'attribution',
      'appsflyersdk.com': 'attribution',
      'onelink.me': 'attribution'
    }
  },
  {
    id: 'adjust',
    name: 'Adjust',
    owner: 'AppLovin',
    domains: { 'adjust.com': 'attribution', 'adj.st': 'attribution' }
  },
  {
    id: 'branch',
    name: 'Branch',
    domains: { 'branch.io': 'attribution', 'app.link': 'attribution', 'bnc.lt': 'attribution' }
  },
  { id: 'kochava', name: 'Kochava', domains: { 'kochava.com': 'attribution' } },
  {
    id: 'singular',
    name: 'Singular',
    domains: { 'singular.net': 'attribution', 'sng.link': 'attribution' }
  },

  // ── analytics ────────────────────────────────────────────────────────────
  { id: 'amplitude', name: 'Amplitude', domains: { 'amplitude.com': 'analytics' } },
  { id: 'mixpanel', name: 'Mixpanel', domains: { 'mixpanel.com': 'analytics' } },
  {
    id: 'segment',
    name: 'Segment',
    owner: 'Twilio',
    domains: { 'segment.io': 'analytics', 'segment.com': 'analytics' }
  },
  { id: 'mparticle', name: 'mParticle', owner: 'Rokt', domains: { 'mparticle.com': 'analytics' } },
  {
    id: 'heap',
    name: 'Heap',
    owner: 'Contentsquare',
    domains: { 'heapanalytics.com': 'analytics' }
  },
  {
    id: 'tealium',
    name: 'Tealium',
    domains: { 'tealiumiq.com': 'analytics', 'tiqcdn.com': 'analytics' }
  },
  { id: 'comscore', name: 'Comscore', domains: { 'scorecardresearch.com': 'analytics' } },
  { id: 'nielsen', name: 'Nielsen', domains: { 'imrworldwide.com': 'analytics' } },
  { id: 'optimizely', name: 'Optimizely', domains: { 'optimizely.com': 'analytics' } },
  { id: 'qualtrics', name: 'Qualtrics', domains: { 'qualtrics.com': 'analytics' } },

  // ── session replay ───────────────────────────────────────────────────────
  { id: 'fullstory', name: 'FullStory', domains: { 'fullstory.com': 'session-replay' } },
  {
    id: 'hotjar',
    name: 'Hotjar',
    owner: 'Contentsquare',
    domains: { 'hotjar.com': 'session-replay' }
  },
  {
    id: 'contentsquare',
    name: 'Contentsquare',
    domains: { 'contentsquare.net': 'session-replay' }
  },
  { id: 'uxcam', name: 'UXCam', domains: { 'uxcam.com': 'session-replay' } },
  {
    id: 'smartlook',
    name: 'Smartlook',
    owner: 'Cisco',
    domains: { 'smartlook.com': 'session-replay' }
  },
  {
    id: 'quantum-metric',
    name: 'Quantum Metric',
    domains: { 'quantummetric.com': 'session-replay' }
  },

  // ── marketing and messaging ──────────────────────────────────────────────
  {
    id: 'braze',
    name: 'Braze',
    domains: { 'braze.com': 'engagement', 'braze.eu': 'engagement', 'appboy.com': 'engagement' }
  },
  { id: 'onesignal', name: 'OneSignal', domains: { 'onesignal.com': 'engagement' } },
  {
    id: 'airship',
    name: 'Airship',
    domains: { 'urbanairship.com': 'engagement', 'airship.com': 'engagement' }
  },
  { id: 'iterable', name: 'Iterable', domains: { 'iterable.com': 'engagement' } },
  {
    id: 'clevertap',
    name: 'CleverTap',
    domains: {
      'clevertap.com': 'engagement',
      'wzrkt.com': 'engagement',
      'leanplum.com': 'engagement'
    }
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    domains: {
      'exacttarget.com': 'engagement',
      'marketingcloudapis.com': 'engagement',
      'igodigital.com': 'engagement',
      'evergage.com': 'analytics'
    }
  },
  { id: 'intercom', name: 'Intercom', domains: { 'intercom.io': 'engagement' } },

  // ── crash and performance ────────────────────────────────────────────────
  { id: 'sentry', name: 'Sentry', domains: { 'sentry.io': 'monitoring' } },
  { id: 'bugsnag', name: 'Bugsnag', owner: 'SmartBear', domains: { 'bugsnag.com': 'monitoring' } },
  {
    id: 'new-relic',
    name: 'New Relic',
    domains: { 'newrelic.com': 'monitoring', 'nr-data.net': 'monitoring' }
  },
  {
    id: 'datadog',
    name: 'Datadog',
    domains: { 'datadoghq.com': 'monitoring', 'datadoghq.eu': 'monitoring' }
  },
  {
    id: 'appdynamics',
    name: 'AppDynamics',
    owner: 'Cisco',
    domains: { 'appdynamics.com': 'monitoring' }
  },
  { id: 'dynatrace', name: 'Dynatrace', domains: { 'dynatrace.com': 'monitoring' } },
  { id: 'instabug', name: 'Instabug', domains: { 'instabug.com': 'monitoring' } },
  { id: 'embrace', name: 'Embrace', domains: { 'embrace.io': 'monitoring' } },
  { id: 'launchdarkly', name: 'LaunchDarkly', domains: { 'launchdarkly.com': 'infrastructure' } },

  // ── content delivery ─────────────────────────────────────────────────────
  {
    id: 'akamai',
    name: 'Akamai',
    domains: {
      'akamaihd.net': 'infrastructure',
      'akamaized.net': 'infrastructure',
      'akamai.net': 'infrastructure'
    }
  },
  { id: 'fastly', name: 'Fastly', domains: { 'fastly.net': 'infrastructure' } },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    domains: { 'cloudflareinsights.com': 'analytics', 'cloudflare.com': 'infrastructure' }
  }
]
