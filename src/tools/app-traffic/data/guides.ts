/**
 * Links back to plaintextprivacy.org guides. Kept in one place so a renamed
 * guide only needs changing here. Titles match the main site's index.json
 */

export const MAIN_SITE = 'https://plaintextprivacy.org'

export interface GuideLink {
  slug: string
  title: string
  why: string
}

export const GUIDES = {
  iphone: {
    slug: 'iphone',
    title: 'iPhone',
    why: 'Turn off cross-app tracking requests and limit which apps can see your location.'
  },
  android: {
    slug: 'android',
    title: 'Android',
    why: 'Delete your advertising ID and audit which apps can use your location and other permissions.'
  },
  socialMedia: {
    slug: 'social-media',
    title: 'Social media',
    why: 'Several of your apps send data to social platforms. Limit what they can link to your account.'
  },
  deGoogle: {
    slug: 'de-google',
    title: 'De-Googling',
    why: 'Google services show up across many of your apps. See where you can cut back.'
  },
  dataBrokers: {
    slug: 'data-brokers',
    title: 'Data brokers',
    why: 'Location or identity data companies appeared. Opt out of the brokers that resell it.'
  },
  appAlternatives: {
    slug: 'app-alternatives',
    title: 'Apps',
    why: 'Swap the worst offenders for apps that do the same job without the tracking.'
  }
} satisfies Record<string, GuideLink>

export const guideUrl = (slug: string): string => `${MAIN_SITE}/guides/${slug}`
