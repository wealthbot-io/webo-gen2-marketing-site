# Wealthbot.io redesign: concept and direction

This folder records the redesign agreed in November 2026: the direction, the reasoning and the rules behind the pages at the repository root.

## What is in here

The redesign now lives at the repository root (`/index.html`, `/platform.html`, `/neuron-field.js`). The previous mascot site is preserved on the branch `legacy/v1-mascot-design`.

| Path | What it is |
|---|---|
| `README.md` | This document: the brief, the approved direction and the rules to follow when extending the site. |
| `canvas-source/` | The original mockup files from the Claude design canvas, including every explored direction. These need the canvas runtime to render; keep them as a record. |

The pages still use inline styles because they were exported from mockups. Porting them into components is the recommended next step (see Recommended build).

## The brief

Replace the current site, which reads as toy-like, with something that fits a technology platform for RIAs.

- Keep it simple, fast to load, SEO friendly and easy to host on Vercel.
- Keep the current navy with yellow/orange accents; main content areas are white.
- Avoid the typical AI-product look. Aim for the overlap of trust, art, and technology.
- References: the stability of Fidelity and Schwab, the modern feel of Stripe, Mint and Altruist, with a touch of surrealism.

## Approved direction

**Headline:** "The operating system for the modern RIA."

**Homepage structure, top to bottom**

1. Standard full-width white header: wordmark left, navigation center, Contact and the demo button right.
2. Full-width navy hero with the neuron map. The map fades out behind the headline so white text stays readable, and runs in the lower part of the hero.
3. Three product cards floating across the hero's bottom edge onto the white page (Onboarding, Risk profile, Rebalancing), drifting slowly on a staggered rhythm.
4. Four feature columns, each with a short (42px) navy header showing a different crop of the neuron map.
5. "Built for both sides of the relationship": three audience cards.
6. "From a new firm to a rebalanced household": a four-step track. A dot travels along a smooth wave from step to step and each numbered circle lights amber as it arrives.
7. Custody band: full-width navy with wave-cut top and bottom edges.
8. Company story, a contact card, and a navy footer.

**Inner pages** borrow the components but use a different layout:

- No hero. A left-aligned title and intro on white with one floating card.
- A single thin (56px) strip of the neuron map as a divider.
- A side menu of sibling pages on the left, content on the right.
- A compact, still version of the step track with the current step filled amber.

## Design tokens

**Color**

| Token | Hex | Use |
|---|---|---|
| Navy deep | `#0a1730` | Hero, bands, footer, map background |
| Navy | `#0b1d3a` | Headings, step circles, rules |
| Navy mid | `#1d3f78` | Map strands |
| Amber | `#ffa51f` | Primary buttons, active states, signals |
| Pale gold | `#ffeb99` | Secondary button on navy, map nodes |
| Cyan | `#6ee7ff` | Map nodes only, used sparingly |
| Ink | `#0d1027` | Body text on white |
| Muted | `#3b4566` | Secondary text on white |
| Hairline | `#e6eaf5` | Borders and dividers |
| White | `#ffffff` | All main content areas |

Cyan and pale gold do not pass contrast as text on white. Use them for graphics only.

**Type:** Schibsted Grotesk (Google Fonts), weights 400 to 800. Headlines are weight 800 with tight tracking (about -0.04em) and line-height near 1. Body is 16 to 20px at 1.5 to 1.65 line-height.

**Shape:** cards use a 20px radius, buttons 8px, mini map headers 10px.

## Components

- **Neuron map.** Thin wavy strands with small crisp nodes in four shapes (dot, square, diamond, short dash) and four colors, none larger than a few pixels. Nodes fire on their own rhythm, amber signals travel along the strands, and nodes near the pointer light up. A second, dimmer layer sits behind for depth. Configure per canvas with `data-unit`, `data-seed`, `data-calm` and `data-speed` (see the comment at the top of `neuron-field.js`).
- **Card mark.** A thin navy line, a 10px gap, then a 20px amber block. Used on cards only, not as a general separator.
- **Step track.** Numbered navy circles joined by a smooth wave. Animated on the homepage, still on inner pages.
- **Wave edge.** A wave-cut top and bottom on full-width navy bands.

## Motion rules

- Only the hero map and the four mini headers are live on the homepage. Inner pages get one thin strip.
- Keep it slow. Map speed is 0.5; cards drift 8px over 12 seconds.
- Never put body text over a moving area. Fade the map out (`data-calm="1"`) where text sits.
- Everything respects `prefers-reduced-motion`: the map renders one still frame and CSS animations stop.

## What we tried and dropped

All of these are in `canvas-source/` for reference.

- **A. Long Shadow** and **B. Suspended Column** (`Main`, `Suspended`): illustrated surrealist heroes. Rejected as visually weak.
- **C. Quiet Tide** (`Tide`): type-led with contour lines. Liked, but too plain.
- **D. Signal Field** (`Signal`): perspective field of pixels. Its cards and stage carried forward.
- **E. Current** (`Current`): wave lines and tilted stacked layers. The wave feel carried forward; the stacked layers did not make sense for the product.
- **F** (`Combined`): the first merge of D and E. The pill-shaped nav read as a search bar and the wave animation did not represent anything.
- **G** (`OnWhite`): headline on white above the map. Its lower sections carried forward.
- **H** (`OnNavy`): the approved homepage. `Platform` is the approved inner page.

The robot mascot was removed from the hero in every direction because it was the main source of the toy-like feel. Whether it appears anywhere else is still open.

## Recommended build

- **Astro** with static output on **Vercel**. Pages ship as plain HTML with no JavaScript by default, which covers SEO and load speed.
- Port the prototype into components: header, footer, card, step track, wave edge, neuron map.
- Load `neuron-field.js` after first paint. On phones, consider a still image instead of the live map.
- Add per-page titles and descriptions, structured data, a sitemap, and redirects from the old anchor links.
- Suggested pages: Home, four Platform pages (Onboarding and identity, Client profiling, Portfolio management, Your custodian), Company, Contact.

## Open items before launch

- [ ] Product screenshots for the platform page. The mockup had a screenshot placeholder under "What your client sees"; it was removed from the live page until a real capture exists.
- [ ] Disclosure text from counsel for the footer. The placeholder was removed from the live pages; add the real text when it is ready.
- [ ] Build the remaining pages (Client profiling, Portfolio management, Your custodian, Company). Until then their links point to the matching homepage sections.
- [ ] Review all copy. The company story, the inner page text and the card figures ("3 households", "Moderate growth") are drafts and illustrations, not approved content.
- [ ] Logo as an SVG. The prototype uses a typed wordmark.
- [ ] Decide whether the Webo mascot appears anywhere on the new site.
- [ ] Phone-width review of every section.
- [ ] Move DNS for wealthbot.io to point at Vercel when the new site is ready.
