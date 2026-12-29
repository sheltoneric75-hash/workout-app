# Forge Fuel

Integrated version of the user-provided Forge Fuel source. The original standalone site remains independent and is not altered.

- `index.html`, `app.js`, `style.css`: diary, macros, saved foods, recipe builder, barcode scanning and profiles. Uses the existing `forgeV1` localStorage key on the OS origin; independent of the standalone origin.
- `../netlify/functions/foods.mjs`: GET `/api/foods` for USDA FoodData Central / Open Food Facts lookups. Set `USDA_API_KEY` in the OS Netlify site's Functions environment if needed; otherwise limited DEMO_KEY is used. Never commit credentials.
- Profile → export a JSON backup in the existing standalone app, then import only the intended profile in the OS app. Existing logged days and targets are kept on conflict. Health and nutrition data remain local; search terms and barcodes go through the lookup function.
- `node fuel/test.cjs` tests diary, macros, profile merge and mock API requests. Camera access requires a real HTTPS device test.
