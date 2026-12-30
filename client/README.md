## Getting Started

First, install dependencies:

```bash
pnpm install
```

Then run the dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Scripts

```bash
pnpm build      # Run a production build
pnpm lint       # Lint the code
pnpm typecheck  # Run the typescript compiler
pnpm format     # Run prettier to format
```

## Read editorial index

`/read` renders the published Read Page selection from Sanity; `/read/[slug]` remains
the article detail route. Editors select three ordered features and per-feature
image/text hover previews in Studio. Remaining article summaries are filtered by year.
If no Read Page is configured, the archive still works without invented features.

Fine-pointer index images have a 400px maximum width, sit 24px to the cursor's
right when space allows, and clamp their rotated bounds at viewport edges.
Rotation is stable from the canonical Sanity article ID, never render-time randomness.

Run `pnpm test --runInBand` for the component/data regression suite. Use localhost
port **3000** for browser filtering checks: other origins may be rejected by the
project's existing Sanity CORS settings. Shared content-only helpers live in
`../shared/editorial`, so Turbopack's source root is the repository root.

`/watch` renders the ordered video references selected in Sanity's **Watch Page**.
Each video uses a manually entered YouTube ID/title, optional description/duration,
and independent thumbnail upload. No YouTube plugin or API key is needed. An upload
is preferred over the YouTube thumbnail; empty selections do not invent videos.

The strip moves left below a fixed playhead using one synchronized clock. Automatic
selection pauses for hover, keyboard focus, hidden tabs, open playback, or user pause.
Reduced motion starts paused; thumbnails and previous/next controls remain usable.
Playback mounts only after activation, requests autoplay, and stops when closed or
the route is left. Browser autoplay restrictions may still require pressing Play.

The Read/Watch switch slides 116px in 300ms; the strip advances one thumbnail per
6 seconds. These timings are provisional: Figma component geometry was available,
but the playable prototype requires a login blocked in the automated browser.

Miller Text retains the existing Georgia fallback until licensed font
files are provided. No content seeding, production publishing, or deployment is
part of local verification; in particular, do not run `seed:articles`.

## Deploy on Vercel

Changes to the `main` branch will automatically get deployed on Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
