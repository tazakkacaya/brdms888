# antislop audit 001: follow-up (2026-12-25)

Approved: all 18 findings, option C for finding 1. Old version kept on GitHub branch `backup/pre-audit` (commit 8f3e436).

| # | Rule | Status | Evidence |
|---|---|---|---|
| 1 | R-25 | fixed (C) | Page labels, lead text and breadcrumbs sit on paper labels; page titles are ink blocks. The gradient now scrolls with the page and fades by 46vh, so body text always lands on paper. Automated scan of every text node on 12 pages at 1280px and 390px: 0 real failures (1 hit is a sampling false positive on paper-on-ink text next to the yellow square, 5.68:1). |
| 2 | R-26 / R-38 | fixed | "Friend's site (dummy)" removed. |
| 3 | R-26 | fixed | Guestbook success text now says it is a demo and nothing is saved; TODO comment in code. Empty submit still shows the validation error. |
| 4 | R-38 / C-5 | fixed | `src/lib/updated.ts` computes the latest content date; footer, Recent activity and ticker all use it (all show 2026.12.16 today). |
| 5 | R-27 / C-4 | fixed | Home guards every latest item; empty messages for What's new, Recent photos, Currently into (home and culture), album with 0 photos, empty culture desk. |
| 6 | R-39 | fixed | Album photos and culture cards keep figure/article; each has a real `<button>` inside. Keyboard: Enter opens the note / card, Escape closes the album note and returns focus. |
| 7 | R-39 | fixed | Home panel titles are `h2` (same look). |
| 8 | R-39 | fixed | Ticker pause/play button (aria-pressed, label changes); pop-in and tidy/shuffle transitions off under reduced motion; smooth scroll respects reduced motion. |
| 9 | R-40 | fixed | Every `<img>` has width and height; canvas title, zine cover and diary hero get `fetchpriority="high"`. |
| 10 | R-03 | fixed | Note close button is 44x44. |
| 11 | R-39 | fixed | Hover and active shadow states on album photos and culture cards; active state on toolbar buttons. |
| 12 | R-06 | fixed | Panel titles lowercase. |
| 13 | R-07 | fixed | Dot pattern removed from album and culture canvases. |
| 14 | R-12 | kept, reason written | DESIGN.md: hard offset shadows read as stickers on a desk. |
| 15 | R-19 | kept, reason written | DESIGN.md: motion section. |
| 16 | non-text contrast | fixed | Gauge track #6688D4 = 3.30:1 on paper. |
| 17 | R-31 / R-37 | fixed | DESIGN.md with palette, accent proportion, type, texture, motion, layout, dials. |
| 18 | R-03 | fixed | Mobile nav 0.79rem, one line at 390px, wraps cleanly at 360px, tap height 44px, no horizontal overflow. |

Verification: build passes; 12 pages at 1280px and 390px load with status 200, no console errors, no horizontal overflow. Click-through: album photo tap opens note, Escape closes; culture card opens by mouse and by keyboard (aria-expanded=true); ticker button pauses (label becomes "Putar teks berjalan"); guestbook empty submit shows the error.
