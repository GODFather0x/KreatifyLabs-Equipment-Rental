# Equipment Rental: plant hire with a live diary

A rental marketplace for a plant hire company. A contractor picks hire dates, sees which machines have a unit free for the whole window, gets the price line by line and reserves online in three steps.

The brand in the interface, Ferrow Plant Hire, is fictional. Its machines, prices, depots and phone numbers are illustrative product data.

![Home page with the yard diary](docs/home-desktop.jpg)

## The buyer problem

**Buyer:** the owner or hire desk manager of a regional plant hire company with several depots.

**Problem:** most hires still start with a phone call to ask "have you got one free on Tuesday?". The desk answers the same availability question all day, contractors wait for a call back, and out-of-hours demand goes to whoever answers first.

**The job this site does:** it answers the availability question before the customer has to ask it, and turns the answer into a reservation without a call.

**The one interaction that sells it:** the yard diary on the home page. Drag across the days you need and every machine row answers at once: how many are free for that whole window, and what it costs.

## Scroll scene

The home page has one scroll-scrubbed scene ("Ready in the yard"): a slow orbit around a mini excavator that advances as the visitor scrolls.

- 120 WebP frames per set, drawn to a canvas. Desktop set 1280 px wide (6.2 MB), mobile set 720 px wide (3.2 MB). Only one set is requested.
- The first frame is a normal image in the page; the rest load after first paint, coarse frames first, and the canvas draws the nearest frame already loaded.
- GSAP ScrollTrigger maps scroll progress to the frame index. The section is CSS sticky, not pinned by script.
- With reduced motion or Save-Data the section is a single still with the same text, and no sequence is requested (verified: 1 image request).
- Source: `src/components/ScrollSequence.tsx`, frames in `public/sequences/yard/`.

The still and the clip behind this scene are AI-generated (Google Gemini app: Nano Banana image model for the still, the Gemini video model for the orbit). They show a fictional machine with no brand markings. They are not photographs of a real yard or a real product.

## Features

- **Yard diary board.** Fourteen days of fleet availability. Drag across the day strip, or type the dates, and the board, the search form and every link share the same hire window.
- **Search that lives in the URL.** Category, depot, dates and sort are plain query parameters, so results are shareable and the back button works. The filter form still works with scripts off.
- **Availability that matches how hire works.** A machine is only "free" if one physical unit is free for every day of the window. When none is, the site offers the next window of the same length.
- **Dimensioned machine drawings.** Each machine page shows the side profile with overall length and height marked.
- **Per-machine calendar.** Month view with booked days hatched and "last unit" days marked, arrow-key navigation and a live quote.
- **Honest pricing.** Day rate, weekly rate, the weekly cap on extra days, transport each way, optional damage waiver and VAT, all in integer pence.
- **Three-step reservation.** Delivery, details, review. Validation on each step, errors next to the field, focus moved to the first problem.
- **Server-checked reservations.** The server action re-validates the input, re-checks availability, recalculates the price and allocates a specific unit. Nothing from the browser is trusted.
- **Confirmation with a calendar file.** Reference, allocated unit, next steps and an `.ics` download.

![Machine page with calendar and quote](docs/machine-desktop.jpg)

## Stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components with partial prerendering), React 19, TypeScript strict |
| Styling | Tailwind CSS 4, design tokens as CSS variables in `src/app/globals.css` |
| Motion | GSAP (price roll, confirmation tick, scroll reveals), Lenis smooth scroll for mouse and trackpad, CSS keyframes for first-paint motion |
| Components | React Bits `SplitText` and `AnimatedContent` (see sources below) |
| Icons | Hugeicons (free set) through `@hugeicons/react` |
| Validation | Zod at the server boundary |
| Tests | Vitest for the date, pricing, availability and URL-parsing logic |
| Fonts | Archivo Variable, IBM Plex Sans, IBM Plex Mono, self-hosted through Fontsource |

## How to run

Requires Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run lint       # ESLint
npm run typecheck  # route types, then tsc
npm test           # unit tests
npm run build && npm start
```

No environment variables are needed.

## Project layout

```
src/lib/dates.ts          ISO-day helpers, all in UTC
src/lib/fleet.ts          machines, depots, categories
src/lib/bookings.ts       units and the seeded yard diary
src/lib/availability.ts   free units, daily counts, next free window
src/lib/pricing.ts        quote in integer pence
src/lib/search.ts         URL parsing and the booking schema
src/lib/store.ts          server-side diary (seed plus reservations)
src/app/actions.ts        createBooking server action
src/components/           HireFinder, HirePlanner, BookingFlow, Confirmation, MachineArt
```

## Measured quality

Measured on 11 December 2026 against the production build (`next start`) on a 2-core cloud container, Lighthouse default mobile throttling unless stated. Lab numbers, not field data.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home, mobile | 86 to 89 (one run at 79) | 100 | 100 | 100 | 0.9 to 1.1 s | 0.04 | 440 to 940 ms |
| Machine page, mobile | 93 | 100 | 100 | 100 | 0.9 s | 0.002 | 320 ms |
| Fleet results, mobile | 81 to 92 | 100 | 100 | 100 | 0.9 to 3.9 s | 0.001 to 0.084 | 280 to 350 ms |
| Home, desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.001 | 60 ms |

Scores are ranges across three to four runs. The fleet page's largest paint is the streamed results line, so its timing moves with server load.

Also checked:

- The full flow (drag a window, filter, open a machine, reserve, confirm) runs in Chromium through Playwright at 390 px and 1440 px with no console or network errors.
- No horizontal overflow at 360, 390 and 1440 px. Touch targets are at least 44 px.
- With JavaScript off the home page still shows its heading, copy and links. With reduced motion on, no decorative animation runs.
- Known gap: under 4x to 6x CPU throttling, hydration produces one long frame (about 360 to 850 ms in the lab). Total blocking time on the home page is the main thing a production pass would reduce.

## Asset sources and licences

- **Machine drawings, wordmark and icon:** drawn in code as SVG for this project (`src/components/MachineArt.tsx`, `Wordmark.tsx`, `src/app/icon.svg`). No photographs or third-party imagery.
- **Fonts:** Archivo, IBM Plex Sans and IBM Plex Mono, SIL Open Font License 1.1, installed from the Fontsource npm packages.
- **React Bits:** `SplitText` and `AnimatedContent` from [reactbits.dev](https://reactbits.dev) (TypeScript and Tailwind variants), used under the React Bits licence (MIT with Commons Clause). Two local changes are noted at the top of each file: the pre-animation hidden state only applies when scripts are running, and a ref update was moved into an effect. These two files keep their original licence and are not covered by this repository's MIT licence.
- **Icons:** Hugeicons free icon set, MIT licence, from the `@hugeicons/core-free-icons` npm package.
- **GSAP:** standard GSAP licence, free for commercial use. **Lenis:** MIT.

![Reservation review on mobile](docs/booking-mobile.jpg)

## Credits

Designed and built by [KreatifyLabs](https://www.kreatifylabs.com). Code released under the MIT licence.
