# Notes for AI agents working on this repo

- UI, copy, and layout work follows **antislop** (MIT, github.com/miqdadbadjuber/anti-slop), vendored in `.claude/skills/antislop*`. The owner chose mode **during**: apply the rules while building and finish with the Delivery Gate. Load `.claude/skills/antislop/SKILL.md` plus `antislop-ui`, and `antislop-copywriting` / `antislop-layoutmobile` when relevant.
- Direction lives in `DESIGN.md` (palette, type, dials, identity motif). Follow it.
- Content comes from the owner's Google Sheet (see README). Do not hardcode content that belongs in the Sheet.
- Every UI string goes through `lib/i18n.js` (EN dictionary keyed by the Indonesian text).
