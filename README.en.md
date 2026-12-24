# Playbook Kill Switch

[Português](README.md) | **English**

A static website, in Portuguese and English, that helps a CSIRT contain a cyber attack quickly, with the smallest isolation possible. It was written for institutions in Mozambique, mainly in the financial sector, and any organisation can copy and adapt it.

It is a reference playbook. It is based on a corporate governance model with an enterprise risk management framework (ERMF), for each institution to adapt.

**See the site:** <https://playbook-kill-switch.vercel.app/en/>

> [!IMPORTANT]
> This is an independent resource with no warranty. It is not an official site, it is not legal advice, and it does not replace mandatory notification. The systems, addresses and times in the registers are invented. Read the [full disclaimer](DISCLAIMER.md#english) before you use it.

![Home page, with the title "Contain the attack in minutes"](docs/images/home-en.webp)

## What a kill switch is

It is an action approved in advance, tested and reversible, that isolates a service, an interface, an identity or a network segment. The playbook helps you prepare those actions before an attack: what to isolate, in what order, who authorises it, how to confirm the isolation and how to restore the service.

## What is included

| Area | Content |
|---|---|
| Emergency | The first 15 minutes, in six steps |
| Registers | 42 example interfaces, 26 external and 16 internal, with search, filters and an Excel template |
| Isolation cards | 30 cards, each on one A4 page: when to activate, steps, evidence to keep, confirmation and restoration |
| Decision | Five levels of isolation, a sequence from S0 to S6, and two-person approval rules |
| Governance | Corporate model with an ERMF: three lines of defence, CIO and CISO mandates, board duties, RACI, escalation and segregation of duties |
| Incident response | Four phases, exercises and a 90-day plan |
| Notifications | Who to notify in Mozambique, when and how, with the official sources |
| Templates | 13 Word templates, and client messages for five situations |
| WhatsApp alert | Creates an image and a text on the device itself. The site neither sends nor stores what you type |
| Maps | Four cybersecurity maps in 3D, 2D and as a list |
| Offline use | After the first visit, the pages stay available on the device. There is also a full PDF |

## Screenshots

| Interface register | Isolation card |
|---|---|
| ![List of interfaces with level, sequence, criticality and target time](docs/images/register-en.webp) | ![Card for suspending the mobile banking APIs](docs/images/card-en.webp) |

| Who to notify | Maps in 3D |
|---|---|
| ![Notifications page with the timeline of deadlines](docs/images/notifications-en.webp) | ![3D map of the types of security](docs/images/maps-en.webp) |

![Alert form with a fictional example and the image it creates](docs/images/alert-en.webp)

| Home on a phone | Emergency | Alert |
|---|---|---|
| ![Home page on a phone](docs/images/home-phone-en.webp) | ![First 15 minutes on a phone](docs/images/emergency-phone-en.webp) | ![Alert image on a phone](docs/images/alert-phone-en.webp) |

## Try it on your computer

You need Git and [Node.js](https://nodejs.org/) 26. The commands are for macOS or Linux. On Windows, use WSL.

```sh
git clone https://github.com/YOUR-ACCOUNT/playbook-kill-switch.git
cd playbook-kill-switch
npm ci --ignore-scripts
npm run dev
```

Replace `YOUR-ACCOUNT` with the account that holds the copy, and open the address shown in the terminal. The site needs no database, accounts or passwords.

To see the final result, with the real security headers:

```sh
npm run build
npm run preview:secure
```

## Adapt it to your organisation

> [!WARNING]
> **Do not put real data in a public copy.** A fork of a public repository is public too. Addresses, contacts, thresholds and isolation times help an attacker. Keep them only in internal documents.

1. Make a fork, or a private copy.
2. Change the name, address and colours.
3. Review the levels, cards, roles and templates with your teams.
4. If you are not in Mozambique, replace the laws, deadlines and official contacts.
5. Generate the PDF again, run the tests and publish.

The [customisation guide](docs/CUSTOMISING.md) explains each step and names the files to change.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Work on the site, with instant updates |
| `npm run build` | Check the data and create the site in `dist/` |
| `npm run pdf` | Generate the PDFs again. Run `npm run build` before and after |
| `npm run preview:secure` | Serve `dist/` with the headers from `vercel.json` |
| `npm run check` | Types, code rules, data, languages and links |
| `npm test` | Unit and browser tests |
| `npm run test:security` | Attack, header and privacy tests |
| `npm run scan` | Look for secrets, forbidden names and vulnerable packages |
| `npm run gate` | Clean install, checks, tests and scan, in one go. Does not generate the PDFs. Run it before you publish |

The PDF and the tests need the Playwright browsers: `npx playwright install chromium webkit`.

## How it is organised

```
src/data/          Registers, cards, deadlines, sources and contacts: the only source of facts
src/content/       Page text, in pt/ and en/, with the same file names
src/i18n/          Interface text
src/components/    Parts of the pages
src/styles/        Colours and appearance
src/tools/         WhatsApp alert, maps, and Word and Excel files
scripts/           Checks, PDF and illustrations
tests/             Unit, browser and security tests
docs/              Research, threat model, security report and guides
vercel.json        Security headers
```

It is built with [Astro](https://astro.build/), TypeScript and plain CSS. The maps use [Three.js](https://threejs.org/).

## Security and privacy

- Static files only: no server of its own, accounts, cookies, visitor statistics or third-party requests.
- A strict Content-Security-Policy on every page. The alert page cannot make network requests.
- The only storage in the browser is the copy of the site for offline use.
- As with any site, the hosting service sees the IP address of its visitors.

There is more in the [threat model](docs/THREAT-MODEL.md) and the [security report](docs/SECURITY-REPORT.md). The report also states what was not tested.

**Found a mistake?** Open an issue in this repository. Do not include data from a real incident, internal contacts, or details that would let someone exploit a flaw.

## Licence

The text and code are under the [Creative Commons Attribution 4.0](LICENSE) licence (CC BY 4.0). You may copy, adapt and use them commercially, as long as you credit the origin, name the licence and say what you changed. For example:

> Based on "Playbook Kill Switch", <https://playbook-kill-switch.vercel.app>, CC BY 4.0. Adapted by [your organisation].

The fonts, icons and Three.js have [their own licences](public/licencas/), which you must keep. The packages used to build the site have theirs too.

## Disclaimer

Read the [full disclaimer](DISCLAIMER.md#english). Your organisation's legal, compliance and technical teams must validate the content before adopting it. Whoever publishes a copy is responsible for it.
