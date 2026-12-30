# Education QA — 2026-12-30

Compared [desktop 4693:934](https://www.figma.com/design/erOB5ZYdcXZ27cukPYrfZr/CultureHub-Web-Design-2026?node-id=4693-934) with a local production build, Chromium 1440 CSS px at DPR 1, fonts loaded, reduced motion, scrollbar hidden. Photos were decoded from production Sanity. Aligned the content below the existing 61px menu (80px in Figma). Used the same published query with a temporary July 1 cutoff for the two-card state, then removed the override and rebuilt for live checks.

## Comparison

Local, ignored artifacts: `.playwright-mcp/education/` contains `desktop.png`, `baseline.png`, `final.png`, Figma `state4…17.png`, browser `check4…17.png`, 50% overlays and absolute differences. State numbers 4–8 are pillars, 9–12 workshops, 13–17 CoLab. The first capture had four missing source images due to optimizer timeouts. Direct, sized Sanity requests resolved them. Adjusted column widths, title leading, row spacing, image framing and project controls.

| Section | Figma height | Final height | Mean absolute RGB difference (0–255) |
|---|---:|---:|---:|
| Heading | 257 | 257 | 8.61 |
| CoLab | 3060 | 3060 | 7.48 |
| SeoulArts | 4751 | 4751 | 14.02 |
| Higher Education | 2316 | 2316 | 7.74 |

Both slideshow frames measure 1318×774, including 1318×659 images. All five pillar selections measure 1312×604 with a 480px image row, a 720px selection and four 148px previews. Figma rounds the third variant's export to 1313px. These dimensions match; the screenshots are not identical. Differences include the required pause button, font rendering and some line breaks, image resampling, undistorted previews in place of Figma's stretched crops, the shared site shell, and live record differences. In particular, the existing project hero images differ from Figma and the second event reads “Story & Signal” rather than “Signal & Story”. Retained the Sanity records.

## Behavior and data

- Checked all 14 selectable states. With motion enabled, observed `0.3s` resizing, rapid direction reversal, selection retained on exit, and independent decks over two intervals (paused/playing: 1/1 → 1/2 → 2/3 after resume). Tested visibility pause and wrap with Jest.
- At 375, 768, 1024 and 1440px: no page overflow with a long title. Jump targets clear the fixed navigation and keyboard focus selects a pillar. Touch-emulated Chromium at 375px selected pillar 4 by tap and advanced CoLab by swipe. Local six-card DOM fixture on the shared carousel reached the last card at desktop and tablet widths.
- Ran the published GROQ with `2026-07-10T18:00:00Z` (both events) and one second later (only Story & Signal). The current-time production build hid Upcoming Courses and preserved the 13 standalone entries. `/events`, `/colab` and `/community` returned 200. Tested menu navigation to `/education` and `/education#colab`.
- `2r5hg86f/production`: validated the singleton with zero Studio validation errors. Confirmed 18 image assets, the `colab` program and ordered `eat`, `hearing-time-in-silence` projects. A repeat dry run stopped at the existing document. Both original events and projects remain. No placeholders or preview drafts created.
- Studio browser required a login, so the editor tabs were not checked interactively. Studio build and schema tests passed. Separate Studio `tsc --noEmit` reports existing `festivalType.ts` rule typing errors and missing `react-dom/server` declarations in `editorial-schema.test.ts`.

## Review follow-up

- The original build served a stale response with `s-maxage=30`. After changing the Education fetch to `no-store`, Next built a dynamic route. Chromium received HTTP 200 with `private, no-cache, no-store, max-age=0, must-revalidate`, three section links, 13 past CoLab courses and no upcoming event links.
- Reversing the session order in a read-only GROQ projection reproduced an early cutoff. After the fix, both the published and reversed projections returned both courses at `2026-07-10T14:00:00-04:00`, only Story & Signal at `2026-07-10T18:00:01Z`, and neither in December. Jest covered overlapping date ranges and partial sections, including keeping intro text when its photo is absent.
