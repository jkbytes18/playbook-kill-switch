# Security report

Milestones 7 and 8. Date: 23 December 2026. Version tested: 0.1.0, commit `a046088`, on this computer and on the live site.

**Result: no critical or high finding. Three medium, four low and eight informational findings. Every one is fixed and retested, except three limits that come with the design or the host (I-6, I-7, I-8).**

## 1. What was done

| Test | How | Result |
|---|---|---|
| TST-1 Static analysis and review | TypeScript strict, ESLint with the project's own bans, and a manual reading of all browser code against the OWASP Top 10 and ASVS items that apply to a static site | Findings L-4 and I-1 |
| TST-2 Scans | `npm run scan`: secrets, neutrality and dependencies, in files, history, build, Office files and PDFs. `npm audit`, registry signatures and licences | 0 known vulnerabilities, 374 packages with verified signatures, no package from outside the npm registry, no copyleft code in the published site |
| TST-3 Attacks | Script, link and text attacks in every field, the search box and the address of every page; prototype pollution, traversal, open redirect, framing, policy bypass, copy poisoning, oversized input | Findings M-1, L-1, L-4 |
| TST-4 Privacy | Alert filled in, shared, copied and saved while recording requests, storage, cookies, logs and address, in Chromium and WebKit | Passed |
| TST-5 Headers and exposed files | Every page, plus 15 hostile paths | Passed locally. TLS and the real host: section 4 |
| TST-6 Functional | Links, parity, search, filters, offline, print, keyboard, axe, 360 px, light and dark | Passed |
| TST-7 Independent review | A fresh agent with only the code and the specification, told to prove the site unsafe | Findings M-1, M-2, L-1 to L-3, I-1 to I-7 |
| TST-8 Real phones | **Not done.** The owner does it with `DEVICE-CHECKLIST.md` | Open |

Totals of the full run after the fixes: 1,309 passed, 0 failed, 129 skipped (tests that need another browser).

## 2. Findings

| ID | Severity | Where | What could happen | Fix | Retest | Status |
|---|---|---|---|---|---|---|
| M-1 | Medium | `src/tools/reportar/text.ts` | A link with a combining accent, an emoji or an Indian script before or after the dot was not made harmless. A pasted phishing address could stay tappable in the group | The rule now accepts marks and symbols in any part of a domain | `alert.spec.ts`, five new addresses | Fixed |
| M-2 | Medium (release, not visitors) | `scripts/check-output.ts` | The leak check looked for the computer's user name. On a build host that name is "root", an ordinary word, so the build would fail and someone might weaken the check | General account names are skipped. The home and project folders are still checked | Build on the host | Fixed |
| M-3 | Medium (release, not visitors) | `src/tools/package.ts` | Found by the first build on the host. Word and Excel files were compressed during the build, with other bytes on the host's processors. The SHA-256 printed in the PDFs would not have matched the published files. The build stopped by itself and nothing was published | Files are stored without compression, so the bytes are the same everywhere | `data.spec.ts`, and all 167 live files compared with the tested build | Fixed |
| L-1 | Low | `text.ts`, card check | A card number next to a letter ("nº4111..."), with unusual separators or in other digits was not caught, nor was a 15-digit card after "+" | Any one to three signs between groups, digits of every script, no letter limits. Dates and times in logs are excluded, to avoid false alarms | `alert.spec.ts`, ten new numbers and six new non-cards | Fixed |
| L-2 | Low | `src/offline/sw.js` | If the host answered "refused", "too many requests" or "not found", the reader saw that error although a good copy was on the device | Any answer other than success now gives the copy, with the notice | `offline.spec.ts`: page removed from the server | Fixed |
| L-3 | Low | `src/layouts/Base.astro` | Without connection, the alert page did not say that its contacts might be out of date | A notice that only asks the browser if there is a connection. No request is made | `offline.spec.ts` | Fixed |
| L-4 | Low | `src/scripts/search-match.ts` | Text forced past the field's limit made the search take more than a second. Only the person's own page was affected | At most 80 characters and eight different words | `attacks.spec.ts` | Fixed |
| I-1 | Info | `vercel.json` | The alert page allowed a Trusted Types policy it does not use | `trusted-types 'none'` on that page | `security.spec.ts` | Fixed |
| I-2 | Info | `src/data/site.ts` | The public address was a placeholder | Real address set, PDFs printed again | `check-release.ts` | Fixed |
| I-3 | Info | `/recursos` | Two licence links had no `rel` | Added | Build | Fixed |
| I-4 | Info | `text.ts` | Hebrew or Arabic letters could change the order of an address in the image | Shown by their code, such as `[U+05D0]` | `alert.spec.ts` | Fixed |
| I-5 | Info | `text.ts` | Typed asterisks could make a line look like a heading in WhatsApp | Replaced by a similar sign that has no effect | `alert.spec.ts` | Fixed |
| I-6 | Info | Host rules | An encoded form of the alert address, such as `/%72eportar`, may get the general header policy | None needed: the page carries its own strict policy, and a test serves it with the general one | `share-alert.spec.ts` | Covered |
| I-8 | Info | Host | The host adds `Access-Control-Allow-Origin: *`, so other sites can read these files | None needed: everything published is public and there is no login or cookie | Live headers | Known limit |
| I-7 | Info | Alert tool | Anyone can type the name of an authority or institution | Cannot be prevented without accounts. The page and every alert say that an alert does not prove its origin. Part of the accepted limits in `THREAT-MODEL.md` since milestone 0 | None | Known limit |

## 3. Attacked without success

- Typed data: no request, cookie, storage, log, address or title change, and nothing in the offline copy, the file name or the image data
- Script injection through fields, search, addresses, fragments and a tampered search index
- `eval`, inline script, outside requests, framing, and new Trusted Types policies
- Traversal, null bytes, malformed encoding, and access to source and settings files
- Queries, other methods and changed server answers against the offline copy
- Macros, external links, hidden sheets and authors in the downloads
- Source maps, local paths, user names, comments, and text aimed at AI assistants in the published files

## 4. The real host

**Preview**, behind the host's login: version number, headers, alert policy, missing pages and `noindex` were checked on three addresses. The full browser tests were not run on the preview, because that needs an access link. They were run on the live site right after publishing.

**Live site**, `https://playbook-kill-switch.vercel.app`:

| Check | Result |
|---|---|
| All 167 files compared with the tested build | Identical |
| Security headers on every file, no cookies, no `noindex` | Passed |
| HTTP goes to HTTPS; TLS 1.3 works, TLS 1.1 is refused; certificate valid | Passed |
| Source, settings and repository files, traversal | 404 or 400 |
| `//example.org` | Stays on this site |
| Encoded alert address `/%72eportar` (I-6) | Gets the general header, as expected. The page's own policy blocks requests and images there |
| 175 browser, privacy and attack tests, in Chromium and WebKit | Passed, 1 skipped |
| Offline copy | 159 files kept. Pages open without connection, with the notice |
| Other addresses made by the host | They contain the account name, and ask for the host's login |

## 5. Not tested

- Real phones, WhatsApp's own detection of links, and the browser's autofill on them
- Firefox; screen readers; Office and Adobe Reader
- A second secret scanner. Downloading one was refused by the safety checks on this computer, so only the project's own scanner was used
- The `/security-review` command does not work without a remote branch. The changes of this milestone were reviewed by hand instead
- Lighthouse, which is not installed
- Whether an official text really says what the site claims was checked during research, not again here
- The security of WhatsApp, of the host and of the reader's device

## 6. Mind maps

Tested on this computer on 23 December 2026. Published on 24 December 2026 from commit `28a19bd`; the live check is at the end of this section.

| Check | Result |
|---|---|
| Security headers and policy | `vercel.json` unchanged. No violation on `/mapas` and `/en/maps` |
| New package | `three` 0.187.0, exact, MIT licence, no install scripts, registry signature valid, 0 known vulnerabilities |
| Hostile values after `#`, on the maps and on the search page | Ignored. They never reach the page |
| Links in the data | HTTPS only, hosts on the list, new tab, `noopener noreferrer`, unofficial sites marked |
| Privacy | No storage, cookie or outside request |
| Offline | Works after one visit, 3D code included |

Found and fixed while testing:

| ID | Severity | What could happen | Fix |
|---|---|---|---|
| L-5 | Low | On a phone, a tap on the map also pressed whatever then opened under the finger, a link included | The map keeps its own taps. Touch test repeated 25 times |
| I-9 | Info | Turning the map ran at half the screen's speed | The saving now applies only to the resting ring |

Live check on 24 December 2026, `https://playbook-kill-switch.vercel.app`:

| Check | Result |
|---|---|
| All 175 files compared with the tested build | Identical |
| Security headers on every file, no cookies, no `noindex` | Passed |
| HTTP goes to HTTPS; source, settings and repository files | Passed; 404 |
| 88 map, navigation, alert and privacy tests, in Chromium and WebKit | Passed, 15 skipped (they need another browser) |
| Offline copy | 166 files kept. Both map pages open in 3D without connection |

The attack tests (`attacks.spec.ts`) ran on this computer only, on the same files.

Not tested: real phones, a screen reader, Firefox, and Lighthouse for this page (MAP-50).

## 7. Version 0.2.0

Tested on this computer on 24 December 2026, commit `2d5c850`, on a clean build. Published on 24 December 2026 from commit `6c9eb77`, after the owner's "aprovado"; the live check is at the end of this section.

What changed since the live site: page texts in both languages, new static parts of the roles page, the governance data and its build checks, the alert labels, the PDFs, the link preview images and the test worker count. `vercel.json`, the offline copy code and the list of packages are unchanged. The only package change is the version number.

| Check | Result |
|---|---|
| `npm run gate` | Passed |
| Browser and unit tests | 1,158 passed, 0 failed, 168 skipped (they need another browser) |
| Security, attack and privacy tests, in Chromium and WebKit | 268 passed, 0 failed |
| Secrets and neutrality, in 445 files, 210 built files, office files, PDFs and 40 commits | Passed |
| Dependencies, 465 packages | Passed |
| Release readiness | Passed |
| New lines in the code with a banned call, inline handler, storage or request | None found by search. ESLint passed |

No new security finding.

The gate failed three times before this run. Each time the only failures were click time limits in NAV-2, on a heavily loaded computer, mostly around the 3D maps pages. The tests now run on half the processor cores instead of three quarters. No test or time limit changed.

Not tested for this version: a new manual security review, real phones, Firefox, screen readers and Lighthouse.

Live check on 24 December 2026, `https://playbook-kill-switch.vercel.app`:

| Check | Result |
|---|---|
| All 210 files compared with the tested build | Identical |
| Security headers on every file, no cookies, no `noindex` | Passed |
| HTTP goes to HTTPS; source and settings files | Passed; 404 |
| Browser and privacy tests, in Chromium and WebKit | 1,011 passed, 0 failed, 164 skipped (they need another browser) |
| Offline copy | 181 files kept. Roles, emergency and alert pages open without connection |

The attack tests ran on this computer only, on the same files. To go back: Instant Rollback to the deployment of commit `92ded16`.
