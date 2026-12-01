# Plaintext Privacy Apps

Small privacy tools for **apps.plaintextprivacy.org**. Everything runs in the browser: files people open
here are never uploaded, and the site's security policy stops the page from making any network request
once it has loaded.

The first tool, **Who are your apps talking to?** (`/app-traffic`), reads an iPhone App Privacy Report
or an Android PCAPdroid export and shows which companies each app contacted, grouped by what those
companies do. It links to the matching Plaintext Privacy guides.

Same stack and code style as the main site: React 18, TypeScript, Vite 6, Tailwind 3, React Router 7,
Vitest, Prettier (no semicolons, single quotes, no trailing commas, width 100).

## Commands

```sh
npm install
npm run dev          # local dev server (no security headers, see below)
npm test             # Vitest
npm run typecheck
npm run preview:cf   # build, then serve the real build with Wrangler, headers included
npm run deploy       # build and deploy to Cloudflare
```

## Setting up the subdomain

You don't need to buy anything: subdomains of a domain you own are free. `wrangler.jsonc` already
contains:

```jsonc
"routes": [{ "pattern": "apps.plaintextprivacy.org", "custom_domain": true }]
```

On the first `npm run deploy`, Cloudflare creates the `apps` DNS record and its certificate for you.
If you'd rather click through it: Workers & Pages → `plaintextprivacy-apps` → Settings → Domains &
Routes → Add → Custom domain. Either way, don't create the DNS record yourself first: Cloudflare won't
attach a Custom Domain to a hostname that already has a CNAME.

`workers_dev` and `preview_urls` are off, so the site is only served at the real address.

## How the privacy promise is enforced

| What | Where |
| --- | --- |
| No server code. Static files only, so there's nothing that could receive data | `wrangler.jsonc` (no `main`) |
| `connect-src 'none'`: no fetch, XHR, WebSocket or beacon, from the page or the worker | `public/_headers` |
| Same-origin scripts, styles, fonts and worker only; no framing; `no-referrer` | `public/_headers` |
| Parsing in a Web Worker. Only a summary comes back to the page | `lib/analysis.worker.ts` |
| Timestamps, IPs, ports, browser activity and in-app websites dropped while parsing | `lib/parseIos.ts`, `lib/parsePcapdroid.ts` |
| Results in React state only: no localStorage, nothing in the URL | `AppTrafficPage.tsx` |
| The worker starts on page load, so "load, go offline, then add your file" works | `lib/runAnalysis.ts` |

Because this site is assets-only, Cloudflare applies `_headers` to every response, including the SPA
fallback. The dev server doesn't use `_headers`; use `npm run preview:cf` to test the real headers.

## Project layout

```
src/
  App.tsx                     routes: one per tool
  pages/ToolsIndexPage.tsx    the start page; add new tools to TOOLS
  components/layout/          header and footer
  tools/app-traffic/
    AppTrafficPage.tsx
    components/               privacy promise, export steps, file picker, results
    lib/                      parsers, analysis, worker
    data/
      trackers.ts             domain → company + category (STARTER LIST, see below)
      categories.ts           labels, descriptions and colours
      apps.ts                 friendly names for common apps, browser list
      guides.ts               links back to plaintextprivacy.org
    sample/                   made-up report for the "try sample data" button
```

## The tracker list

`data/trackers.ts` is a hand-made starter list of 75 companies, enough for v1. Before launch,
decide where the list comes from long-term:

- **DuckDuckGo Tracker Radar:** the most complete, but CC BY-NC-SA (non-commercial). Your consulting
  side may make that a problem.
- **Exodus Privacy** and **Disconnect:** check their current licences before bundling.
- **Keep curating your own:** the format is simple, and an import script could generate it.

Tests check that no domain is listed twice and every category exists. The most specific domain wins, so
you can add `ads.example.com` as advertising even if `example.com` is listed as infrastructure.

## Adding a tool

1. Put it in `src/tools/<name>/` with its own page component.
2. Add a route in `App.tsx` and an entry in `TOOLS` in `ToolsIndexPage.tsx`.
3. If it needs anything beyond same-origin files, it will hit the CSP. That's on purpose. Think hard
   before loosening `public/_headers`, because the policy covers every tool on the subdomain.

## Verified before handoff

- `tsc`, 48 Vitest tests, Prettier, production build
- The built site served by `wrangler dev` with the real `_headers` and loaded in headless Chrome:
  - no CSP violations on `/`, `/app-traffic` or an unknown path
  - the worker loads when the page opens
  - with the browser offline, both an iPhone report and a PCAPdroid CSV were analysed
  - zero network requests after page load
  - a deliberate `fetch()` and `sendBeacon()` to another site were both blocked
- Layout checked at desktop and iPhone widths

## Check with real files before launch

- **iPhone:** the parser follows Apple's App Privacy Report format (`networkActivity` and `access`
  records). The sample file is synthetic, so run one real export through it.
- **PCAPdroid:** the CSV header was taken from PCAPdroid's source code
  (`IPProto,SrcIP,...,App,PackageName,Proto,Status,Info,...`). Run one real "Save as CSV" export through
  it too. The button names in the Android steps (Start, Stop, Connections, Save as CSV) also come from
  PCAPdroid's source.
- **Licence:** the main repo is MIT for code. Copy its `LICENSE.txt` here if you want the same terms.

## Ideas for v2

- The app picker and mockup catalog (pick a popular app, see its embedded SDKs and representative data)
- More file formats (TrackerControl)
- Spanish, following the main site's `/es/` approach
