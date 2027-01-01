# Forge OS

A local-first personal health and training dashboard. Production deploys from `gh-pages` to the existing Forge Fit Netlify project.

## Modules

| Folder | Purpose |
| --- | --- |
| `index.html` | OS home dashboard |
| `fit/` | Strength programming and workout history |
| `olympus/` | Kettlebell conditioning |
| `fuel/` | Integrated nutrition diary and barcode scanner |
| `recovery/` | Subjective check-ins |
| `insights/` | Apple Health XML import, manual metrics, trends |
| `settings/` | Centralized, on-device backup and non-destructive restore |
| `shared/` | Dashboard styles and logic |
| `theme.css` | Existing Fit/Olympus common theme |
| `legacy.html` | Original program |

Keep modules as folders; use short-lived feature branches for changes. `olympus.html` and `olympus/index.html` redirect to the canonical `olympus/circuits.html` route to avoid Netlify pretty-URL collisions. No personal health data belongs in Git. Existing browser storage keys are preserved. This app does not directly connect to HealthKit or ChatGPT Health. Imports use Watch-only movement records and cardiovascular measurements across Health sources, with duplicate filtering; daily aggregates are estimates. No sleep data is required. Forge Fuel now runs within the OS; the original standalone deployment remains independent. Source is under `fuel/`, food lookup under `netlify/functions/`. Import the intended Fuel profile from a local backup; personal logs never belong in Git.

## Full OS backup

Open Settings in the global navigation to export a version 3 JSON backup for all six on-origin data keys, including legacy training. Older OS v1 and v2 backups remain supported. Restore previews the incoming coverage and merges missing data, retaining local records where conflicts occur. Separate-origin standalone Fuel is excluded. No data is uploaded. Run `node --test tests/backup.test.cjs` for backup validation and restoration tests.
