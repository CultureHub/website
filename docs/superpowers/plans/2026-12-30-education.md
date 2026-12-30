# Education Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish one Sanity-managed `/education` page matching CultureHub's desktop design, with live CoLab courses, two independently controlled slideshows and an expanding SeoulArts gallery.

**Architecture:** Follow the Community page's fixed sections and the Watch singleton's Studio safeguards. One typed, published GROQ projection supplies the server-rendered page, including courses and curated projects. Keep client state local to the jump navigation, existing carousels, slideshows and pillar selector.

**Tech Stack:** Existing pnpm packages: Sanity Studio 5, GROQ, Sanity TypeGen, Next.js 16 App Router, React 19, TypeScript, Tailwind 4, node:test, Jest/Testing Library. Use browser tooling for visual QA.

**Spec:** [Approved Education design, dimensions, Figma links and acceptance criteria](../specs/2026-12-30-education-design.md)

## Global Constraints

- `/education` → `#colab`, `#seoularts`, `#higher-education`. Use desktop `4693:934` at 1440 CSS px, 1×; keep the shared menu and footer. Use site mobile patterns.
- One `educationPage` singleton. Sanity owns content, image crops and list order. Preserve `_key`, alt text and credit. Existing Sanity records win over Figma copy.
- All published CoLab courses through the final session, no cap, ascending first start. Hide empty; show desktop arrows only above two cards. Past courses are standalone.
- Autoplay every 5,000ms with pause/play and temporary pause on hover, navigation focus or hidden document. Pillars resize over 300ms ease-in-out and retain selection. Reduced motion starts paused and switches instantly.
- Publish real content to `2r5hg86f/production` during implementation. Never publish QA placeholders. Delete only run-created temporary projects/events after comparison, including on failure.
- Use Sanity-served photos for every acceptance screenshot. No hardcoded sample data, publicly selectable test clock or global styling changes to match a single frame.

## Review Focus

1. A multi-day course with an offset timestamp remains visible at its final instant and disappears immediately after it (Tasks 2, 8).
2. Six courses must all be reachable, but zero, one and two must not produce dead controls (Task 3).
3. Pausing a slideshow must survive a hover/focus cycle, a hidden tab and interaction with the other slideshow (Task 4).
4. A moving preview edge must not cause flicker or lose the user's selection on pointer exit, touch or keyboard navigation (Task 5).
5. Rerunning the seed or interrupting QA must preserve existing drafts, published records and edits while leaving no temporary records behind (Tasks 7, 8).

---

## File map and sequencing

Paths below are from the repo root. `E/` means `client/src/components/Education/`; `T/` means `client/__tests__/`. Run commands from the root. Use the repo's existing pnpm installations. Keep generated schema/types with the change that produced them. Stage only each task's listed changes.

| Task | Boundary | Depends on |
| --- | --- | --- |
| 1 | Studio singleton and editorial validation | — |
| 2 | Typed Education query and data normalization | 1 |
| 3–5 | Upcoming cards, numbered slideshow, pillar selector | 2 |
| 6 | Page sections, navigation and responsive layout | 3–5 |
| 7 | Reusable content import and publication | 1, 2, 6 |
| 8 | Live data, visual alignment and cleanup | 7 |

### Task 1: Give editors one Education document

**Files:** Create `sanity/schemaTypes/educationPageType.ts`, `sanity/schemaTypes/shared/educationFields.ts`, `sanity/tests/education-schema.test.ts`. Modify `sanity/schemaTypes/index.ts:15–31`, `sanity/structure/index.ts:3–25`, `sanity/sanity.config.ts:16–26`. Regenerate `sanity/schema.json`, `client/src/sanity/types.ts`.

**Interface:** Export `educationPageType` (`name: 'educationPage'`, document ID `educationPage`). Group `heading`, `introText`, `coLab`, `seoulArts`, `higherEducation` in Overview, CoLab, SeoulArts and Higher Education Studio tabs. The latter three are objects with the fields below.

| Object | Fields, in editorial order |
| --- | --- |
| `coLab` | `title`, `intro`, `upcomingTitle`, `program` → program, `slides[]`, `pastTitle`, `pastCourses[]{yearLabel,title,teachers,href?}` |
| `seoulArts` | `title`, `intro`, `mission`, `pillars[]{image,label}`, `projectsTitle`, `featuredProjects[]` → project, `xLab{title,intro}`, `internships{title,intro}`, `telematicTitle`, `telematicDescription`, `telematicCourses[]{term,years,title,cities,partner?,teachers}` |
| `higherEducation` | `title`, `description`, `collegeTitle`, `coursesTitle`, `courses[]`, `guestTitle`, `guestTeaching[]`, `continuingTitle`, `continuingDescription`, `slides[]`, `workshopsTitle`, `workshops[]` |

`intro` = `{lead,body,image}`. Each slide = `{image,caption}` with optional `image.credits`. The three Higher Education listing arrays share `{title,credit}`. Use strings for labels, terms, years and credits, multiline text for plain descriptions, restricted Portable Text for `mission` (emphasis) and `continuingDescription` (link with `href`, including `mailto:`). `href?` on past courses accepts relative site paths or HTTP(S).

- [ ] **1. Red:** Follow `sanity/tests/watch-schema.test.ts` for validators. Write these assertions against exported `validatePillars` and `validateProjects` in `educationFields.ts`; run `pnpm -C sanity test` and confirm the missing module failure.

```ts
test('five complete pillars and unique project identities', () => {
  const five = Array.from({length: 5}, (_, i) => ({label: `P${i}`, image: {asset: {_ref: `image-${i}`}}}))
  assert.equal(validatePillars(five), true)
  for (const value of [five.slice(1), [...five, five[0]], [...five.slice(1), {label: ' '}]])
    assert.notEqual(validatePillars(value), true)
  assert.equal(validateProjects([{_ref: 'b'}, {_ref: 'a'}]), true)
  assert.notEqual(validateProjects([{_ref: 'a'}, {_ref: 'drafts.a'}]), true)
})
```

- [ ] **2. Implement** `validatePillars(items?: {label?: string; image?: {asset?: {_ref?: string}}}[]): true | string` and `validateProjects(items?: {_ref?: string}[]): true | string`, using `canonicalId` from `shared/editorial/content.ts`. Wire to `rule.custom`. Use `defineField`, `defineArrayMember`, local image fields spreading `imageField` with `options.hotspot: true` and the existing required alt/optional credits. Use `programField` restricted to slug `colab`. Require the program, main sections, titles, five pillars and complete supplied rows. Allow empty optional collections. Give image and course rows meaningful Studio previews.
- [ ] **3. Register** the schema, add a pinned Studio document, filter it from generic lists and creation templates, and suppress duplicate like Watch. Run `pnpm -C sanity test`, `pnpm -C sanity typegen` and `pnpm -C sanity build`. Expect green tests, generated `EducationPage` and a successful Studio build. In `pnpm -C sanity dev`, inspect the four tabs and try a duplicate project and four pillars without saving production edits.
- [ ] **4. Commit** the listed files: `git commit -m "feat: model the Education page as a Sanity singleton"`.

### Task 2: Fetch the page and all qualifying courses

**Files:** Create `client/src/sanity/education-data.ts`, `T/sanity/education-data.test.ts`. Regenerate `client/src/sanity/types.ts`. Reference `client/src/sanity/queries.ts:218–229,268–281,479–494` and `client/src/components/ProgramPage/FeaturedProjects.tsx:9–16`.

**Interface:** `getEducationPage(asOf?: string): Promise<EducationData | null>`; export `EducationData` from the normalized non-null `GetEducationPageQueryResult`, including top-level `upcomingCourses` and `seoulArts.featuredProjects`. Export `EducationSlide`, `Pillar` and `CourseCard` from those array element types. Keep `asOf` server-side.

- [ ] **1. Red:** Mock the client as in `T/sanity/watch-data.test.ts`. Test missing page and an ordered reference array containing unresolved, unlinked and repeated projects. Use `pageFixture` with the Task 1 shape and `project(id)` supplying `_id`, `title`, `slug.current` and a hero asset. Run `pnpm -C client test --runInBand education-data` and expect missing loader.

```ts
fetch.mockResolvedValueOnce(null)
expect(await getEducationPage()).toBeNull()
fetch.mockResolvedValueOnce({...pageFixture, seoulArts: {...pageFixture.seoulArts,
  featuredProjects: [project("b"), null, {...project("x"), slug: null}, project("a"), project("b")]}})
const page = await getEducationPage("2026-07-01T00:00:00Z")
expect(page?.seoulArts.featuredProjects.map(p => p._id)).toEqual(["b", "a"])
expect(fetch.mock.calls.at(-1)?.slice(1)).toMatchObject([
  {asOf: "2026-07-01T00:00:00Z"}, {perspective: "published", next: {revalidate: 30}}
])
```

- [ ] **2. Query** with one static `defineQuery` named `getEducationPageQuery` scoped to `*[_type=="educationPage" && _id=="educationPage"][0]`. Explicitly project Task 1 fields, `_key`, full Portable Text blocks, `image{asset,alt,credits,crop,hotspot}` and project references in array order using the Program projection plus crop/hotspot. Put this subquery directly in the root projection so `^` is the singleton:

```groq
"upcomingCourses": *[
  _type == "event" && defined(^.coLab.program._ref) && ^.coLab.program->slug.current == "colab" &&
  program._ref == ^.coLab.program._ref && defined(slug.current) && slug.current != "" &&
  defined(title) && count(dateTimes) > 0 && defined(dateTimes[0].start) &&
  dateTime(dateTimes[-1].end) >= dateTime($asOf)
] | order(dateTime(dateTimes[0].start) asc, _id asc) {
  _id, title, "slug": slug.current, dateTimes, locationShort, timezoneLabel,
  "program": program->{title,shortLabel}, heroImage{asset,alt,crop,hotspot}
}
```

- [ ] **3. Normalize** after `pnpm -C sanity typegen`. Default to the current ISO instant, published perspective, `next.revalidate: 30`. Don't call `getUpcomingEventsByProgram`: it filters by first start and caps results. Normalize optional arrays to `[]`, drop incomplete slides/pillars, skip blank/unlinked cards and unresolved projects, retain the first occurrence per project ID. Keep `people` and reverse `artists` for existing project credit resolution. Avoid unsafe casts.
- [ ] **4. Verify** `pnpm -C client test --runInBand education-data` and `pnpm -C client typecheck` pass. Test the predicate read-only in Vision with the published CoLab ID substituted for the parent reference: July 10 2026 `18:00:00Z` includes `loops-and-loops`; `18:00:01Z` excludes it and includes `story-and-signal`. Repeat against the real singleton in Task 8. Mock results alone don't prove filtering.
- [ ] **5. Commit:** `git commit -m "feat: load published Education content and ongoing CoLab courses"`.

### Task 3: Reuse Carousel for upcoming courses

**Files:** Modify `client/src/components/Carousel.tsx:13–94`. Create `E/UpcomingCourses.tsx`, `T/components/UpcomingCourses.test.tsx`. Reference `client/src/components/UpcomingEvents.tsx`, `client/src/util/event-date.ts` and `client/src/components/MediaTagIcon.tsx`.

**Interface:** `CarouselProps.showArrows?: boolean` defaults to `true`. `UpcomingCourses({title,courses}: {title:string; courses:CourseCard[]})` returns a section or null.

- [ ] **1. Red:** Render real Carousel with a `course(i)` fixture providing a distinct slug and title, two dates and program. Run `pnpm -C client test --runInBand UpcomingCourses`; expect missing component.

```tsx
it.each([0,1,2,3,6])("renders %i courses with controls only for overflow", count => {
  render(<UpcomingCourses title="Upcoming Courses" courses={Array.from({length: count}, (_,i) => course(i))}/>)
  expect(screen.queryByText("Upcoming Courses") !== null).toBe(count > 0)
  expect(screen.queryAllByRole("link")).toHaveLength(count)
  expect(screen.queryAllByRole("button", {name: /items/i})).toHaveLength(count > 2 ? 2 : 0)
})
```

- [ ] **2. Implement** conditional arrow buttons, keeping the existing 40px gap, two-item view and stacked mobile behavior. Measure the current first card width at click time so resizing doesn't use stale offsets. Pass `showArrows={courses.length > 2}` only for courses. Use `MediaTagIcon type="event"` and render `program.shortLabel` separately. Keep links, hero and metadata per `4703:3681`.
- [ ] **3. Format** `formatCourseRange(dates: CourseCard["dateTimes"]): string` locally. Use event-local calendar dates via `parseDate`, first start through last end, abbreviated months, elide repeated month/year only when equal. Pin `expect(formatCourseRange(julyWeek)).toBe("Jul. 6-10,2026")` with July 6–10 offset dates and check cross-year output `Dec. 31,2026-Jan. 2,2027`. No changes to shared event formatting.
- [ ] **4. Verify** the targeted suite passes and `render(<Carousel>{[<span key="a">A</span>]}</Carousel>)` still exposes both desktop buttons by default. In browser QA confirm next/previous after resizing reaches the sixth card using a local fixture.
- [ ] **5. Commit:** `git commit -m "feat: show all CoLab courses with overflow-only carousel controls"`.

### Task 4: Build both numbered slideshows

**Files:** Create `E/EducationSlideshow.tsx`, `T/components/EducationSlideshow.test.tsx`. Use `client/src/components/SanityImage.tsx` and the existing `client/src/sanity/url.ts` builder.

**Interface:** `EducationSlideshow({label,slides}: {label:string; slides:EducationSlide[]})`. Two instances must not share index, pause flags, timers or control IDs.

- [ ] **1. Red:** Use Jest fake timers, `act`, `fireEvent` and a `matchMedia` stub. Render two labelled regions with two captions each. Run `pnpm -C client test --runInBand EducationSlideshow` and confirm missing component.

```tsx
const a = within(screen.getByRole("region", {name: "CoLab"}))
const b = within(screen.getByRole("region", {name: "Workshops"}))
fireEvent.click(a.getByRole("button", {name: "Pause slideshow"}))
fireEvent.mouseEnter(screen.getByRole("region", {name: "CoLab"}))
fireEvent.mouseLeave(screen.getByRole("region", {name: "CoLab"}))
act(() => jest.advanceTimersByTime(5000))
expect(a.getByText("Course 1")).toBeVisible()
expect(b.getByText("Workshop 2")).toBeVisible()
```

- [ ] **2. Implement** a client `<figure>` inside a named region with a 2:1 image, caption/credit, numbered buttons with `aria-current`, and pause/play. Match the spec's dark strip and Brook styling. Track explicit pause separately from hover, focus within numbered navigation and `visibilitychange`. Schedule one cleaned-up 5s timeout only while eligible. Restart the interval on selection; wrap. Handle horizontal swipe without blocking vertical scrolling. Respect `prefers-reduced-motion` on load and changes. Use Sanity `crop`/`hotspot` with a target ratio via `urlFor(image).width(...).height(...).fit("crop")` when CSS cover alone loses the focal point.
- [ ] **3. Verify** targeted tests pass for the above and `expect(a.getByRole("button",{name:"Slide 2"})).toHaveAttribute("aria-current","true")` after manual selection. Exercise focus, tab visibility changes, wrap, explicit resume, unmount timer cleanup, reduced motion and 0/1 slide cases (`queryAllByRole("button")` empty for a still).
- [ ] **4. Commit:** `git commit -m "feat: add accessible numbered Education slideshows"`.

### Task 5: Expand the selected SeoulArts pillar

**Files:** Create `E/PillarGallery.tsx`, `E/PillarGallery.module.css`, `T/components/PillarGallery.test.tsx`.

**Interface:** `PillarGallery({pillars}: {pillars:Pillar[]})`. Use one active `_key` for the number row, preview buttons and caption; fall back to the first valid key.

- [ ] **1. Red:** Render the five spec labels, then run `pnpm -C client test --runInBand PillarGallery` and expect the missing component.

```tsx
const second = screen.getByRole("button", {name: "Interdisciplinary Collaboration"})
fireEvent.pointerEnter(second, {pointerType: "mouse"})
fireEvent.pointerLeave(second)
expect(second).toHaveAttribute("aria-pressed","true")
fireEvent.focus(screen.getByRole("button", {name: "Pillar 3"}))
expect(screen.getByText("Development of New Forms")).toBeVisible()
fireEvent.click(second)
expect(screen.getByRole("button", {name: "Pillar 2"})).toHaveAttribute("aria-current","true")
```

- [ ] **2. Implement** five adjacent overflow-clipped buttons, row aspect `1312/480`, widths proportional to `720:148:148:148:148` with the 720 weight at the active index. Size each inner image to the expanded panel, center or offset to match its preview crop and fade the 50% overlay. Transition flex weights and opacity together. On mouse entry or movement, select only when pointer coordinates change; ignore stationary-pointer re-entry caused by animation. Support keyboard focus and activation independently. Retain selection on exit. Use full-width still for one usable image; omit an empty gallery. Keep numeric controls usable on narrow screens.
- [ ] **3. Verify** the suite passes, including rapid reversal and removing the selected item. Browser-check the five settled widths, dimming, active caption and reduced-motion instant switch in Task 8; jsdom cannot verify layout.
- [ ] **4. Commit:** `git commit -m "feat: animate selection across the SeoulArts five pillars"`.

### Task 6: Assemble the Education page and link navigation

**Files:** Create `client/src/app/education/page.tsx`, `E/EducationHeader.tsx`, `E/IntroPair.tsx`, `E/CourseLists.tsx`, `E/CoLab.tsx`, `E/SeoulArts.tsx`, `E/HigherEducation.tsx`, `T/app/education/page.test.tsx`. Modify `client/src/components/Menu.tsx:165–177`. Reuse `ProgramPage/FeaturedProjects.tsx`, `PortableText.tsx` and `shared/SectionHeading.tsx` under `client/src/components/`.

**Interfaces:** `EducationPage()` loads once or `notFound()`. `EducationHeader({page}: {page:EducationData})` receives only heading, intro and titles at the client boundary via a small jump-nav child. `CoLab({data,courses})`, `SeoulArts({data})`, `HigherEducation({data})` take their corresponding `EducationData` subobjects, plus `CourseCard[]` for CoLab. `IntroPair({intro,imageFirst})` takes `EducationData["coLab"]["intro"]` and boolean. `CourseLists.tsx` exports `SplitList<T extends {_key:string}>({items,renderItem}: {items:T[];renderItem:(item:T)=>React.ReactNode})` and the row renderers for the three listing shapes.

- [ ] **1. Red:** Mock the loader with complete seeded-shape data (three past courses, two reversed projects, a mail link and no upcoming events). Run `pnpm -C client test --runInBand app/education` and confirm the route is absent.

```tsx
render(await EducationPage())
for (const id of ["colab","seoularts","higher-education"]) {
  expect(document.querySelector(`a[href="#${id}"]`)).not.toBeNull()
  expect(document.getElementById(id)).not.toBeNull()
}
expect(screen.queryByText("Upcoming Courses")).toBeNull()
expect(screen.getByText("2024-2025")).toBeVisible()
expect(screen.getByRole("link",{name:/info@culturehub.org/})).toHaveAttribute("href","mailto:info@culturehub.org")
```

- [ ] **2. Route and header:** Use Community's `IntersectionObserver` and sticky behavior under the 61px menu, wrap jumps on narrow screens, and set anchor offsets for the combined sticky heights. Set the two menu `href`s per spec. Use the existing root shell. Reproduce `4694:3652` and `4795:7158` using the spec's fonts, rails, rule thickness, image ratios and whitespace.
- [ ] **3. Compose** in the exact spec table order. CoLab: intro → upcoming → slide deck → past. SeoulArts: image-first intro → emphasized mission → gallery → `FeaturedProjects` with ordered references → X-Lab → image-first Internships → telematic copy and rows. Higher Education: intro → paired College lists → Continuing Education with `PortableText` email → deck → workshop rows. Use `Math.ceil(items.length / 2)` to split single lists, not alternating columns. Omit empty groups independently. Use real heading levels and no blank filler rows.
- [ ] **4. Verify** targeted tests pass; assert missing singleton calls `notFound()`, projects preserve link order, unlinked past courses render as text, optional linked rows work, and odd lists preserve DOM order. Inspect mobile for stacked lists, working jumps and existing mobile project behavior.
- [ ] **5. Commit:** `git commit -m "feat: compose and link the responsive Education page"`.

### Task 7: Resolve real media and publish the singleton

**Files:** Create `sanity/scripts/education/content.ts` (editorial values and source-node mapping), `sanity/scripts/education/import.ts` (testable dry run, upload and create), `sanity/scripts/education/seed.ts` (CLI entry only), `sanity/tests/education-seed.test.ts`. Keep original downloads, upload receipts and QA images outside version control under `/tmp/opencode/education/`.

**Interface:** `buildEducationDocument(resolved: ResolvedEducationAssets)` maps resolved `{programId:string; projectIds:string[]; images:Record<string,string>}` by semantic slot to the Task 1 fields. `seedEducation(client: SanityClient, mode: "dry-run" | "publish"): Promise<void>` defaults CLI invocation to dry run. Use `getCliClient` from `sanity/cli` in the entry point only, without putting credentials in the browser.

- [ ] **1. Red:** In `pnpm -C sanity test`, exercise a fake adapter with a published singleton, an existing draft and a missing project in separate cases. Assert `assert.deepEqual(writes, [])` in each and in dry run. For a clean run, assert `assert.deepEqual(doc.seoulArts.featuredProjects.map(p => p._ref), [eatId,hearingId])` and `assert.equal(doc.coLab.pastCourses.length,13)`. Confirm failure before implementing.
- [ ] **2. Prepare** the exact content from Figma file `erOB5ZYdcXZ27cukPYrfZr`. Map originals by `imageRef`, including nested image components and source section `5101:6745`. Use full selected pillar images, not dimmed strips. Inspect actual image layers and crop transforms; never upload screenshots of UI. Use these node IDs in visible number order for import and QA:

| Content | Figma nodes |
| --- | --- |
| CoLab, SeoulArts, X-Lab, Internships images | `4702:7034`, `5111:887`, `5111:893`, `5111:910` |
| CoLab 1–5 | `5020:11702`, `5020:11705`, `5020:11727`, `5020:11716`, `5055:1200` (3 = Whose AI?, 4 = Story and Signal) |
| Pillars 1–5 | `4982:2131`, `4982:2133`, `4982:2142`, `4986:2151`, `4986:2160` |
| Workshops 1–4 | `5011:9800`, `5011:9802`, `5011:9817`, `5011:9824` |

- [ ] **3. Resolve** current published CoLab by slug `colab` and projects by `eat`, `hearing-time-in-silence` in that order. Check both singleton IDs (`educationPage`, `drafts.educationPage`) with authenticated raw perspective and check slug collisions. Stop on ambiguous references or existing edits. Match originals by Sanity asset metadata/content hash, verify visually and upload only missing photos in publish mode. Preserve a reusable asset manifest. Provide descriptive alt, captions and accurate credits without duplication. Assign stable unique `_key`s to rows, spans and references. Seed the counts in the spec, two college courses and three guest teaching rows; omit empty design spacers.
- [ ] **4. Verify and publish:** Run `pnpm -C sanity test` and `pnpm -C sanity exec sanity exec scripts/education/seed.ts --with-user-token` (dry run). Check dataset, field completeness, media differences and references. Validate the resolved singleton against the Studio schema before writing. Use `pnpm -C sanity exec sanity exec scripts/education/seed.ts --with-user-token -- --publish` for real content only. Recheck both IDs immediately before creating `educationPage` with create-only semantics. Never replace a document. Read back published data uncached, verify all assets and project IDs and rerun dry run expecting no writes. No Studio deployment is implied.
- [ ] **5. Commit** import code, content and tests only: `git commit -m "feat: seed Education content from matched Sanity and Figma assets"`.

### Task 8: Compare with Figma, correct discrepancies and clean up

**Files:** Create `docs/qa/education.md` (viewport, captures, differences, live readback and cleanup outcomes). Adjust only the Education components from Tasks 3–6 identified by the comparisons. Use temporary `client/src/app/education/page.tsx` clock injection locally; remove it before committing.

**Interface:** The same Task 2 query and page render serve both comparisons. Only the local `getEducationPage("2026-07-01T00:00:00Z")` call differs from `getEducationPage()`; no client clock or production preview parameter.

- [ ] **1. Capture the baseline:** Run `pnpm -C client dev`. Export `4693:934`, content sections and all 14 component states above at 1×. In Chromium at 1440px width, DPR 1, 100% zoom, freeze autoplay using reduced motion, load lazy images by scrolling, await `document.fonts.ready` and `img.decode()` for visible targets. Verify requests resolve to `cdn.sanity.io/images/2r5hg86f/production/` directly or through Next's image optimizer. Inspect failures and computed font faces. Capture section crops with the same origin as the reference, excluding the shared shell from alignment.
- [ ] **2. Check the data boundary:** With the historical cutoff, assert both event links in order, then test the exact Task 2 end boundary and one second later. Restore the real clock, verify against a fresh published query, and check an off-season state without a blank band. Record Sanity's “Story & Signal” title difference. Use local test fixtures for the six-card resize check, never the acceptance captures.
- [ ] **3. Compare and correct:** Overlay matching PNGs at 50% and use absolute pixel differences (e.g. `magick compare -metric AE reference.png actual.png diff.png` per crop). Record initial failures. Adjust rail positions, baselines, line wraps, rules, vertical rhythm, image crops, active numerals and previews. Recapture each affected section and the full frame until edges agree within 1 CSS px with no unexplained visual differences. Report actual measurements and remaining content, shell, font rasterization and pause-button differences. Do not flatten or mask mismatched imagery.
- [ ] **4. Verify behavior:** Exercise all five pillar targets with rapid pointer reversal and stationary hover, keyboard and touch. Confirm `720 + 4×148 = 1312`, 480px height and 300ms motion. Check both decks independently over two intervals, pause/play, swipe, hidden tab and reduced motion. Repeat navigation, long titles, project cards and overflow checks at 375, 768 and 1024px. Require `document.documentElement.scrollWidth <= innerWidth` at each width.
- [ ] **5. Clean up even on failure:** Prefer real data with the historical cutoff. If missing records force temporary drafts, use only an isolated local preview, keep a run manifest of returned new IDs/revisions before QA, and put cleanup in `finally` with a resumable manifest. Remove preview references first. Check ID, type, draft status, revision and inbound references before deleting each run-created draft. Preserve changed or unrelated documents and report conflicts. Verify raw reads find zero run-created placeholders, and re-read the real events, projects and singleton. Record “none created” if applicable.
- [ ] **6. Final checks:** Remove all clock/fixture edits. Run `pnpm -C sanity test`, `pnpm -C sanity build`, `pnpm -C client typecheck`, `pnpm -C client test --runInBand`, `pnpm -C client lint`, `pnpm -C client build` and `git diff --check`. Expect passing suites, successful builds including `/education` and no new lint or whitespace errors. Smoke-test `pnpm -C client start` against published content and verify Community, Program, Events and menu navigation.
- [ ] **7. Commit** reviewed visual corrections and QA log: `git commit -m "fix: align Education with Figma and record Sanity-backed QA"`. Hand off the evidence and any unresolved differences explicitly.
