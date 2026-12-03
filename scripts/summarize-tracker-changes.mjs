#!/usr/bin/env node
/**
 * Compares freshly imported AdGuard data with the committed version and writes
 * a Markdown summary for the PR. Usage: node scripts/summarize-tracker-changes.mjs [file]
 *
 * Only domain and company changes count, since AdGuard's date changes daily.
 * Prints changed=true|false, also written to $GITHUB_OUTPUT in Actions
 */
import { execFileSync } from 'node:child_process'
import { appendFile, readFile, writeFile } from 'node:fs/promises'

const DATA = 'src/tools/app-traffic/data/adguard-trackers.json'
const SAMPLE = 25

const committed = (() => {
  try {
    return JSON.parse(execFileSync('git', ['show', `HEAD:${DATA}`], { encoding: 'utf-8' }))
  } catch {
    return { companies: [], domains: {}, source: {} }
  }
})()
const current = JSON.parse(await readFile(DATA, 'utf-8'))

/** domain → "Company (category)", so renames and recategorizations show up */
const describe = (data) =>
  new Map(
    Object.entries(data.domains).map(([domain, [index, category]]) => [
      domain,
      `${data.companies[index]?.[1] ?? '?'} (${category})`
    ])
  )

const before = describe(committed)
const after = describe(current)
const added = [...after.keys()].filter((d) => !before.has(d)).sort()
const removed = [...before.keys()].filter((d) => !after.has(d)).sort()
const changed = [...after.keys()].filter((d) => before.has(d) && before.get(d) !== after.get(d)).sort()
const hasChanges = added.length + removed.length + changed.length > 0

const list = (title, domains, line) => {
  if (domains.length === 0) return ''
  const shown = domains.slice(0, SAMPLE).map(line).join('\n')
  const more = domains.length > SAMPLE ? `\n- …and ${domains.length - SAMPLE} more` : ''
  return `\n### ${title} (${domains.length})\n${shown}${more}\n`
}

const summary = `## Tracker data update

AdGuard data: ${committed.source?.upstreamUpdated ?? 'none'} → ${current.source.upstreamUpdated}

| | Before | After |
|---|---|---|
| Domains | ${before.size} | ${after.size} |
| Companies | ${committed.companies.length} | ${current.companies.length} |
${list('Added', added, (d) => `- \`${d}\` → ${after.get(d)}`)}${list('Removed', removed, (d) => `- \`${d}\` (was ${before.get(d)})`)}${list('Changed', changed, (d) => `- \`${d}\`: ${before.get(d)} → ${after.get(d)}`)}
Before merging, skim the lists above for anything that would mislabel a company people care about. To override an entry, add the domain to \`src/tools/app-traffic/data/trackers.ts\`, which always wins.

Then bump \`TRACKER_LIST_REVIEWED\` in \`src/tools/app-traffic/data/sources.ts\` only if you also reviewed our own list.
`

const outFile = process.argv[2]
if (outFile) await writeFile(outFile, summary)
console.log(`changed=${hasChanges}`)
console.log(`added ${added.length}, removed ${removed.length}, changed ${changed.length}`)
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${hasChanges}\n`)
