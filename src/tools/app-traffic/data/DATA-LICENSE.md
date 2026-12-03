# Tracker data license

The code in this repository and the tracker data in this folder are licensed separately.

## `adguard-trackers.json` and `adguard-trackers.meta.json`

Adapted from the [AdGuard companies database](https://github.com/AdguardTeam/companiesdb),
which builds on data from [WhoTracks.me](https://whotracks.me). Licensed under
[Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/).

**Changes made:** AdGuard's categories are mapped to this tool's categories, and every field
except each domain's company and category is removed. `scripts/import-trackers.mjs` does the
conversion and records the date of the AdGuard data used.

## `trackers.ts`

Plaintext Privacy's hand-curated list. The app shows it combined with the AdGuard data, so it
is also shared under **CC BY-SA 4.0**.

## Credit

The attribution required by CC BY-SA appears on the tool page itself, in the
"Where this information comes from" section, alongside the date of the AdGuard data.
