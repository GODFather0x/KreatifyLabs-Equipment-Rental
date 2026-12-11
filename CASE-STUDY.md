# Case study: a plant hire site that answers "is one free?" before the phone rings

## Problem

A plant hire desk spends much of its day answering one question: is a given machine free for given dates. The customer cannot see the diary, so every hire starts with a call, often a call back, and sometimes a second supplier who answered faster.

Most hire websites do not solve this. They are catalogues with an enquiry form. The form produces the same phone call, later.

The brief for this build: a rental site where availability and price are visible before any contact, and where a reservation can be completed in about a minute on a phone on site.

The hire company shown, Ferrow, is fictional. No client data, results or testimonials are claimed.

## Approach

**Make the diary the product.** The home page does not open with a banner. It opens with the search form and a fourteen-day yard diary side by side. They share one hire window. Dragging across the day strip updates the date fields, the free counts, the prices and every link on the board.

**Model availability the way a hire desk does.** A count of free machines per day is not enough. If two units are each free for half the week, the customer still cannot have one for the whole week. The availability functions work per physical unit: a machine is bookable only when one unit is free for every day of the window. When none is, the site proposes the next window of the same length instead of a dead end.

**Keep state in the URL.** Category, depot, dates and sort are query parameters. A contracts manager can send a link to a site manager and both see the same results. The filter form is a plain GET form, enhanced to update as you change it.

**Do the money on the server.** The quote shown in the browser and the quote stored with the reservation come from the same pure function, but the server action never accepts a price, a unit or an availability claim from the client. It validates the input with a schema, checks the window, finds a free unit, allocates it and recalculates the total.

**Design for a night yard.** A near-black interface with one lit surface, the diary, and one fleet orange used only for the hire window and for actions. A wide industrial display face, uppercase navigation, and monospaced figures for prices and specifications. Every machine is drawn in code in the same livery, and each machine page shows its drawing with overall length and height marked, so the image answers a hire question.

## Key decisions and trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| Per-unit availability instead of per-day counts | It is the only model that gives a correct yes or no for a multi-day hire | More work per query. Fine for a fleet of this size, needs an indexed range query at scale |
| Seeded diary plus in-memory reservations behind a small store interface | The interface (read diary, add hire) is what a database adapter would implement, and the build needs no external service | Reservations do not survive a server restart and are not shared between serverless instances |
| Confirmation read from the device that made the booking | No accounts or database in scope | A reference opened on another device shows a clear explanation instead of the booking |
| Whole days in UTC as ISO strings | Server and browser always agree on what "Tuesday" is, and string comparison is date comparison | A production build serving one country would pin the business time zone instead |
| Weekly cap on extra days | Six day rates should never cost more than a week. This is how hire is actually priced | The quote needs a line that explains "charged as one week" |
| Static shell with streamed diary (partial prerendering) | The heading and layout paint immediately, the date-dependent diary streams in | Needs care so the streamed part reserves its space and does not shift the page |
| Dimensioned SVG drawings instead of photography | Consistent livery, no licensing risk, a few kilobytes for the whole fleet, and the size is on the drawing | Less realism than studio photography. A real fleet would be photographed on one backdrop |
| Dark theme only | One deliberate look, with the orange hire window as the brightest thing on screen | No light mode for bright daylight on site yet |
| Lenis only for mouse and trackpad, loaded when idle | Touch devices keep native scroll and first paint is not delayed | Scroll feel differs slightly between input types |

## What a production version would add

1. **A real hire desk backend.** Postgres with an exclusion constraint on `(unit_id, daterange)` so two reservations can never overlap, and row-level security if customers get accounts.
2. **Payments or account credit.** A deposit through a payment provider with webhooks as the source of truth, or approved trade accounts with credit limits.
3. **Operations view.** The same diary for staff: drag to move a hire, mark off-hire, schedule transport, flag a machine for service.
4. **Notifications.** Confirmation email and SMS, delivery-day reminders, off-hire requests by reply.
5. **Delivery pricing by distance.** Postcode lookup and a per-depot radius instead of a flat rate each way.
6. **Customer accounts.** Saved sites, order numbers, repeat hires and downloadable invoices.
7. **Performance pass.** Trim client JavaScript on the home page to bring total blocking time down on low-end phones, then verify on real devices and with field data.
8. **Observability.** Error tracking, and analytics on the two numbers that matter: searches that found a free unit, and searches that turned into reservations.

## Verification

- Unit tests cover date arithmetic, the pricing rules, per-unit availability, the diary seed and hostile URL input.
- The reservation flow is exercised end to end in a real browser at 390 px and 1440 px.
- Lighthouse scores and the known gaps are recorded in the README as measured.

Designed and built by [KreatifyLabs](https://www.kreatifylabs.com).
