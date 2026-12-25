# Progress

Read this first in every session. Last updated: 24 December 2026.

**Current state: redesign published on 24 December 2026** at `https://playbook-kill-switch.vercel.app`, from commit `ada902a`. First published on 23 December 2026 from commit `a046088`. The owner approved milestones 7 and 8, and then publishing, in chat.

## Done

- [x] Section 16 questions answered
- [x] `RESEARCH.md`: all eight RES-4 leads checked, 12 source conflicts listed
- [x] `THREAT-MODEL.md`: threats, controls, tests, draft headers, review of the earlier prototype
- [x] `DESIGN.md`: reference site recorded, original direction, colours, wireframes
- [x] `.gitignore` and `.neutrality-terms` created early, so the terms cannot be committed by accident

Milestone 1:

- [x] Project settings that ask before any push, repository creation or deploy; forced pushes and skipped hooks are refused
- [x] Nine approved packages plus `@types/node`, exact versions, install scripts off
- [x] Strict headers in `vercel.json`; `preview:secure` serves the build with them
- [x] One route list for the menu, language switch, `hreflang` and checks
- [x] Design system, home page and error page in both languages; emergency page as a marked draft
- [x] All scripts named in `CLAUDE.md`

Milestone 2:

- [x] Data model in `src/data/`, checked on every build: a missing field, broken link, real-looking address or missing card stops the build (REG-4, REG-5)
- [x] External register (26 interfaces) and internal register (16), with search and filters
- [x] Shutdown sequence and attack matrix
- [x] Two sample cards, `mobile-apis` and `identity`, each printing on one A4 page in both languages (KS-3)
- [x] Excel template in both languages

Milestone 3 (milestone 2 approved on 23 December 2026):

- [x] All 30 shutdown cards; `pendingCards` is empty and each card prints on one A4 page in both languages (KS-3)
- [x] Seven pages: overview, levels, decision, reduce time, protect, restore, examples (KS-1, KS-2, KS-4 to KS-9)
- [x] The build also stops on a target above its level's maximum, a wrong authority, an automatic cut that is not allowed, and an example with wrong times or reports
- [x] The parts of the source papers used on these pages were reread: Aviso 2/GBM/2024 articles 24, 25, 34, 35 and 40, the IMF note, and the disconnection and reconnection parts of the G7 annex

Milestone 4 (milestone 3 approved on 23 December 2026):

- [x] Two-person approval for the eight most sensitive cuts (KS-4)
- [x] Alert tool at `/reportar` and `/en/share-alert` (REP-1 to REP-7, REP-9, REP-11), with its own stricter policy and a code check that refuses any way to send or store data
- [x] TST-4 passes in Chromium and WebKit: no request, storage, cookie, log or address change while filling in, sharing, copying and saving; reloading, going back and reopening clear everything
- [x] Attack and oversized input tests on every field (TST-3, for this page)
- [x] Official channels with sources (REP-10). The full list is on `/notificacoes`
- [x] `/privacidade` in both languages (REP-12)
- [x] "Partilhar alerta" button on every page (NAV-2)
- [x] `DEVICE-CHECKLIST.md` for the real phone test (TST-8), to be done on the approved preview
- [x] REP-8: tested again with the service worker in milestone 6

Milestone 5 (milestone 4 approved on 23 December 2026):

- [x] One list of 11 legal deadlines in `src/data/deadlines.ts`. Pages, templates and Word files take them from there, and the build stops on a deadline in the text that is not in the list
- [x] `/notificacoes`: clocks, 7 legal duties and 13 good practices, kept apart (PB-5)
- [x] `/comunicacao-clientes`: 5 situations in 6 formats, with fields, limits and approval list (CC). The build checks SMS length with the longest field values, and refuses banned wording
- [x] `/modelos`: 13 templates in both languages, to copy or download in Word, with SHA-256 for every file (PB-6). The regulator ones follow the numbering of the official forms
- [x] The scan now opens every Excel and Word file. Until this milestone it could not see inside them, because they are compressed; a planted name proved the fix (TST-2)
- [x] Law rechecked on 23 December 2026: see C-9 in `RESEARCH.md`

Milestone 6 (milestone 5 approved on 23 December 2026):

- [x] The last pages, in both languages: emergency, AI threats, response and its four phases, roles, exercises, implement, resources. Every page is now `ready`
- [x] Diagrams with text versions: four phases, incident flow, interface map, notification timeline (DES-6)
- [x] Search without accents, in the current language (NAV-1); previous and next links (NAV-7); copy, share and print on pages and sections (NAV-3); link previews (NAV-5)
- [x] Offline use after the first visit, with a notice and an off switch (NAV-6, SEC-4). See section 6 of `THREAT-MODEL.md`
- [x] Full playbook as a PDF in each language, 133 pages in Portuguese and 132 in English, one page per shutdown card (NAV-4)
- [x] Law reread for the new pages. One duty added: payment service companies (L-12), so the list has 12 deadlines and 8 legal duties

Milestone 7 (milestone 6 approved on 23 December 2026):

- [x] All tests of section 13 that can run here, with an independent review (TST-7). Results in `SECURITY-REPORT.md`
- [x] 13 findings: none critical or high. All fixed, except two known limits of the design
- [x] New attack tests: every address, the search box, a tampered index and the offline copy
- [x] Software bill of materials with `npm run sbom` (SEC-5)
- [ ] TST-8 on real phones, by the owner

Milestone 8:

- [x] Full gate on a clean copy: check, 1,309 tests, scan and release check
- [x] New private GitHub repository `playbook-kill-switch`, with dependency alerts. Branch protection and secret scanning are not offered for private repositories on the free plan
- [x] New Vercel project. Preview behind a login, then production
- [x] Live check: see section 4 of `SECURITY-REPORT.md`

**How to publish a change.** Run the gate, get the owner's "aprovado", then push to `main`. Since the repository became public on 24 December 2026, the host publishes every push to `main` by itself, including a merged pull request. Do not push or merge anything to `main` that has not passed the gate.

**How to roll back.** In Vercel: project, Deployments, open an earlier production deployment, "Instant Rollback". The version before the mind maps is commit `a046088`. To take the site down, delete or pause the project; to clear the copies on devices first, use the off switch in section 6 of `THREAT-MODEL.md`.

Mind maps (`SPEC-MINDMAPS.md`). **Published on 24 December 2026** from commit `28a19bd`:

- [x] CSIRT corrections merged: `SPEC.md` 1.2, `/notificacoes`, `/modelos`, `/reportar`, `/recursos`. Article 36 read in the official text
- [x] M1: data checked on every build (MAP-34), list view, details panel, page in both languages, menu and home card
- [x] M2 and M3: four maps, 174 nodes, in 3D, 2D and list, with every action of section 6 and shareable links. The owner asked for all of it at once, so the stops after M1 to M4 were joined into one review at the end
- [x] M4: phone layout, fallbacks, keyboard and axe. Tests in `tests/unit/mindmaps.spec.ts` and `tests/browser/maps.spec.ts`
- [x] M5: facts and the 37 links checked on 23 December 2026, differences below settled
- [x] Full test run: 1,382 passed, 0 failed, 143 skipped (tests that need another browser). The licence link of `three` was added afterwards, and the map, page and security tests were run again
- [ ] The owner's review, including "it feels like the reference" (M2) and the phone test
- [x] Release gate: 1,382 passed, 0 failed, 143 skipped, all scans passed. Owner's approval given on 24 December 2026
- [x] Protected preview, production and live check: see section 6 of `SECURITY-REPORT.md`

Governance model and Mozambican Portuguese, on the branch `governance-pt-mz`. Plan approved by the owner on 24 December 2026. Published on 24 December 2026:

- [x] Update 1, corporate governance model: `SPEC.md` 1.4 (GOV-1 to GOV-8, KS-4, PB-4). `/funcoes` has the framing, lines of defence, legal duties with their articles, board, CIO and CISO mandates, 22 roles, RACI, escalation, segregation of duties and risk ownership. The other pages, registers, templates, examples and maps follow it
- [x] Aviso n.º 2/GBM/2024 and Lei n.º 13/2026 reread for this. `RESEARCH.md` corrected and extended. Two sources read and added: F-18 (IIA) and F-19 (COSO)
- [x] New checks stop the build when a mandate, line, article or role is missing, when two segregated duties share a role, or when a template and the notification table name different people
- [x] Two independent reviews: 33 and 20 findings, all fixed. Full test run afterwards: 1,426 passed. One earlier run at a higher load had 19 timeouts; they did not come back at the normal load. One sentence changed after the full run, on who does the monthly comparison; for it, only the build, checks and unit tests ran
- [x] Table of changes and responsibility issues for the owner, kept outside this repository
- [x] STOP 1: the owner approved Update 1 and agreed with all 14 open choices, 24 December 2026
- [x] Update 2, Mozambican Portuguese (LANG): all the Portuguese text read and revised, in pages, registers, cards, templates, client messages, maps, PDF, `README.md`, `DISCLAIMER.md` and `docs/PERSONALIZAR.md`. "Corte" is now "isolamento", and each verb fits its object (conter, isolar, suspender, bloquear, interromper). No legal deadline, figure, article or approver changed. The emergency page now gives the 5-minute limit that the decision page already had, instead of "a few minutes"
- [x] Three independent readings of the result: 68 findings, all acted on, a few with other wording than the reader proposed. The English changed only where the same sentence could be misread there too: the payment trigger and the 5-minute limit on the emergency page, the N5 test, the client and regulator rule, read-only file shares, the outage page, "Where to act" in the sequence, and a few template and open-point lines
- [x] Full test run afterwards: 1,426 passed, 0 failed. Secrets, neutrality and dependency scans passed. No sideways scroll on the 60 Portuguese pages at 320 and 1280 px
- [x] STOP 2: the owner approved the Portuguese text, changed two alert phrases and the English alert label (REP-6), and asked for a review of the English, 24 December 2026
- [x] English review: all English read against the Portuguese. One name for the action ("isolation"), and each verb fits its object. A fresh reader found no changed figure, deadline, article or duty strength; its wording points are fixed. Full test run: 1,426 passed. Afterwards only the English link preview image changed; build and scan passed
- [ ] A native Mozambican reader confirms "isolamento", the client messages, "exercício de mesa", "regime de disponibilidade", "palavra de código", "contas de passagem", "contas usurpadas", "alvo" and "compilação"
- [x] Owner approved three changes, 24 December 2026: "Monitor the logs" (REP-6); the CSIRT notification duty now reads as in `deadlines.ts` and `RESEARCH.md` (significant impact, deadline set by the Autoridade); the remote access trigger names an unknown device
- [x] Final independent checks of legal statements and role conflicts: 4 legal and 8 governance points, all fixed. Added: Aviso n.º 2/GBM/2024 article 58 (yearly red team for systemically important institutions)
- [ ] `[A CONFIRMAR]` with legal: whether low-level cyber incidents are reported under article 6 of Aviso n.º 2/GBM/2024
- [ ] `[A CONFIRMAR]` with legal: that wording of the CSIRT duty, and the deadline itself
- [x] Version 0.2.0 prepared and merged into local `main`. Full gate passed on 24 December 2026 at commit `2d5c850`: 1,158 browser and unit tests, 268 security tests, scans and release check. Tests now run on half the cores, after click time limits failed under load. See section 7 of `SECURITY-REPORT.md`
- [x] STOP 3: the owner wrote "aprovado" on 24 December 2026. Published from commit `6c9eb77`; live check passed. To go back: Instant Rollback to the deployment of commit `92ded16`

Reporting lines on the roles page, approved by the owner on 25 December 2026 (GOV-2, GOV-4, PB-4):

- [x] The CSIRT, which includes the SOC, reports to the CISO. CIO and CISO both report to senior management, with independent access to the board on cyber security. RACI: the CISO answers for detection, escalation and the contracted SOC; the CIO still answers for N1 to N4 isolations. Only the roles page and the PDFs that contain it changed. Page tests, checks and scan run; security tests not run, at the owner's request
- [ ] `[A CONFIRMAR]` with legal: the CISO both leads the CSIRT and oversees cyber risk, against article 16, n.º 1 j) of Aviso n.º 2/GBM/2024 (oversight independent of operations)

Redesign (`REDESIGN_PROMPT.md`), on the local branch `redesign/brand-v1`. Published on 24 December 2026:

- [x] `SPEC.md`, `CLAUDE.md` and `SPEC-MINDMAPS.md` agree with the brief. The maps keep their level colours; phones open the list first
- [x] Section 1: screenshots of every page in both languages in `design/before/` (kept out of git, 136 MB) and the written audit
- [x] Owner approved the audit, three packages (Jost, IBM Plex Mono, Phosphor icons) and Lighthouse on 24 December 2026
- [x] Phase 1, foundation: colours, letters and icons in one place, served from this site, with their licences linked on `/recursos`
- [x] Phase 2, shared parts: header, phone menu, red strip, buttons, cards, forms, footer. `/styleguide` exists only in `npm run dev`
- [x] Phase 3, artwork: made by the scripts in `scripts/brand/`, each with its own phone version. The padlock is a 3D render; the flat fallback was not needed. The photos are left out of the offline copy
- [x] Owner's approval of the style guide and artwork, 24 December 2026
- [x] Phase 4, home page
- [x] Phase 5, inner pages: contents list as a sheet on phones and a column from 1024 px, long entries folded on phones, network illustration on the kill switch page, maps as a list first on phones with the 3D map in the whole window on request, empty tick boxes on paper
- [x] Phase 6, clean-up: unused words, sizes and raw colours removed. Raw colours stay in `tokens.css`, the map's level colours (`layout.ts`), the 3D scene and the alert image, which draw on a canvas
- [x] Phase 7, verification, 24 December 2026. Lighthouse 13.9.1, mobile, on the local build, 15 pages: performance and best practices 100 on all; accessibility 100, except `/en/emergency` 97; SEO 100, except the alert page
- [ ] Exception to TEC-7: SEO is 92 on `/reportar` and `/en/share-alert`. Lighthouse reads `robots.txt` from inside the page and `connect-src 'none'` blocks it (REP-7). The policy stays
- [ ] `/en/emergency`: Lighthouse sees card buttons partly under the fixed bottom bar at one scroll position. They are 56 px high and scroll clear of it
- [x] Private preview of commit `c4a7bfa`, 24 December 2026, approved by the owner: all 210 files match the tested build, headers present on every one, hidden from search engines, 3D map and alert text work
- [ ] On the private preview only, search, the offline copy and the connection check do not work: they send no cookies, so the host's login refuses them. Checked on the live site after publishing: all three work
- [x] Redesign published after the owner wrote "aprovado", 24 December 2026. Live check: 210 files match the tested build, headers present, no errors on nine pages, 3D map, alert text, search and offline copy work. To go back: Instant Rollback in Vercel to the deployment of commit `28a19bd`
- [x] Browsers now keep files under `/_astro/` for 5 minutes, not a year, so a missing file during a release does not stay missing. Published on 24 December 2026 from commit `ada902a`, after a full gate (1,411 passed). To go back: Instant Rollback to the deployment of commit `5743adf`
- [x] Repository documents for people who want to copy the project, 24 December 2026: `README.md` and `README.en.md` with screenshots, `docs/PERSONALIZAR.md` and `docs/CUSTOMISING.md`, `DISCLAIMER.md` in both languages, and `LICENSE` with the official CC BY 4.0 text. The steps for name, address, colour, PDF names, offline switch and term list were tried on a separate copy: its unit, Chromium and security tests passed (774) after the change of name, address and colour. No file of the site changed
- [ ] Owner: legal review of `DISCLAIMER.md`
- [x] Repository made public on 24 December 2026, at the owner's request. Checked first: no secrets, listed names or personal details in any file or commit, and no issues, releases or keys. Opened and cloned without an account afterwards. Exception to NEU-1, accepted by the owner: the account name is part of the repository's address. It stays out of the site, files and commits
- [x] Confirmed on 24 December 2026 with commit `92ded16`: a push to `main` now publishes by itself. Live check afterwards: 210 files match the tested build, headers present, no errors on nine pages
- [x] Protections turned on, approved by the owner: secret scanning, push protection, Dependabot security updates, and no forced pushes or deletion on `main`, also for the owner
- [ ] Owner: check the live site by hand on a real Android phone and iPhone, including opening it from WhatsApp

Measured on this computer (Apple M2): 3D code 141 KB compressed, limit 250. 60 frames per second while turning, also at phone size with the processor slowed four times. That is a simulation, not a real phone. Graphics memory is the same after 20 changes of map. A focused node with nothing below it takes about 15% of the scene width; with children, about 11%, so that they fit too (MAP-21).

How the differences between the first data file and the official texts were settled:

| Node | Now |
|---|---|
| `inc-reg`, `inc-pag1`, `inc-pag2` | The payment outage reports, 15 and 60 minutes, were added. The build compares every deadline of the map with `deadlines.ts` (MAP-40) |
| `inc-reg1`, `inc-reg2`, `inc-hora`, `fin-8`, `fin-c1` | In force, with the official PDFs. `inc-reg3` stays "Por confirmar" because of C-1 |
| `inc-nac` | The duty is in force. Its deadline is not set yet |
| `dev-not` | Articles 58 and 60 |
| `dev-aud` | Only for whoever is responsible for critical infrastructure, article 75 c) |
| `lei-dados` | Approved in detail on 18 December 2026. No final vote or publication found |
| `csirt-fin`, `inc-sect` | Follow what the National CSIRT lists (L-14) |
| `fin` | `fin-1`, `fin-22` and `fin-c2` added |
| Links to `leiciber.co.mz` | Kept, marked "Não oficial", after a link to the official text |
| `pgr`, `inc-just` | Link now goes to the PGR contacts page |
| `mctd` | `digital.gov.mz` did not answer in three tries, so the link goes to INTIC |

## Decisions

| Date | Decision |
|---|---|
| 2026-12-23 | Project name: `playbook-kill-switch`. URL availability not checked |
| 2026-12-23 | Neutrality scan starts with author terms; the owner adds bank and group names |
| 2026-12-23 | No `security.txt` for now |
| 2026-12-23 | Production indexed by search engines; previews hidden |
| 2026-12-23 | CC BY 4.0 for content and code, credited to the project name |
| 2026-12-23 | The owner moves the earlier prototype out of the project folder |
| 2026-12-23 | Its code may be reused |
| 2026-12-23 | `SPEC.md` 1.1: payment outage and instant payments duties, CSIRT distinction, `reportingDuties` field. References to the earlier app removed from `SPEC.md` and `CLAUDE.md` |
| 2026-12-23 | Green-black base colour with a blue accent |
| 2026-12-23 | Milestone 1 plan, packages, Playwright browsers and local commits approved |
| 2026-12-23 | Fixed versions of `css-what`, `css-select` and `domutils` forced through `overrides`, because Astro's `svgo` pulled in versions with known vulnerabilities. Remove once Astro updates |
| 2026-12-23 | Pages that do not exist yet appear without a link. `npm run gate` fails while any page is unfinished |
| 2026-12-23 | One error page carries both languages, Portuguese first |
| 2026-12-23 | Use the owner's git repository and its `CSIRT Playbook` identity |
| 2026-12-23 | Milestone 2 plan approved, with local commit |
| 2026-12-23 | Cards not written yet sit in a visible pending list. An interface in neither place stops the build, and the list blocks release |
| 2026-12-23 | Excel templates are made by our own small generator, with no new package |
| 2026-12-23 | SWIFT and WhatsApp are named only as types of interface |
| 2026-12-23 | Target times, levels, approvals and the matrix are proposals, labelled as such, until someone with operational experience reviews them |
| 2026-12-23 | "Needed by" is worked out from "Depends on", so the two cannot disagree |
| 2026-12-23 | The internal register has no zone filter, because all its entries are in one zone |
| 2026-12-23 | Milestone 3 plan approved, with local commit |
| 2026-12-23 | Authority: N1 and N2 on-duty analyst, N3 CSIRT lead, N4 two on-duty leads, N5 one on-duty lead and one executive. It now comes from the level, so a register entry cannot disagree. Eight sensitive cuts are an exception, see below |
| 2026-12-23 | No reply in 5 minutes: the on-duty lead goes ahead; N4 and N5 always need two people |
| 2026-12-23 | Total target 20 minutes, against an average breakout of 29. The site says "seconds" for extreme cases, as the IMF does, because the IMF note does not give the 27-second figure |
| 2026-12-23 | Automatic cuts only at N1, and at N2 once tested and approved |
| 2026-12-23 | Maximum times per level (15, 15, 30, 30, 60 minutes) are our proposal, set so that no existing target had to change |
| 2026-12-23 | Two people, the CSIRT on-duty lead and an executive, for eight cuts below N4: instant payments, interbank settlement, national payment network, SWIFT, card schemes, core banking, central databases and integration layer. No reply in 5 minutes: a second on-duty lead replaces the executive |
| 2026-12-23 | Milestone 4 plan approved, with local commits |
| 2026-12-23 | The alert can be in Portuguese or English, chosen inside the form. The site's language switch opens another page and clears the form |
| 2026-12-23 | Affected interface: a list of the 30 general types plus "Outra". A private address or register ID in free text gives a warning and does not block |
| 2026-12-23 | A card number blocks sharing. TLP:RED needs a confirmation that it is not going to a group |
| 2026-12-23 | Clearing asks first and cannot be undone, so no old text stays in memory |
| 2026-12-23 | The image carries the meaning of its colour and TLP label, instead of the two full tables of the earlier prototype |
| 2026-12-23 | Planning and building of milestone 5 approved, with local commits |
| 2026-12-23 | Word files are made by our own small generator, with no new package |
| 2026-12-23 | "Relatório intermédio" replaces "intercalar", because the official forms use it |
| 2026-12-23 | Good-practice timings, who prepares and who approves each template, and all client messages are our proposals, labelled as recommendations |
| 2026-12-23 | Planning and building of milestone 6 approved, with local commits |
| 2026-12-23 | The PDF is printed with `npm run pdf` on the development computer and committed, not generated on the host, which has no browser. The build stops if it no longer matches the pages. After any content change: build, `npm run pdf`, build |
| 2026-12-23 | The alert tool and the search page have no page-sharing buttons. This departs from "every page" in NAV-3, to avoid confusion with sharing the alert |
| 2026-12-23 | The emergency page has no "Nesta página" list, so that step 1 is on the first screen |
| 2026-12-23 | The emergency button bar stays on screen on phones only. On a wide screen it covered other buttons |
| 2026-12-23 | The PDF is not part of the offline copy, because of its size (about 4 MB). The offline copy has the pages, search, Word and Excel files |
| 2026-12-23 | Added to the site map: `/pesquisa` and `/en/search` |
| 2026-12-23 | The mind maps are the final scope, after milestone 8 |
| 2026-12-23 | The owner asked to merge the CSIRT corrections and build all the maps for the next release |
| 2026-12-23 | `three` 0.187.0, exact (MAP-41). 0.188.0 was two days old. Our own short type file is used, because `@types/three` would bring more packages |
| 2026-12-23 | On a phone the 2D view is one indented column, because a two-sided tree is too wide |
| 2026-12-23 | A click acts at once. A second click on the same spot opens the search, so nobody waits for the difference (MAP-23) |
| 2026-12-24 | Update 1: neutral corporate model with an ERMF, for each institution to adapt. The CISO is in the second line, independent of the CIO, and the proposed senior executive of article 14. N1 to N4 stay fast, under delegated authority and with the CIO accountable; only a second on-duty executive replaces the first at N5. This replaces the 2026-12-23 rule that a second on-duty lead could replace the executive |
| 2026-12-24 | Update 2: the noun "corte" becomes "isolamento", and the home title "Conter o ataque em minutos" |

## Conditions for milestone 1

- [x] The earlier prototype was moved out of the project folder. An empty `Documents/` folder is left; the owner may delete it
- [x] Bank and group names added to `.neutrality-terms`. Scan rerun with the full list on 23 December 2026: no matches
- [x] Git identity set by the owner
- [x] Node: upgraded on 23 December 2026 from v22.22.2 to v26.15.1, the current LTS (TEC-6), with npm 11.21.3. Astro 7.5.3 needs v22.23.4 or later. Pin `26.x` in `package.json` in milestone 1
- [x] Indirect author references removed from `SPEC.md` and `CLAUDE.md`

## Later

- A second secret scanner, if the owner installs one
- Recheck the law again before release, above all after 28 December 2026

## [A CONFIRMAR]

| # | Item | Who can confirm |
|---|---|---|
| 1 | Final report: 30 working days from the interim (Aviso) or the preliminary report (form) | Banco de Moçambique, Departamento de Supervisão Prudencial |
| 2 | Incidents resolved in under 24 hours: calendar or working days, and counted from when | Same |
| 3 | Severity: is one criterion enough, or must they be combined | Same |
| 4 | Do low-severity cyber incidents still need a report under Aviso 2/GBM/2024 | Same |
| 5 | Does a deliberate, precautionary shutdown count as "indisponibilidade" for the 15 and 60 minute reports. The text makes no exception, so the site will assume yes | Banco de Moçambique, Gabinete de Fiscalização de Sistemas de Pagamentos |
| 6 | Correct number of the 2 November 2026 circular | Same |
| 7 | Deadline for notifying the sector and National CSIRT; the regulation of Lei 13/2026 is due by 28 December 2026 | INTIC, Boletim da República |
| 8 | Does a financial-sector CSIRT exist yet, and its contact | Banco de Moçambique, INTIC |
| 9 | Current nCSIRT.Mz email: `reportar@csirt.mz` or `ncsirt@ncsirt.mz` | nCSIRT.Mz |
| 10 | Personal data protection law: final vote, publication, and duty to notify clients | Assembleia da República, Boletim da República |
| 11 | Any duty to report to the police or prosecutor | Legal counsel |
| 12 | Sources known only second-hand: Microsoft report, ISO/IEC 27035, SWIFT CSP v2026 | Next research pass |
| 13 | A primary source for credential attacks. The matrix shows `[A CONFIRMAR]` | Next research pass |
| 14 | Target times, levels, approvals, sequence and card steps. Check first the eight cuts that need two people | Someone with operational experience |
| 15 | Client messages, and who prepares and approves each template | Communication, legal and compliance staff |
| 16 | Circular n.º 03/EFI/2025, of 19 November, on cyber risk self-assessment: the regulator's page was read, but not the full text or the submission dates | Banco de Moçambique |
| 17 | Payment service companies: what a "severe" incident is, and which channel to use (L-12 art. 26) | Banco de Moçambique |
| 18 | Roles, mandates, lines of defence, RACI matrix, escalation times, risk limits, calendar, scenarios and 90-day plan are proposals | Someone with operational experience, legal and compliance |
| 19 | Who oversees INCM and ATDI. Shown as "Por confirmar" on the map | MCTD, INTIC |
| 20 | Whether the Conselho Nacional de Segurança Cibernética already works. The law creates it | INTIC |
| 21 | Whether Mozambique has ratified the UN convention against cybercrime. INTIC mentions efforts to do so | INTIC, Boletim da República |
| 22 | Whether the regulator accepts one person as both the senior executive of article 14 and the person responsible for security under Lei n.º 13/2026, articles 48 and 50 | Legal counsel, Banco de Moçambique, INTIC |

## Not done, stated plainly

- The reference site was not seen at 360 px, only at 500 px
- G7 and SIFMA papers were read in extracts, not in full
- 43 links in `RESEARCH.md` were checked. Three refused the automated check: ISO and SWIFT (never opened, marked SECONDARY) and the IMF PDF (downloaded and read earlier the same day)
- Licence terms of third-party frameworks were not reviewed
- The Excel templates were not opened in Excel, which is not installed here. Their structure was checked and they open in the macOS preview
- The 26 Word files were not opened in Word. Their structure and XML were checked, and a few were opened with macOS tools
- The PDFs were checked page by page by script and a few pages by eye, not in Adobe Reader or with a screen reader
- Lighthouse (TEC-7) has not been run; it needs a tool that is not installed, so MAP-50 is also open
- Not tested on a real phone, with a screen reader, or on the real host
- One `astro check` run during milestone 1 had telemetry on by mistake, so anonymous usage data may have been sent to Astro. The npm scripts turn it off
