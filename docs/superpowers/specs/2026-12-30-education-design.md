# Education page design

CultureHub visitors should be able to find an upcoming CoLab course, explore the SeoulArts partnership and discover higher education programs on one page. Editors should be able to maintain the page between seasons without manufacturing events for historical courses.

## Scope and navigation

Use the [Education desktop frame 4693:934](https://www.figma.com/design/erOB5ZYdcXZ27cukPYrfZr/CultureHub-Web-Design-2026?node-id=4693-934) on [canvas 4538:10824](https://www.figma.com/design/erOB5ZYdcXZ27cukPYrfZr/CultureHub-Web-Design-2026?node-id=4538-10824). Use its component variants for interactive states. Loose studies, notes and source photos inform the work; they are not additional sections. Keep the shared menu and footer. Link Education to `/education` and CoLab to `/education#colab`. The heading, introduction and jump buttons lead to `#colab`, `#seoularts`, `#higher-education` in that order. Keep anchors stable when labels change and headings visible below sticky navigation.

## Editorial contract

One `educationPage` singleton in the existing Studio, grouped into overview, CoLab, SeoulArts and Higher Education. Fixed composition; editable headings, prose, links, images, alt text, captions, credits and ordered lists. No separate course documents. Use text for year ranges and terms. Preserve editor order and Sanity keys. Missing optional lists collapse with their headings and spacing. Use existing project/event records as the authority for their content.

| Area | Editable content and behavior |
| --- | --- |
| Overview `4694:3652` | Heading and intro, with jump labels from section titles. Follow Community's responsive navigation. |
| CoLab `4808:7907` | Title, lead, description, image on right. Upcoming Courses heading and program reference set to CoLab. Independent captioned slideshow. Selected Past Courses heading and standalone rows: year label, title, teaching artists, optional link. Seed 13 rows, 7 left and 6 right. |
| SeoulArts `4808:7940` | Title, intro image on left, lead and description. Mission copy with inline emphasis, five ordered image/label pairs. Featured Projects heading and ordered, unique project references. Use the site's featured project cards, artist/people logic, links, arrows and mobile carousel. |
| X-Lab `5011:9734`, Internships `5011:9733` | Each has title, lead, description and image; image right then left. |
| Telematic CultureHub Courses `4798:7806` | Title, description and six initial rows split 3/3. Term, years, course title, connected cities, optional partner institution, instructors. Preserve arrows, multiple years and diacritics. |
| Higher Education `4808:7984` | Title and intro. College Courses has two independent lists with dark header bars: Selected Past Courses (course/institution) and Selected Guest Teaching (course/instructor and institution credit). |
| Continuing Education `4921:4157` | Title, description with editable email link, separate workshop slideshow and Selected Past Workshops title plus five initial workshop/instructor entries split 3/2 under one dark band. |

For split lists, fill down the left column first, giving it the extra row. Use natural reading order on mobile; don't store spacer entries. Preserve null-safe rendering for incomplete data. A missing singleton returns the site's 404.

## Interaction decisions

**Upcoming Courses `4703:3681`.** Show all published, linkable CoLab events through the end of the last session, including in-progress courses, ordered by first start ascending. Match the Events page cutoff (last end ≥ current instant). No five-event cap. Hide the entire block when empty. Use the existing `Carousel`, two cards per desktop view, arrows only above two cards, stacked on mobile. Show event icon, program short label, compact date range, location, title and hero linking to `/events/{slug}`. Keep existing callers' defaults.

**[CoLab slideshow](https://www.figma.com/design/erOB5ZYdcXZ27cukPYrfZr/CultureHub-Web-Design-2026?node-id=5020-11704) and [Workshops slideshow](https://www.figma.com/design/erOB5ZYdcXZ27cukPYrfZr/CultureHub-Web-Design-2026?node-id=5011-9801).** One new component, separate state and content. Seed five and four slides respectively, in the order of the highlighted numbers (CoLab variant names 3 and 4 are reversed). Show the current photo, caption including any credit, numbered controls with a clear current state, and a compact pause/play control. Autoplay wraps. Allow keyboard, click and swipe. Zero slides render nothing; one shows a still and caption only.

**[SeoulArts five pillars `4982:2132`](https://www.figma.com/design/erOB5ZYdcXZ27cukPYrfZr/CultureHub-Web-Design-2026?node-id=4982-2132).** Start at 1. Hover, focus or tap a preview or number to select it; retain the last selection on exit. Animate widths together at constant overall width and height. Reveal a full image through a clipping window while the others contract to dim previews. Keep the number above, active image and number/label below in sync. No cycling or page-turn animation. Labels in order: Art in a Global Context; Interdisciplinary Collaboration; Development of New Forms; Convergence of Art, Technology, and Science; Ecology and Sustainability.

**Approved interactions.** Use the Community slideshow's five-second interval. Pause temporarily on hover, focus within the slide navigation or hidden document; explicit pause persists. Reduced motion starts paused and removes transition motion. Use a 300ms ease-in-out pillar transition; no image stretching or pointer-driven oscillation. Make small-screen number targets easy to tap. Use native buttons, visible focus, descriptive names and selected states. Exact CSS, image sizing strategy and internal component boundaries are builder decisions.

## Visual targets

- At 1440 CSS px: CH Lite `#F2FBFD`, CH Midnite `#0A0018`, main ink `#020721`, 64px gutters, 1312px main rail. Respect local overrides: centered 1318×659 slideshow images, 24px gaps and bottom padding, grey `#B4B4B4` Brook italic 12px caption, Brook 24px numbers.
- Header frame 257px tall, 32px vertical inset, 40px Milling bold heading, 16px jump gaps, 616px intro. 28px Milling bold section titles/leads, 24px light body, 1px rules, 24px vertical title padding. Intro pairs: roughly 632px copy and 655×659 image, 32px top/bottom. Use the frame's alternating alignments.
- Desktop cards: ~635px wide, 40px gap, 423px bordered images, 18px inner gaps. Course metadata Brook 16px uppercase. List rows use 100px baseline where specified, 20px Brook years, 24px bold Milling titles, 24px italic Brook instructor credits for CoLab and telematic rows. Allow long content to grow.
- Mission `4982:1993`: 64px padding, centered 857px copy, 32px gap. Gallery 1312×480 = one 720×480 + four 148×480 panels, no gaps; check individual preview crops and 50% black overlays against variants. Separate controls, photos and label by 24px.
- No mobile frame on this canvas. Use site breakpoints, 24px mobile gutters, stacked columns and accessible tap/focus selection. Scale images and allow text wrapping; no page-level horizontal scrolling. Match desktop section geometry without fixing whole sections to the height of the sample copy.

## Content, publication and acceptance

The requested implementation includes publishing real content in the configured Sanity dataset (`2r5hg86f/production`). Recheck it before writing. Match existing assets first, import missing original photos from Figma with appropriate crops/hotspots, and populate the new singleton from the main frame and component states. Protect existing edits and drafts on reruns. Do not publish placeholders, overwrite source records or use local image substitutes for acceptance.

Read-only inventory on 2026-12-30: CoLab slug `colab`; projects `eat` and `hearing-time-in-silence` in that order; events `loops-and-loops` and `story-and-signal` run July 6–10 and 13–17, 2026. No published Education singleton or conflicting `education` slug found. The second event's Sanity title “Story & Signal” wins over the Figma upcoming card “Signal & Story”.

1. Compare a local historical render as of `2026-07-01T00:00:00Z` using those real records. Keep the live cutoff current. Verify the off-season state separately. No placeholders expected. If needed, isolate temporary project/event drafts to preview, record IDs and revisions, remove temporary references and delete only those newly created drafts after QA, even on failure. Confirm their absence and the survival of real records.
2. Render with actual Sanity images and site fonts. Compare section screenshots at 1440px, 1× against Figma exports, plus every slideshow and pillar state. Pause motion deterministically. Overlay and diff, adjust layout, typography and crops, and recapture until no unexplained visible deviations remain. Use ≤1 CSS px for measured edges; document content, rasterization, pause-control and shared chrome differences separately. The live shell reserves 61px versus Figma's 80px menu; align comparisons at the content origin.
3. Check mobile, tablet, keyboard, touch, reduced motion, resize and long content. Confirm production-mode rendering uses published content, real time and no QA overrides. Keep a short evidence log of comparisons, exceptions and cleanup. Planning itself makes no dataset changes.
