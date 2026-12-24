# SPEC-MINDMAPS: 3D interactive mind maps

Addition to `SPEC.md`. Version 1.0, 23 December 2026.

Everything in `CLAUDE.md` and `SPEC.md` still applies: neutrality, languages, security, privacy, sources, release gate. Where this file makes an exception, it says so. Requirement IDs start with `MAP-`.

## 1. What to build

One page that shows four mind maps in the same interactive 3D space, with a button for each:

| Button (PT) | Button (EN) | Content |
|---|---|---|
| Tipos de segurança | Types of security | Cybersecurity, its fields, controls and common threats |
| Leis e regulamentos | Laws and regulations | Laws, pending regulations, duties, financial rules, treaties |
| Quem gere | Who manages | From the National Council to each institution's team |
| Um banco tem um incidente | A bank has an incident | Who to contact, when and why |

- **MAP-1** Address: `/mapas` (PT) and `/en/maps` (EN). Add it to the main menu and as a card on the home page.
- **MAP-2** All maps use one engine, one design and one data file. Adding a fifth map must need only new data, no new code.
- **MAP-3** Each map has a shareable link: `/mapas#leis`, `/en/maps#laws`. A node can be linked too: `#leis/lei-13`. Accept only IDs that exist in the data file. Never insert text from the URL into the page.

## 2. Files supplied

| File | Use |
|---|---|
| `mindmaps-data.json` | Move to `src/data/mindmaps.json`. Complete content: 4 maps, 169 nodes, both languages, links, status |
| `reference-1-overview.jpg`, `reference-2-focus.jpg`, `reference-3-rotated.jpg` | Visual reference. Keep in `docs/reference/`, add that folder to `.gitignore`, never publish |

## 3. Reference and originality

Reference: https://www.sciqst.com/mindmaps/aYXnqSBiTDUd?view=3d

- **MAP-4** Match the experience: dark space, glowing ringed spheres, curved links, camera flight, level legend, hint bar.
- **MAP-5** Write original code. Do not copy, download or decompile that site's scripts, styles, images, text or map content. Do not use its name or logo anywhere, including comments.
- **MAP-6** Replace its product buttons ("Public Mindmaps", "Mindmap Generator") with our map buttons.

### What was observed on the reference

Measured from screenshots at 952 px wide. Values are approximate targets, not exact rules.

| Element | Observed |
|---|---|
| Background | Pure black with sparse, tiny, dim star points |
| Node | Solid lit sphere with a white highlight, inside a translucent halo about 1.9 times its diameter, with a flat tilted ring about 2.5 times its diameter |
| Links | Thin, gently curved lines, coloured by level |
| Labels | Rounded dark box above the node, thin gradient border in the level colour, white text, always facing the viewer |
| Overview | Labels only on levels 1 and 2. Whole map fits the screen |
| Hover | Labels of the node's children appear. Hint bar text and border change |
| Click | Camera flies to the node in under 2 seconds. Node sits near the centre. Its level is highlighted in the legend. Parent and children stay bright; everything else fades to about 10% |
| Drag | Scene orbits around the focused node, with real depth and perspective |
| Top bar | Rounded translucent bar with four equal buttons; the main one is solid blue |
| Left panel | "Levels" legend: colour dot, level name, node size |
| Bottom | Centred rounded hint bar: hover, click to focus, hold 1 second to expand, double-click to search |

Not tested on the reference: hold, double-click and zoom. Section 6 defines how ours must behave.

## 4. Visual design

- **MAP-7 Level styles.** Our maps use four levels. The rest are reserved.

| Level | Core colour | Relative size |
|---|---|---|
| 1 | `#1E40AF` | 30 |
| 2 | `#3B82D6` | 25 |
| 3 | `#D9962F` | 20 |
| 4 | `#5FA58A` | 15 |
| 5 | `#B9588F` | 15 |
| 6 | `#7A35A0` | 13 |

  Adjust shades if needed for contrast, and keep them distinguishable for colour-blind users.

  The level colours stay on this page, because they carry meaning. The page and toolbar around the map follow `REDESIGN_PROMPT.md`.

- **MAP-8 Node:** lit core sphere, translucent halo, tilted ring. Rings rotate slowly on the focused node only.
- **MAP-9 Status.** Colour shows level, so status needs its own signal: a small badge on the label with icon and text ("Em vigor", "Pendente", "Em criação", "Por confirmar", "Activo"). Nodes that are pending, being created or to be confirmed also have a dashed ring. Never use colour alone.
- **MAP-10 Links:** curved lines, blending from parent to child colour. The path from the root to the focused node is brighter.
- **MAP-11 Labels:** crisp at any zoom (the reference blurs), at least 13 px on screen when visible, always facing the viewer. Labels must not overlap: hide the lower-priority one, in order focused, hovered, ancestor, child, other. Wrap to two lines at most.
- **MAP-12 Depth:** distant nodes fade slightly. Star field: up to 400 static points.
- **MAP-13 Interface:** same fonts, buttons and icons as the rest of the site. The map area is dark, like the rest of the site.
- **MAP-14 Exception to DES-4:** glow, stars and camera flight are allowed on this page only, because they support navigation. No sound, flashing or particles.

## 5. Page layout

**Desktop (1024 px and wider)**

```
+--------------------------------------------------------------+
| [Tipos] [Leis] [Quem gere] [Incidente]   [3D|2D|Lista] [Repor]|
+--------------------------------------------------------------+
| Levels    |                                    | Details      |
| legend    |            3D scene                | panel        |
| + status  |                                    | (on focus)   |
+--------------------------------------------------------------+
|  Path: Leis > Leis principais > Lei 13/2026                   |
|  Hint: Passe o cursor · Clique para focar · ...               |
+--------------------------------------------------------------+
```

- **MAP-15 Map buttons:** always visible, with the active one clearly marked. Switching maps fades out, loads and fades in within 1 second, without reloading the page.
- **MAP-16 Controls:** Repor vista / Reset view, 3D | 2D | Lista / List, zoom in, zoom out, expand all, collapse all, full screen, copy link. Every gesture must also have a visible button.
- **MAP-17 Legend:** level colour, name and node size, plus the status key. Hovering or selecting a level highlights its nodes. It can be collapsed.
- **MAP-18 Details panel**, opened on focus:
  - name, level and path
  - description
  - status badge and "last checked" date
  - links, labelled as official or not official
  - "Saber mais" / "Learn more" button to the site page in the node's `page` field
  - parent, children and siblings as buttons
  - for a level 4 node without its own description, show the parent's description
- **MAP-19 Phone:** the list shows first, with a button that opens the 3D map full screen. The 3D code loads only when that button is tapped. In the map, the scene fills the screen below the map buttons, which scroll sideways. Legend is closed by default. Details open as a bottom sheet with a drag handle and a close button. The focused node stays visible above the sheet.
- **MAP-20** Page scrolling must not get trapped. On phones, one finger rotates only in the full-screen map; reset and close buttons of at least 44 px are always visible.

## 6. Interaction

| Action | Mouse | Touch | Keyboard | Result |
|---|---|---|---|---|
| Preview | Hover | none | Focus in list | Show children's labels, pointer cursor, hint text changes |
| Focus | Click | Tap | Enter | Camera flight, dim unrelated nodes, open details |
| Expand or collapse | Hold 1 second | Hold 1 second | Space | Show or hide the branch, with a progress ring while holding |
| Search | Double-click | Button in details | S | Open site search with the node's name |
| Rotate | Drag | One-finger drag | Arrow keys | Orbit around the focused node |
| Zoom | Wheel | Pinch | + and - | Zoom between set limits |
| Move | Right-drag | Two-finger drag | Shift + arrows | Pan |
| Up one level | Click empty space | Tap empty space | Escape or Backspace | Focus the parent, then the overview |
| Reset | Button | Button | 0 | Return to the overview |

- **MAP-21 Camera flight:** 900 to 1,200 ms, smooth start and stop, can be interrupted. End with the node about 15% of the scene width, clear of all panels.
- **MAP-22** Unrelated nodes and links fade to about 12% opacity. Ancestors, children and siblings stay readable.
- **MAP-23** A click must not fire at the end of a drag or a hold. Wait at most 250 ms to tell a click from a double-click.
- **MAP-24** Keyboard shortcuts work only while the map has focus.
- **MAP-25** Slow automatic rotation may run in the overview. It must stop on any interaction, have a pause button, and stay off for reduced motion.
- **MAP-26 Hint bar:** text matches the current state and input type (mouse or touch), in the page's language.

### Starting state

- **MAP-27** Show levels 1 to 3 with labels on levels 1 and 2. Level 4 appears when its parent is focused or expanded.
- **MAP-28** The user must reach any node in four actions or fewer.

## 7. The other two views

All views share the same data, focus and details panel. Switching view keeps the selected node.

- **MAP-29 2D view:** original SVG tree or radial map with the same colours and statuses. Used for printing and as a fallback.
- **MAP-30 List view:** an accessible tree (`role="tree"`) with full keyboard support. It contains all the information in the 3D view and is the main route for screen readers.
- **MAP-31 Automatic choice:** open in 3D by default from 768 px, and in the list on phones. Open in 2D if WebGL is missing or fails, or if the user prefers reduced motion or reduced data. Say why in one short line and offer the 3D button where it can work.
- **MAP-32** If the graphics context is lost, recover or switch to 2D without losing the selected node.
- **MAP-33 Reduced motion:** no flights, rotation or ring animation. Focus changes instantly.

## 8. Data

- **MAP-34** Validate `src/data/mindmaps.json` at build time with this shape. Fail the build on duplicate IDs, missing translations, unknown statuses, invalid links, a `page` that does not exist, or a missing description on levels 1 to 3.

```ts
type Text = { pt: string; en: string };
type Status = 'in-force' | 'active' | 'being-created' | 'pending' | 'to-confirm';

interface MapNode {
  id: string;
  label: Text;
  description?: Text;        // required on levels 1 to 3
  status?: Status;
  page?: string;             // Portuguese path in SPEC.md section 5
  links?: { label: Text; url: string; official: boolean }[];
  lastChecked?: string;      // ISO date
  children: MapNode[];
}
interface MindMap { id: string; slug: Text; order: number; button: Text; root: MapNode }
```

- **MAP-35** For English pages, translate `page` through the route table. Until a page exists, hide its button instead of breaking the build; list the missing pages in `docs/PROGRESS.md`.
- **MAP-36** Positions are calculated, not stored: a balanced 3D radial layout, the same on every visit. Spread branches evenly, keep subtrees together, and prevent nodes from overlapping.
- **MAP-37 Before publishing, check every fact and link** against official sources. The data comes from research on 23 December 2026. In particular:
  - new regulations under Law 13/2026, due by about 28 December 2026
  - Banco de Moçambique deadlines (the 24-hour, 10-day and 30-day leads come from an unofficial copy)
  - whether the financial sector CSIRT is active
  - oversight of INCM and ATDI
  - publication of the personal data protection law
  - links to `digital.gov.mz` and links with accents in the file name
- **MAP-38** Show "Informação verificada em [data]" / "Information checked on [date]" on the page, with a note that it is a guide and not legal advice.
- **MAP-39 Check for old information:** `npm run check` warns when a node with a status was last checked more than 60 days ago.
- **MAP-40** The incident map must agree with `/notificacoes` and the first-15-minutes page. Test this.

### Corrections to `SPEC.md`

- `csirt.gov.mz` is the **Government** CSIRT, for the public administration, run by ATDI.
- The **National** CSIRT is `ncsirt.mz`, within INTIC. Its incident form is `https://ncsirt.mz/formulario_ncsirt/inicio.php`. Update `/reportar`, `/notificacoes`, `/recursos` and templates to use the correct body.
- Law 13/2026, article 36, gives sector regulators the task of creating sector CSIRTs. The National CSIRT lists one for Banco de Moçambique as being created.

## 9. Technical requirements

- **MAP-41** Use `three` with its own orbit controls. I approve adding `three` as the only new runtime package, after the package checks in `CLAUDE.md`. No 3D wrapper, physics or animation library.
- **MAP-42 Loading:** load the 3D code only on this page, after the main content is usable. The list view is in the HTML and works without JavaScript. Show a short loading state.
- **MAP-43 Size:** 3D code at most 250 KB compressed, including `three`. Import only what is needed.
- **MAP-44 Speed:** 60 frames per second on an ordinary laptop, and at least 30 on a mid-range Android phone. Limit pixel density to 2, share shapes and materials, and reduce detail automatically when slow.
- **MAP-45 Battery and memory:** draw only when something changes. Stop when the tab is hidden or the map is off screen. Release all graphics memory when switching maps or views; memory must not grow after 20 switches.
- **MAP-46 Security policy:** no change to the Content-Security-Policy, no `eval`, workers or WebAssembly. Draw all textures in code. Text enters the page only as plain text.
- **MAP-47 External links:** add the hosts in the data file to the allowed list in SEC-1. Open them in a new tab with `noopener noreferrer`. Show the destination's name and mark unofficial sites.
- **MAP-48 Privacy:** no storage, tracking or network requests. View choice is not remembered.
- **MAP-49 Offline:** all maps work offline after the first visit. External links show that they need a connection.
- **MAP-50 Lighthouse:** SPEC TEC-7 applies to the initial load of this page. Mobile performance may drop to 90 here if 95 cannot be reached; explain why.

Suggested structure:

```
src/data/mindmaps.json
src/tools/mindmap/data.ts       Validation, lookup, paths
src/tools/mindmap/layout.ts     3D and 2D positions (pure functions)
src/tools/mindmap/state.ts      Map, focus, expanded nodes, view
src/tools/mindmap/scene3d.ts    Scene, nodes, links, camera, picking
src/tools/mindmap/labels.ts     Label placement and overlap
src/tools/mindmap/view2d.ts     SVG view
src/tools/mindmap/list.ts       Accessible tree
src/tools/mindmap/panel.ts      Details panel and bottom sheet
src/pages/mapas.astro  src/pages/en/maps.astro
```

## 10. Accessibility

- **MAP-51** WCAG 2.2 AA for all controls, panels and labels. Touch targets of at least 44 px.
- **MAP-52** The 3D canvas has a text name, and a link before it reads "Ver como lista" / "View as a list".
- **MAP-53** On focus, announce once: name, status and number of children.
- **MAP-54** Focus moves to the details panel only when opened by keyboard, and returns to the map on close.

## 11. Tests

- **Data:** validation rules, both languages, allowed hosts, broken links.
- **Layout:** same result every time; no overlapping nodes, tested with 300 nodes.
- **Interaction:** every row of section 6, by mouse, touch and keyboard; click versus drag versus hold versus double-click.
- **Views:** same node stays selected across 3D, 2D and list; fallback with WebGL disabled; context loss.
- **Links:** valid, unknown, malformed and hostile values after `#` never break the page or appear in it.
- **Visual:** screenshots of the overview and one focused node per map, at 360, 768 and 1440 px, in both languages. Compare with the references for feel, not pixel by pixel.
- **Performance:** frame rate, compressed size, and memory after 20 map switches.
- **Accessibility:** axe, keyboard-only use, reduced motion.
- **Security:** full `npm run test:security` with the unchanged security policy.
- **Real devices:** a checklist for me to test on an iPhone and an Android phone.

## 12. Milestones

Finish the current milestone first. Then insert this work before SPEC milestone 7 (complete security testing), so that it goes through the same release gate.

| # | Deliver | Accept when |
|---|---|---|
| M1 | Data file validated, list view and details panel, page and map buttons in both languages | All content usable without 3D. **STOP** |
| M2 | 3D prototype with one map (Leis): nodes, links, labels, orbit, focus flight | I agree that it feels like the reference. **STOP** |
| M3 | All four maps, all interactions, 2D view, legend, sharing links | Sections 5 to 7 met. **STOP** |
| M4 | Phone layout, accessibility, fallbacks, performance, tests | Sections 9 to 11 pass. **STOP** |
| M5 | Facts and links checked, SPEC corrections applied | No unverified fact is shown as confirmed. **STOP** |

Nothing in this file permits a push or deployment. SPEC section 14 still decides.

## 13. Later, not now

- A map of the kill switch, built automatically from the endpoint registers
- A guided tour that flies through a map step by step
