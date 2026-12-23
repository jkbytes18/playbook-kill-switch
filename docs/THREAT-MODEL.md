# Threat model

Version 0.3, 23 December 2026. First written before any code, as section 13 of the spec requires. The controls for the alert tool were built and tested on this computer in milestone 4. The service worker, search and page sharing were built and tested in milestone 6. The real host and real phones are still untested.

## 1. What we protect

| ID | Asset | Why it matters |
|---|---|---|
| A1 | What a user types in `/reportar` | Details of a live incident. A leak could help the attacker or harm the institution |
| A2 | Integrity of the guidance | A changed step, deadline, phone number or address could cause a wrong shutdown or a missed report |
| A3 | Availability during an incident | The emergency page and cards must work on a phone, offline |
| A4 | Downloads | Staff open them on work computers |
| A5 | Neutrality and anonymity | No bank, group or author may be identifiable |
| A6 | Users' trust | The site must not be mistaken for an authority, or be easy to imitate |
| A7 | Release accounts (GitHub, Vercel) and the build computer | Whoever controls them controls the site |

## 2. Attackers

Automated scanners that use AI to find and chain weaknesses; criminals who want to misdirect a CSIRT; a malicious or invented npm package; someone who sends a crafted link; someone who posts false alerts; a person trying to identify the author. A compromised phone or browser is **out of scope**: the site cannot protect typed text there.

## 3. Trust boundaries and data flow

```
Build computer --(approved release)--> GitHub --> Vercel --(HTTPS)--> Browser
  npm packages enter here                                  static files only

/reportar, entirely inside the browser:
  keyboard -> form fields (memory) -> clean + defang -> canvas -> PNG in memory
                                                          |-> phone's share menu -> WhatsApp
                                                          |-> save to device
                                   clean + defang -> text -> clipboard
```

The only exits for A1 are the share menu, a saved file and the clipboard, each started by the user. After that, WhatsApp, the device and the recipients hold the data, not this site.

### Places where typed data could leak

| Path | Control |
|---|---|
| Network request (fetch, beacon, image, form) | No such code; CSP on `/reportar` blocks connections; `form-action 'none'` |
| URL, history or referrer | Fields have no submit target; nothing is written to the URL; `no-referrer` |
| WhatsApp link | The button opens WhatsApp empty (REP-4) |
| Cookies, `localStorage`, `sessionStorage`, IndexedDB | Not used; a test fails if any appear (REP-7) |
| Cache | The service worker handles only a fixed list of site files; it never stores blobs (REP-8) |
| Browser form restoration and back/forward cache | `autocomplete="off"`, no `<form>` element, fields reset on `pagehide` and again on `pageshow`; the tool stays hidden until that reset has run |
| Console, error messages | No logging; errors never include field values |
| Online spelling, writing and translation services of the browser | `spellcheck`, `autocorrect` and `writingsuggestions` off in every text field; `translate="no"` on the finished text |
| Any of the above, added by mistake later | `eslint.config.mjs` refuses every known way to send, store, log or navigate in `src/tools/reportar/` |
| Object URLs left in memory | Revoked after use and on `pagehide` |
| File name of the image | Neutral name without institution or severity |
| Browser extensions, keyboards, screenshots, clipboard history | **Cannot be controlled.** Say so on the page |

## 4. Threats, controls and tests

Risk is the level left **after** the planned controls.

| ID | Threat | Controls | Tests | Risk left |
|---|---|---|---|---|
| TM-01 | Script injection through a field, URL or search term | SEC-2: strict CSP, Trusted Types, text-only output, length limits | TST-1, TST-3 | Low |
| TM-02 | Typed incident data leaves the device | REP-4, REP-7, REP-8, section 3 above | TST-4 | Low |
| TM-03 | Hidden or reversed characters disguise a link in an alert | SEC-2: remove control, zero-width and direction characters; defang links | TST-3 | Low |
| TM-04 | False alert in an institution's name | REP-11 notice; "confirm by a number you already know" on every image | TST-6 | **Medium, accepted by design.** The tool cannot prove who sent an alert |
| TM-05 | Card number or client data in an alert | Card check on **every** text field, including contact and phone; warning text | TST-3, TST-4 | Medium: free text cannot be fully checked |
| TM-06 | Framing or clickjacking | SEC-3: `frame-ancestors 'none'`, `X-Frame-Options: DENY` | TST-3, TST-5 | Low |
| TM-07 | Open redirect or malicious link | SEC-1: no redirects from input; allowed-domain list checked in the build | TST-3, TST-6 | Low |
| TM-08 | Poisoned service worker or cache; users stuck on old guidance | SEC-4: same-origin fixed file list, versioned cache, visible "copy may be out of date" notice, documented kill switch for the worker | TST-3, TST-6 | Low to medium: an offline device can show an old deadline |
| TM-09 | Malicious or invented npm package | SEC-5: check each package, exact versions, `--ignore-scripts`, lockfile, SBOM | TST-2 | Medium: a trusted package can still be compromised |
| TM-10 | Macros, external links or author data in downloads | SEC-1, TEC-5: generated at build (Excel and Word), no macros or external links, neutral properties, SHA-256 published on `/modelos` | TST-2 | Low |
| TM-11 | Author or bank identified through text, metadata, commits, file paths or URLs | NEU-1, SEC-7: scan of files, history, build and downloads; neutral git identity | TST-2 | Medium: a private repository and hosting account still belong to a person |
| TM-12 | Secrets exposed | SEC-8: none exist; scan anyway | TST-2 | Low |
| TM-13 | Source maps, comments or internal paths in the build | SEC-7 | TST-5 | Low |
| TM-14 | GitHub or Vercel account taken over | Two-step login, branch protection, separate approval for each release (section 14) | Manual check at release | Medium: depends on the account owner |
| TM-15 | A copy of the site used for phishing | Published canonical address; no login or data request anywhere, so a copy that asks for one is false | None possible | Medium |
| TM-16 | Hidden instructions aimed at AI assistants, in pages or in material read during development | SEC-6: scan for hidden text; outside material treated as data | TST-1, TST-2 | Low |
| TM-17 | Wrong legal deadline or contact | One source file, build check, `[A CONFIRMAR]` label, review date on each page | `npm run check`, TST-6 | **Medium: the law is changing now** |
| TM-18 | The playbook helps an attacker predict a response | Generic, fictional data only; NEU-4 and REG-10 warnings | Content review | Low |
| TM-19 | Someone enters real register data | No register input on the site; warning (REG-10) | TST-6 | Low |
| TM-20 | Site unavailable or under heavy traffic | Static hosting, offline copy, PDF and print | TST-6 | Low |
| TM-21 | Impersonation of an authority | NEU-2, NEU-3, DES-3 | Visual review | Low |
| TM-22 | Weak or missing TLS | SEC-3: HTTPS and HSTS from the host | TST-5, on the preview only | Low |

`SEC-9` (`security.txt`): not published, because there is no contact. Consequence: a researcher who finds a flaw has no way to report it. This is an accepted gap, open to change.

**Tests that cover the whole:** TST-7 (independent review) and TST-8 (real iPhone and Android) apply to every row.

## 5. Draft headers

In `vercel.json` since milestone 1, and tested against `preview:secure`.

```
Content-Security-Policy (all pages):
  default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self';
  font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self';
  base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none';
  require-trusted-types-for 'script'; trusted-types ks-sw; upgrade-insecure-requests

Content-Security-Policy (/reportar and /en/share-alert), differences:
  connect-src 'none'; img-src blob:

Repeated inside the HTML of those two pages:
  connect-src 'none'; form-action 'none'; img-src blob:
```

| Header | Value | Reason |
|---|---|---|
| `connect-src 'self'` | Most pages | The search index is fetched from the same site |
| `connect-src 'none'` | Alert tool | The browser itself blocks fetch and beacon calls, even if a bug tried to make one. Search on this page must therefore open a separate page |
| `trusted-types ks-sw` | One policy | Needed only to register the service worker. The alert tool has `'none'` |
| Strict-Transport-Security | `max-age=63072000` | `preload` and `includeSubDomains` make no sense on a shared hosting domain |
| X-Content-Type-Options | `nosniff` | SEC-3 |
| X-Frame-Options | `DENY` | Older browsers |
| Referrer-Policy | `no-referrer` | SEC-3 |
| Permissions-Policy | camera, microphone, geolocation, payment, usb off; `web-share=(self), clipboard-write=(self)` | Sharing and copying must work |
| Cross-Origin-Opener-Policy | `same-origin` | SEC-3 |
| Cross-Origin-Resource-Policy | `same-origin`, but `cross-origin` for link preview images | Otherwise previews may not load in other apps |
| X-Robots-Tag | `noindex` on previews only | Production is to be indexed |

**Results of milestone 1:**
- The host's documentation does not say what happens when two rules set the same header. The patterns therefore never overlap, and a test checks that each address gets one value of each header.
- `blob:` and `data:` images were removed from the general policy, because no ordinary page needs them.
- WebKit applies `upgrade-insecure-requests` to `localhost`, so its tests use a local server without that one directive. A test proves it is the only difference. The published policy keeps it.

**Results of milestone 4:**
- The alert tool carries its strictest rules in its own HTML too. A test serves the page with the general policy and confirms that connections and images are still blocked.
- `'self'` was removed from `img-src` on the alert tool, so that no image address can carry data. These pages therefore have no tab icon.
- CSP does not stop a page from navigating, or from asking this site for a script with data in its address. The code check, the code review and TST-4 cover that: the page makes no request after it has loaded, and its address does not change.
- The image is made at the moment of the tap, not before it. The browser's background method waited until it was idle, and could make a busy phone miss the tap.
- WebKit writes colour space, width and height in the image file. A test fails if it ever writes anything else.
- Two IP addresses in a row have as many digits as a card. The card check now ignores addresses, and accepts only the first digits and lengths that payment cards use. Local cards outside those ranges would be missed.

**Still to verify:**
- Browsers without Trusted Types support ignore that line, so safe output code must stand on its own.
- REP-8 was tested again with the service worker in milestone 6. Repeat it on the real host.
- Sharing, saving, copying and opening WhatsApp on real phones: `docs/DEVICE-CHECKLIST.md`.
- On the approved preview: headers the host adds by default, and `noindex` on previews.

## 6. Service worker, search, sharing and PDF (built in milestone 6)

**Service worker.** `scripts/finish-build.ts` writes `sw.js` from `src/offline/sw.js`, with a fixed list of files and a cache name taken from their contents.

- It answers only for listed paths. Requests with a query string, another method or another site go straight to the network.
- Files enter the copy only while a version is being installed. No page visited, form text, image or later answer can enter it (REP-8).
- Pages come from the network first, and from the copy after 4 seconds, with no connection, or on any answer other than success. The headers are kept with each page, so the alert tool keeps its strict policy offline.
- A page compares its own version with `version.json`, which is never kept, and says when it is a copy or out of date. The alert tool connects to nothing, so its notice only follows what the browser says about the connection.
- The copy shows anyone with access to the device that the site was visited. `/privacidade` says so.

**How to switch it off.** Set `offline: false` in `src/data/site.ts`, build and publish. `sw.js` then deletes the copies and removes itself on the next visit. Keep it published for some months: a missing file also removes the worker in most browsers, but not at once. A device that stays offline keeps its old copy.

**Search.** The index is a file of this site. The words typed are not sent, stored or placed in the address. Results are written as text, and only paths of this site become links.

**Sharing a page.** The WhatsApp link holds the page's title and public address, and the build refuses any other value. Section links use the published address, never the one in the address bar. The alert tool has none of these buttons, so nobody can confuse them with sharing the alert (REP-4).

**PDF.** Printed on the development computer from the built pages, with scripts and network off. A fingerprint stops the build if the pages change and the PDF does not. The page shows its SHA-256.

Tested on this computer in Chromium and WebKit, with a server that is really stopped: `tests/browser/offline.spec.ts` and `navigation.spec.ts`.

## 7. Review of the earlier prototype

Read only. It was not changed or run. The owner has approved reuse of its code.

**Keep, after porting to TypeScript and adding tests:** removal of hidden and direction characters; defanging of links, domains, IPv4 and IPv6; card-number check; drawing the image in the browser; preparing the image before the tap, so the share menu can open; text-only output; service worker limited to a fixed file list.

| ID | Finding | Action | Requirement |
|---|---|---|---|
| OA-1 | Saves language, institution, contact name and phone in `localStorage` | Remove completely | REP-7 |
| OA-2 | The example uses a real institution and a real public IP address | Fictional institution, documentation address range | REP-5, REG-5 |
| OA-3 | The card check skips the contact and phone fields | Check all fields, and test for false alarms on phone numbers | REP-2 |
| OA-4 | Nothing clears the form when the browser restores the page | Reset on `pagehide` and `pageshow` | REP-7 |
| OA-5 | The image file name contains severity, date and time | Neutral name | REP-11 |
| OA-6 | `connect-src 'self'` on the form page | `'none'` | REP-7 |
| OA-7 | Placeholder text refers to a bank | "a Instituição" | Neutrality |
| OA-8 | TLP:RED only shows a warning | Keep the warning, and require a confirmation before sharing | REP-11 |

## 8. What this model does not cover

Physical access to a user's device, the security of WhatsApp, the host's internal security, and each institution's own implementation of a kill switch.

## 9. Mind maps

| Threat | Control | Test |
|---|---|---|
| Text or code placed after `#` in a shared link | Only values that exist in the data are accepted, and what is shown comes from the data. The search page takes an id, never words | `mindmaps.spec.ts`, `maps.spec.ts` |
| A harmful or false link in the data file | The build accepts only HTTPS and hosts on the list, and "official" only for known official sites | `mindmaps.spec.ts` |
| `three`, the first package that runs in the reader's browser | Exact version, no install scripts, signature checked, no known vulnerability, in the bill of materials. The policy did not change: no `eval`, workers or WebAssembly | `security.spec.ts`, `npm run scan` |
| Tracking or storage | None. The chosen view is not remembered, and nothing is requested from outside | `maps.spec.ts` |
| A wrong deadline on the map | The build compares it with `deadlines.ts`, and warns about facts more than 60 days old | `mindmaps.spec.ts` |
| A slow device or a lost graphics context | 2D view with the same node selected. Nothing is drawn while nothing moves | `maps.spec.ts` |
