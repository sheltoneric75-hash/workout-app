# Forge Fit demo library

Match a video to the exact exercise name in the player's catalog (`../demos.js`), not to the workout week. Each unique movement is added once and automatically appears for every occurrence. No workout data or storage keys are modified by the read-only player.

**Avatar:** Bronze Olympian. Motion-only H.264 MP4 clips, 11 seconds (two controlled 4-second reps plus a 3-second hold), with app-rendered progressive cues and a single persistent checklist. The original hammer curl is 576×626; subsequent motion clips are 576×576. Check equipment, form, and visible motion from start to peak and back before publishing.

## Coverage

| Exercise | Asset | Batch |
| --- | --- | --- |
| Hammer curl | hammer-curl-motion.mp4 | Pilot |
| Low incline DB press | low-incline-db-press.mp4 | Push 1 |
| DB floor press | db-floor-press.mp4 | Push 1 |
| Cable lateral raise | cable-lateral-raise.mp4 | Push 1 |
| Rope pushdown | rope-pushdown.mp4 | Push 1 |
| DB lateral raise | db-lateral-raise.mp4 | Push 1 |

Next batch starts with single-arm pressdown, then unique Pull & Hips movements. Skip generic walking/cardio entries and Olympus for now. Existing workout weeks share each video; do not create duplicate assets for repeated movements.
