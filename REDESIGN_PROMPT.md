# Redesign the site: brand guideline and implementation brief

You are redesigning the existing website in this repository. The site works. It looks like a generic AI-generated page, and it needs to look like a professional cybersecurity organisation's website.

**Design for phones first.** Many visitors will open this site from a WhatsApp link on a mid-range Android phone, on mobile data, possibly during an incident. Build every page, card and image for a 360 px screen first, then expand it for tablet and desktop. The mobile version is a design in its own right, not a squeezed desktop page.

Change the visual layer only: styles, layout, components, icons, fonts and images. Keep the routes, content, translations, features and security behaviour as they are. The mobile menu, table of contents, table and mind map changes described in section 7 are in scope.

This brief replaces any earlier look-and-feel instruction in `SPEC.md` or `CLAUDE.md`. Every other requirement in those files still applies. If a visual rule here conflicts with a functional or security requirement there, the functional or security requirement wins. Tell me when that happens.

---

## 1. Start here, before editing anything

1. Read `CLAUDE.md`, `SPEC.md`, `package.json`, the global styles, the layout files and every page.
2. Run the site and take a screenshot of each page at 360, 390, 768 and 1440 px wide. Save them in `design/before/`.
3. Give me a short written audit:
   - the framework and styling approach in use, which you will keep
   - every page and shared component
   - each place the current design breaks section 3 or section 10
   - which layout from section 7 you will use for each page
   - what is broken or awkward on a phone today: sideways scrolling, small text, small touch targets, cropped images, hover-only content
   - how each page will be arranged on a phone, including what appears on the first screen
   - the images and icons each page needs, with their mobile versions
4. **Stop and wait for my approval of the audit.** Then work through the phases in section 11.

Work on a new branch called `redesign/brand-v1`. Do not deploy to production.

---

## 2. Design direction

**Character:** calm, precise, institutional. A visitor should feel that experienced people run this and that it will work during an incident.

**The look in one paragraph:** a near-black, blue-green page with soft, wide pools of dark teal light at the edges. White geometric headings in Jost. Flat dark cards with a thin border. One bright teal, used only for icons, links and active states. One muted teal-to-steel-blue gradient, used only for primary buttons and small icon tiles. Fine line-wave artwork behind the hero and the closing banner. Generous space between sections. On a phone it keeps the same character with tighter spacing, compact cards and simpler artwork.

**Reference:** "Cyber Security Services Landing Page" by Sheikh Shovon, https://dribbble.com/shots/21361276-Cyber-Security-Services-Landing-Page

Use it for mood only. Do not download, trace or copy its logo, images, illustrations or text. Create every asset new. You may not be able to open the link; this brief describes everything you need.

---

## 3. What makes the site look AI-generated, and what replaces it

| Remove | Replace with |
|---|---|
| Purple, indigo or neon gradients | The palette in section 4 |
| Gradient-filled heading text | Solid `--text` |
| Emoji used as icons | Phosphor icons (section 6) |
| Glowing borders, neon shadows, blurred glass panels | Flat surfaces with a 1 px border |
| Very round corners and pill shapes everywhere | 6, 8 and 12 px radii |
| A small uppercase label above every heading | The heading alone |
| Badges such as "AI-powered" or "Next-gen" | Nothing |
| The same three-card row in every section | The varied layouts in section 7 |
| Every section centred | From 768 px, centre the hero, card-section intros and closing banner. Left-align everything else. On phones, left-align everything except the closing banner |
| Fade-in on scroll for every element | No scroll animation |
| Cards that lift, scale or tilt on hover | A border and background colour change, plus a pressed state for touch |
| Desktop cards stacked into one very long mobile page | The compact mobile cards in section 7 |
| Invented statistics, testimonials or partner logos | Real content only. If there is none, remove the section |

---

## 4. Colour

Put these in the global stylesheet as the only source of colour. If the project uses Tailwind, map them into its theme. No component may contain a raw hex value.

```css
:root {
  color-scheme: dark;

  /* Backgrounds */
  --bg: #03080B;             /* page */
  --surface: #0B161A;        /* cards, closing banner */
  --surface-raised: #11242A; /* card hover, menus, inputs */
  --glow: #0E2D30;           /* background light pools only */

  /* Lines */
  --line: #1D343B;           /* decorative card borders, dividers */
  --line-strong: #4F7480;    /* inputs, outline buttons, featured card */

  /* Text */
  --text: #F2F8F9;           /* headings, important text */
  --text-muted: #A9BDC2;     /* body copy */
  --text-subtle: #7F969C;    /* captions, metadata */

  /* Accent */
  --accent: #5CD0D8;         /* icons, links, active state, focus ring */
  --accent-well: #1C3941;    /* circle behind an icon */

  /* Primary action: always paired with white text */
  --action: linear-gradient(180deg, #2B7A74 0%, #2C5978 100%);
  --action-hover: linear-gradient(180deg, #266C67 0%, #264E69 100%);

  /* Status: meaning only, never decoration */
  --critical: #FF6B63;
  --critical-solid: #B3261E; /* emergency button, white text */
  --warning: #F5B83D;
  --success: #4CC38A;

  /* Shape */
  --radius-sm: 6px;          /* inputs, small tiles */
  --radius-md: 8px;          /* buttons, cards */
  --radius-lg: 12px;         /* featured card, large media */

  /* Layout */
  --container: 1200px;
  --gutter: clamp(16px, 4vw, 40px);
  --section: clamp(56px, 9vw, 128px);
}
```

**Rules**

- About 90% of any screen is background, surface and text. Teal is the remaining accent.
- `--action` appears only on primary buttons and 48 px icon tiles. Never use it on text, borders or section backgrounds.
- One primary button per section at most.
- Red, amber and green mean status and nothing else. Always pair them with an icon and a word, so colour is never the only signal.
- **Traffic Light Protocol labels keep their official TLP 2.0 colours** on a black background: RED `#FF2B2B`, AMBER and AMBER+STRICT `#FFC000`, GREEN `#33FF00`, CLEAR `#FFFFFF`. Do not adapt them to the palette.
- Body copy never uses `--text-subtle`.
- Phones are often used in bright light. Use `--text`, not `--text-muted`, for incident steps and warnings.
- Set the browser `theme-color` to `--bg`.

---

## 5. Typography

- **Jost** for headings, interface and body text. It is a geometric sans under the SIL Open Font License and it supports Portuguese accents.
- **IBM Plex Mono** only for real commands, IP addresses, hashes, file names and log lines. Never for labels or decoration.

Self-host both as WOFF2 through the framework's local font loader or `@fontsource`. Do not call Google Fonts at runtime. Include the latin and latin-ext subsets, use `font-display: swap`, and preload only the Jost file used above the fold.

| Role | Size | Weight | Line height |
|---|---|---|---|
| Hero heading | `clamp(2.125rem, 6vw, 4.5rem)` | 600 | 1.08 |
| Page heading | `clamp(1.875rem, 4.5vw, 3.25rem)` | 600 | 1.12 |
| Section heading | `clamp(1.5rem, 3vw, 2.25rem)` | 600 | 1.2 |
| Card heading | `1.25rem` | 500 | 1.3 |
| Lead paragraph | `clamp(1.125rem, 1.6vw, 1.25rem)` | 400 | 1.6 |
| Body | `1.0625rem`, then `1.125rem` from 768 px | 400 | 1.65 |
| Button, navigation | `1rem` | 500 | 1.2 |
| Caption, metadata | `0.9375rem` | 400 | 1.5 |

- Nothing is smaller than 15 px.
- Sentence case for headings and buttons. No all-caps text except official labels such as TLP:RED.
- Body copy is at most 68 characters wide. Centred introductions are at most 60.
- Use `text-wrap: balance` on headings.
- Portuguese runs longer than English. Check every heading, button and menu in both languages at 320 px. Nothing may be cut off or overflow. Let button labels wrap to two lines rather than shrink.
- Set `overflow-wrap: anywhere` on commands, hashes and URLs so they cannot widen the page.
- The page must still work with text enlarged to 200%. Never disable pinch zoom.

---

## 6. Icons

Use **Phosphor Icons** (MIT licence), installed from npm and rendered as inline SVG. Do not use an icon font or a CDN. Remove any other icon set.

- **Weight:** `fill` for feature and card icons, `regular` for interface icons such as arrows, menu, close and search.
- **Colour:** `--accent` inside a circle, white inside a gradient tile, `currentColor` elsewhere.
- **Three containers, no others:**
  1. *Circle:* 48 px, `--accent-well` background, 24 px teal icon. For service and sector cards.
  2. *Tile:* 48 px square, `--radius-sm`, `--action` background, 24 px white icon. For compliance and framework items.
  3. *Bare:* 20 px, no container. For buttons, lists and navigation.
- Below 768 px, circles and tiles are 40 px with a 20 px icon. Bare icons stay 20 px, inside a touch area of at least 44 px.
- Pick icons by meaning, and use one icon per concept across the whole site.

Starting set, using Phosphor names. Confirm each exists in the installed version:

| Concept | Icon | Concept | Icon |
|---|---|---|---|
| Protection | `ShieldCheck` | Bank | `Bank` |
| Incident, alert | `Warning` | Insurance | `Umbrella` |
| Kill switch, isolate | `Power` | Mobile money | `DeviceMobile` |
| Detection | `Binoculars` | Telecoms | `CellTower` |
| Response team | `UsersThree` | Regulator, law | `Scales` |
| Malware | `Bug` | Phishing | `EnvelopeSimple` |
| Network | `Network` | Identity, access | `Fingerprint` |
| Cloud | `Cloud` | Data, database | `Database` |
| Recovery | `ArrowCounterClockwise` | Playbook | `BookOpen` |
| Checklist item | `CheckSquare` | Share | `ShareNetwork` |
| Mind map | `TreeStructure` | Contact | `Phone` |

Decorative icons get `aria-hidden="true"`. Icon-only buttons get an accessible name in the current language.

---

## 7. Layout and components

### Breakpoints

Write the base styles for phones and add to them with `min-width` queries.

| Range | Layout |
|---|---|
| Base, 320 to 479 px | One column, 16 px gutters |
| 480 px and up | Sector cards may use two columns |
| 768 px and up | Two-column card grids |
| 1024 px and up | Full desktop layout, 12-column grid, desktop navigation, sticky table of contents |

Use an 8 px spacing scale. Card gaps are 12 px on phones and 24 px from 768 px. Prefer container queries for cards, so a card adapts to its own width. Use `minmax(0, 1fr)` in grids so long words cannot widen the page.

### How each component changes

| Component | Phone | 768 px | 1024 px and up |
|---|---|---|---|
| Service cards | 1 column, compact row | 2 columns, vertical | 4 columns |
| Sector cards | 1 column, compact row; 2 columns from 480 px | 2 columns | 4 columns |
| Framework items | Stacked, dividers between | Stacked | 3 columns |
| Split sections | Text first, image below | Text first, image below | Side by side |
| Offset image | Single image, no second crop | Offset pair | Offset pair |
| Footer | Stacked, contacts first | 2 columns | 4 columns |
| Buttons | Full width in the hero, forms and banner | Natural width | Natural width |

Do not use carousels or sideways-swiping card rows. They hide content that people may need quickly.

### Shared components

**Header.** Logo left. From 1024 px: up to six links, then the language switcher and one button. 60 px high on phones, 72 px on desktop. Transparent over the hero, solid `--bg` with a bottom border after scrolling. The current page is marked in teal.

**Mobile menu.** Below 1024 px, show the logo, the PT/EN switcher and a 44 px menu button. The menu fills the screen using `100dvh`, with 52 px rows, the main button at the bottom and space for the phone's safe area. It locks page scroll, keeps focus inside, and closes with the close button, the Escape key or choosing a link.

**Buttons.** At least 48 px high, 24 px side padding, `--radius-md`.
- *Primary:* `--action` with white text.
- *Secondary:* transparent, 1 px `--line-strong` border, `--text`.
- *Text link:* teal, with a right arrow that moves 4 px on hover.
- *Emergency:* `--critical-solid` with white text. Only for real incident actions.

**Service card.** One link covering the whole card, with a visible focus ring. `--surface`, 1 px `--line` border, `--radius-md`.
- *From 768 px:* vertical and left-aligned. Circle icon, heading, two or three lines of text, then a link row pinned to the bottom with its label left and arrow right. 28 px padding, equal heights in a row.
- *On phones:* a compact row. Icon on the left, heading and text in the middle, arrow on the right. 16 px padding, minimum height 88 px, height set by content. Hide the link label visually, because the arrow and whole-card link replace it. Never cut text off with an ellipsis.

**Sector card.** Same surface as the service card.
- *From 480 px:* centred circle icon, heading and short text.
- *Below 480 px:* a compact row, icon left and text right. No arrow unless it links somewhere.

**Framework item.** Gradient tile on the left, heading and text on the right, no card surface. In a row of three, only the most important one gets a `--line-strong` border and `--radius-lg`.

**Hover and touch.** Put hover styles inside `@media (hover: hover)`: `--surface-raised` and a `--line-strong` border. Give every card and button an `:active` state with the same colours, so a tap gets instant feedback. Nothing may be reachable only by hovering.

**Checklist.** Teal `CheckSquare` icon, 16 px gap, body-size text, 20 px between items. Informational only, unless the page already has working checkboxes. If it does, the whole row is the touch target.

**Offset image.** The main image with a second, darker crop behind it, shifted up and right and separated by a gap. Use it at most once per page, from 768 px only.

**Closing banner.** Full width, `--surface`, wave artwork, centred heading, one sentence and one primary button.

**Footer.** Logo with a one-line description, site links, contacts, related resources. Then a divider and a copyright line. Phone numbers use `tel:` links and email addresses use `mailto:`. Link rows are at least 44 px high on phones.

**Forms.** Label above the field, 48 px inputs, `--surface-raised` background, `--line-strong` border, a teal focus ring, and error text with an icon below the field. Never use placeholder text as the label. On phones:
- one column, with field text at least 16 px so iOS does not zoom in
- the right keyboard for each field through `type`, `inputmode` and `autocomplete`
- the focused field and its error stay visible above the on-screen keyboard

### Home page order

1. Hero: centred heading, one or two sentences, one primary button, wave artwork
2. Four service cards linking to the main areas of the site
3. Three framework items
4. Sector cards
5. Split section: heading left and paragraph right, then a checklist beside the offset image
6. Split section: isometric illustration left, explanation right, secondary button
7. Closing banner
8. Footer

Fill these from existing content. Leave out any section the site has no real content for.

**On phones,** the hero heading, introduction and primary button must all fit on the first screen at 360 × 640 in Portuguese. Do not force the hero to full screen height. Keep the same section order, and place each illustration after its text.

### Inner pages

- **Playbook or article:** compact left-aligned page header, sticky table of contents on the left from 1024 px, one 68-character reading column. Procedures are numbered steps, each with an owner and a time target if the content provides them. Put no artwork behind procedures: people will read these during an incident.
  - *On phones:* the table of contents becomes a sticky "Nesta página" / "On this page" button that opens the list. The step number sits above or beside the step title without narrowing the text. Owner and time go on their own line. Headings need `scroll-margin-top` so the sticky header does not cover them.
- **Incident alert tool:** form on the left, live preview on the right from 1024 px. Restyle only. Do not change the generated image's data, its TLP and red/amber/green logic, or the sharing flow.
  - *On phones:* form first, then the preview scaled to fit the screen width, then a full-width share button. The generated image keeps its full resolution however small the preview is. Its text must be readable when opened in WhatsApp on a phone without zooming; if it is not, tell me before changing the image.
- **3D mind maps:** full-width dark canvas with a slim toolbar. Nodes use `--surface`, `--accent` and `--line-strong`. Keep labels readable, and keep or add a plain list version for keyboard and screen-reader users.
  - *On phones:* show the expandable list first, with a button that opens the 3D map full screen. Load the 3D code only when that button is tapped. Support one-finger rotate, pinch zoom, tap to select, and 44 px reset and close buttons. The map must never trap normal page scrolling. Limit the pixel ratio to 2 and stop drawing when nothing moves.
- **Tables:** left-aligned, horizontal dividers only, sticky header.
  - *On phones:* tables of up to four columns become stacked blocks with each label beside its value. Wider tables scroll inside their own container with the first column fixed and a visible edge fade. The page itself never scrolls sideways.

If a page listed here does not exist, skip it. Do not create it.

---

## 8. Backgrounds and images to create

Generate the artwork with code. Put the scripts in `scripts/brand/` with fixed random seeds, so results can be reproduced. Save output in `public/brand/`.

| File | What to make |
|---|---|
| `wave-hero.svg` | Two or three wide ribbons crossing the frame, each built from 40 to 60 thin, evenly offset curves. Strokes 0.75 px, `#2F6470`, 10 to 35% opacity, fading at both ends. 2400 × 1200 |
| `wave-hero-mobile.svg` | A new portrait composition, not a crop: one or two ribbons, 20 to 25 curves, kept away from the heading. 800 × 1200 |
| `wave-banner.svg` | A flatter, quieter version. 2400 × 600, plus `wave-banner-mobile.svg` at 800 × 600 with fewer lines |
| Page light pools | CSS only: two or three large `radial-gradient` layers of `--glow` fading to transparent, placed off the left and right edges. No image file and no blur filter. One smaller pool on phones |
| `illustration-response.svg` | Isometric scene on concentric rings: a large teal shield or switch in the centre, with small server, bank and phone blocks around it, joined by lines. Solid shapes, three teal shades per block for top, left and right faces. No people |
| `illustration-network.svg` | Same isometric system: connected institutions, one node isolated from the rest |
| `illustration-*-mobile.svg` | A simplified version of each illustration: fewer blocks, thicker lines, close to square, clear at 320 px wide |
| `feature-padlock.webp` and `.avif` | A 3D render made with Three.js: dark metal padlock on a circuit-board surface, teal and steel-blue side lighting, shallow depth of field. 1600 × 1000, no text. Also render a 4:5 phone version, 800 × 1000, with the padlock centred and filling more of the frame |
| `og-pt.png`, `og-en.png` | 1200 × 630 social image: site name, one line, wave artwork. Keep the content inside the central 630 × 630 area and the text large, because WhatsApp shows it as a small and sometimes square preview. Under 300 KB |
| `favicon.svg`, `apple-touch-icon.png`, 192 and 512 px PNG icons | A simple mark that stays clear at 16 px and as a phone home-screen icon |

**Rules**

- Draw every illustration from one shared isometric grid and palette, so they look like one set.
- Render each asset, open it and look at it before using it. If the padlock does not look convincing, use an isometric SVG padlock instead and tell me.
- Keep the existing logo. If there is none, set the site name in Jost 600 beside the favicon mark. Do not imitate the emblem of any government body, regulator or bank.
- SVGs under 60 KB after SVGO, mobile SVGs under 25 KB, photos under 180 KB on desktop and 80 KB on phones.
- Use `<picture>` with a `media` attribute where the mobile composition differs, and `srcset` with a correct `sizes` where only the resolution differs. Provide photos at 480, 800, 1200 and 1600 px wide. A phone must never download the desktop file.
- Set width and height, or `aspect-ratio`, on every image so nothing jumps while loading. Lazy-load images below the first screen.
- Text must never sit on a busy part of an image. Never put essential text inside an image, because it becomes unreadable on a phone.
- Check each mobile image at 360 px wide before using it.
- Write useful alt text in both languages. Decorative artwork gets empty alt text.
- Do not hotlink images or use stock photos.

---

## 9. Motion, accessibility and security

**Motion**
- Colour and border transitions of 150 ms, `ease-out`. Nothing else moves by default.
- The hero wave may drift very slowly using `transform` only. It stays still below 1024 px and under `prefers-reduced-motion: reduce`.

**Accessibility, WCAG 2.2 AA**
- Text contrast at least 4.5:1. Input borders, icons and focus rings at least 3:1.
- Focus ring: 2 px `--accent`, 2 px offset, on every interactive element.
- Touch targets at least 44 px, with at least 8 px between neighbours. Correct heading order, landmarks and a skip link.
- `lang` matches the active language on every page.

**Mobile devices**
- Respect safe areas with `env(safe-area-inset-*)`, and use `dvh` or `svh` instead of `vh`.
- Everything works in portrait and landscape.
- The site works inside WhatsApp's in-app browser as well as Chrome on Android and Safari on iPhone.
- Performance targets on a mid-range phone over 4G: largest content visible within 2.5 s, layout shift under 0.1, interaction response under 200 ms, and under 500 KB transferred on first load of the home page.

**Security and privacy**
- No new third-party requests: no CDN fonts, scripts, icons, analytics or images.
- Do not loosen the Content Security Policy or any security header. If a style needs `unsafe-inline`, find another way.
- Do not add storage, cookies, logging or network calls. If the site promises not to save reported information, that must stay true.
- Pin new dependencies, run `npm audit`, and list each one with its licence.

**Print**
- Add a print stylesheet for playbook pages: white background, black text, no navigation or artwork, and steps that do not split across pages.

---

## 10. Quality check

Look at screenshots of each page and answer honestly. Fix every "no".

- With the logo covered, does this look like a real security organisation's site?
- Is teal rare enough that it always points to something useful?
- Do neighbouring sections use different layouts?
- Are all icons from one family, at consistent sizes?
- Can someone under pressure find the first incident action within five seconds?
- Does the Portuguese version look as finished as the English one?
- Is there no sideways scrolling on any page, from 320 px up?
- On a phone, can every card be read in full and tapped with a thumb?
- Does every image look composed for the phone, rather than cropped or shrunk?
- Does the phone version avoid long stretches of empty space or repeated tall cards?

---

## 11. Phases

Commit after each phase. Run the build, lint and existing tests each time.

For every phase, finish and check the phone layout first, then tablet, then desktop.

1. **Foundation:** tokens, fonts, base styles, breakpoints, icon component
2. **Shared components:** header, footer, buttons, cards, forms. Build a development-only `/styleguide` page showing every component and state at phone, tablet and desktop widths. It must return 404 in production
3. **Artwork:** the assets in section 8, in mobile and desktop versions. **Show me the style guide and artwork at 390 and 1440 px, then wait for my approval**
4. **Home page**
5. **Inner pages**
6. **Clean-up:** delete unused styles, components, images and packages. Search for leftover raw hex values and emoji icons
7. **Verification:** screenshots of every page at 360, 390, 768, 1024 and 1440 px in both languages, saved in `design/after/`, plus the home, playbook and alert pages in phone landscape. Add an automated test that loads every page at 320, 360, 390, 412 and 768 px in both languages and fails if the page is wider than the screen. Run Lighthouse on mobile, aiming for 90+ performance and 95+ accessibility. Run an axe scan with no serious issues. Re-run the project's security tests

**Finish with** a preview deployment or local URL, before and after screenshots for phone and desktop, Lighthouse scores, the list of new dependencies, and anything you could not complete. List what I should check by hand on a real Android phone and iPhone, including opening the link from WhatsApp. Then add a short "Brand" section to `CLAUDE.md` that points to the tokens and summarises sections 3 to 7, including the phone-first rule, so later pages stay consistent.

Do not merge or deploy to production. I will do that after review.
