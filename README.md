# Forge OS

A local-first personal health and training dashboard. Production deploys from `gh-pages` to the existing Forge Fit Netlify project.

## Modules

| Folder | Purpose |
| --- | --- |
| `index.html` | OS home dashboard |
| `fit/` | Strength programming and workout history |
| `olympus/` | Kettlebell conditioning |
| `fuel/` | Link to existing Forge Fuel (migration pending) |
| `recovery/` | Subjective check-ins |
| `insights/` | Apple Health XML import, manual metrics, trends |
| `shared/` | Dashboard styles and logic |
| `theme.css` | Existing Fit/Olympus common theme |
| `legacy.html` | Original program |

Keep modules as folders; use short-lived feature branches for changes. `olympus.html` and `olympus/index.html` redirect to the canonical `olympus/circuits.html` route to avoid Netlify pretty-URL collisions. No personal health data belongs in Git. Existing browser storage keys are preserved. This app does not directly connect to HealthKit or ChatGPT Health. Imports use Watch-only movement records and cardiovascular measurements across Health sources, with duplicate filtering; daily aggregates are estimates. No sleep data is required. Fuel retains its original hosting and browser data until a deliberate source/data migration.
