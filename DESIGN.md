# DESIGN.md: website Aldo Jusman

Direction for every page of this site. antislop (see `CLAUDE.md`) is the filter; this file is the direction.

## What the site is
A travel and food creator's site that works like "a travel agent, but easier": the places Aldo has been, the ones he recommends, ready itineraries with budgets, the gear he packs, and community features (tips, open trips, a personal map). Audience: Indonesian travellers in their 20s and 30s who follow Aldo on TikTok and Instagram, mostly on phones. Bilingual ID/EN.

## Design Read
Reading this as: creator travel guide for young Indonesian travellers, in a warm travel-journal style, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

- ENERGY 2: friendly and confident, not loud. Photos carry the excitement.
- RHYTHM 3: home sections must differ from each other (photo hero, map, editorial picks, ticket, product shelf, list, about).
- MOTION 2: one short reveal per section on scroll, hover states. Nothing loops. Respect `prefers-reduced-motion`.

## Palette (2 core + 1 accent)
- Paper `#faf6ef` (background), Card `#ffffff`, Line `#ece4d8`
- Ink `#1d2a2f` (text, dark surfaces), Muted `#5f6e73` (secondary text, AA on paper)
- Teal `#0f766e`: links, "visited" on the map
- Accent `#c4472a` (chili red, 4.9:1 with white text): the one primary action per screen and "recommended" pins. Never decoration.

## Type
- Display: Fraunces (serif, journal/magazine voice) for H1/H2 and big numbers.
- Text: Plus Jakarta Sans (Indonesian-designed sans) for everything else.
- No uppercase labels with wide tracking, no monospace display.

## Identity motif
The boarding-pass ticket: a dark card with a perforated tear line and notched edges. Used for the itinerary teaser and the partnership card. Do not use it for anything else, so it stays meaningful.

## Shapes
Radius 18px for cards, 12px for buttons and images, 999px only for chips and the language switch. Shadows only on the map card and the floating nav.

## Copy
Casual Indonesian ("aku", "kamu"), short sentences, no em dash, no emoji in headings or buttons on the home page. CTAs say what happens ("Lihat itinerary", "Kirim DM Instagram"), never "Get started".

## Second motif: passport stamp
The home page counters (negara, kota, kuliner) are passport stamps: a double-line rounded border in teal, ink and chili, each tilted slightly. Only for these counters.

## Breadcrumb
Every page except home shows `Beranda › Halaman › Negara › Kota` (or the trip name) above the title. Earlier levels are links, the current level is plain bold text.

## Third motif: flight route divider
Between home sections: a dashed curved route line with a small plane in the middle, alternating curve direction. Only as a section divider.

## Fitur lainnya
Tinted cards, one tint per feature, each showing a real preview from the Sheet (latest tip, next open trip). No empty decoration.
