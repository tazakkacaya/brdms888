# BRDMS design direction

Companion site to the handmade zine BOREDOMS. Everything visual is made by hand (doodles, typography, mascot). No generative AI images.

Design Read: personal zine site for friends and curious strangers, riso single-ink print with one yellow spot color, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

## Color

| Token | Hex | Use | Why |
|---|---|---|---|
| ink | #2C5EC4 | text, borders, blocks, doodles | one riso blue ink, like the zine references (DS Lite manual, track list poster) |
| paper | #F8F9FA | background, text on ink | near-white paper; warmer greys looked dull |
| accent | #FFE45C | small stickers only | riso yellow spot color, gives the page a hand-made, taped-together feel |
| tint-2 | #D9E0EE | hover fills, quiet surfaces | ink at about 12%, still one ink |
| sky-top | #5C86D6 | top of the page gradient | lifted ink; the gradient is a nod to the Phoning home screen |

Contrast checked: ink on paper 5.68:1, ink on accent 4.71:1, paper on ink 5.68:1, ink on tint-2 4.52:1.

### Accent proportion (keep this)

Blue ink stays the main color. Yellow only on small things: translucent washi tape on photos, the round "hai!" sticker, the tagline label, the status sticker, type tags, the small square before panel titles, the "baru!" starburst, the ticker stars, the link highlighter, the album sticky note. Buttons stay blue or white. No yellow dots or circles as decoration.

## Background

The gradient sits only at the top of the page and scrolls away with it (it is not fixed), so body text always lands on paper. Any text that does sit on the gradient (breadcrumbs, page labels, lead text) gets a paper label with an ink border, like a piece of paper taped on. Big page titles are ink blocks with paper text. No grid or dot pattern: the grid broke immersion, and the canvases read better as plain paper with grain.

## Type

| Role | Font | Why |
|---|---|---|
| big titles | Anton, uppercase | condensed and loud like the riso posters |
| post titles, accents | Mochiy Pop One | round, friendly, close to the zine's hand-lettering |
| labels, nav, dates, buttons | DotGothic16, lowercase | old Japanese web and pixel feel; lowercase matches the zine |
| body | IBM Plex Sans | readable at length |

## Texture and depth

- Ink texture filter on big titles and soft speckle on panel bars and buttons: imitates uneven riso ink.
- Fine ink grain over the whole page: paper feel.
- Hard offset shadows (no blur) on photos, cards, the note and the toolbar: they read as stickers and cut paper lying on a desk, which is what the canvases are.

## Motion

- Ticker under the header: a running info strip like a phone status line. Pausable with its button, stops under reduced motion.
- Canvas drag (mouse and pen only): the point of the canvases is playing with the pieces like a desk. Touch screens get the still layout so scrolling works.
- Photo pop-in and tidy/shuffle transitions: show where a photo came from or went. Off under reduced motion.

## Layout

- Home: two columns. Left: profile and small panels. Right: the canvas (name-tag typography as the title), what's new, recent photos.
- Album detail: a photo canvas with sticky notes for each photo, plus a story view (the default on touch).
- Interests: reviews of things I like (puzzle books, books, film, series, music, games, places). A desk of cards above "currently into" and the full review list; each review has its own page.

## Scope

The site is a personal blog and the place to share the zine. It is not an extension of the zine's content: zine features such as the Boredom Meter stay in the zine.
