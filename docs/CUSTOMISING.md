# Adapt the playbook to your organisation

[Português](PERSONALIZAR.md) | [Back to the start](../README.en.md)

This guide is for anyone who will copy the site and adapt it. Parts 1 to 3 need someone comfortable with Git and the terminal. Part 4 needs the CSIRT, legal, compliance and communications teams.

## 1. Decide where real data will live

Decide this before anything else.

| Option | How it works | When to choose it |
|---|---|---|
| **A. Site with examples** (recommended) | The site explains the method and keeps the fictional examples. The real registers stay in the Excel and Word templates, stored on the organisation's devices | Almost always. This is what the project was built and tested for |
| **B. Internal site with real data** | A private copy, reachable only inside the organisation and behind a login | Only with a security assessment of your own |

Never put real data in a public copy. A fork of a public repository is public, and deleting a file does not remove it from the Git history.

**If you choose option B:**

- The build deliberately refuses addresses and numbers that look real. The rule is in `isReservedAddress` and `looksReal`, in `scripts/lib/validate.ts`. Change it only in the private copy.
- Set `offline: false` in `src/data/site.ts`. Otherwise each device keeps a copy of the site, which can be opened without a login.
- Change the notices `example` and `exampleNotice` in `src/i18n/pt.ts` and `src/i18n/en.ts`, which state that the data is invented.
- Remember that the PDF and the search file contain that data too.
- The project has no login. You must add one at the hosting service and test it.
- Keep a copy on paper or on another system. In an attack, the internal site may be unreachable too.

## 2. Create your copy

**Public copy:** use the "Fork" button on GitHub.

**Private copy:** create an empty private repository and send the code there.

```sh
git clone https://github.com/SOURCE-ACCOUNT/playbook-kill-switch.git
cd playbook-kill-switch
git remote rename origin upstream
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

Then prepare the computer:

```sh
npm ci --ignore-scripts
npx playwright install chromium webkit
npm run dev
```

Also create a file called `.neutrality-terms` in the root, with one term per line. These are names that must never appear on the site or in the history, such as internal names of systems or vendors. Git ignores this file. Without it, `npm run scan` and `npm run gate` fail. Do not list the name you want to show on the site.

## 3. Change the identity

| What to change | Where |
|---|---|
| Public address, version, review date and offline use | `src/data/site.ts` |
| Site name, title and independence statement | `siteName`, `fullTitle` and `independence` in `src/i18n/pt.ts` and `en.ts` |
| Title and introduction of the home page | `src/content/pt/home.mdx`, `src/content/en/home.mdx` and `src/data/home.ts` |
| Name in the Word and Excel files | `src/data/templates/index.ts` and `src/tools/package.ts` |
| Name in the PDF footer | `scripts/pdf.ts` |
| Names of the PDF files | `file` in `src/data/playbook.json`. After generating them, delete the old ones from `public/downloads/` |
| Colours and spacing | `src/styles/tokens.css` |
| Symbol beside the name | `src/components/Header.astro`, `Footer.astro` and `scripts/brand/previews.ts` |
| Version history | `src/data/versions.ts` |

The independence statement makes clear that the site is not official. Keep it, unless your organisation is the authority in question.

**After changing the name or colours**, create the images again:

```sh
node scripts/brand/previews.ts
node scripts/brand/illustrations.ts
node scripts/brand/waves.ts
```

The first command creates the icons and the pictures shown when someone shares a link. Some colours are written in the drawings themselves: in the three files above, the padlock (`scripts/brand/padlock.ts`, slow), the maps (`src/tools/mindmap/`) and the alert image (`src/tools/reportar/`). If you change a colour, check that the text is still readable.

To see every component on one page, run `npm run dev` and open `/styleguide`.

## 4. Adapt the content

Every text exists in Portuguese and English. In the data files it is written as `t('português', 'English')`. The build fails if one language is missing.

| What to change | Where |
|---|---|
| Interfaces in the registers | `src/data/endpoints/external.ts` and `internal.ts` |
| Types of interface | `src/data/groups.ts` |
| Isolation cards | `src/data/cards/` |
| Levels, maximum times and isolations that need two people | `src/data/levels.ts` |
| Sequence S0 to S6 | `src/data/sequence.ts` |
| Roles and responsibility matrix | `src/data/roles.ts` and `src/data/vocabulary.ts` |
| Mandates, duties, lines of defence, escalation and segregation | `src/data/governance.ts` |
| Who prepares and who approves each document | `src/data/signoff.ts` |
| Minute-by-minute examples | `src/data/examples.ts` |
| Exercises and 90-day plan | `src/data/exercises.ts` |
| Client messages | `src/data/client-messages.ts` |
| Word templates | `src/data/templates/` |
| Maps | `src/data/mindmaps.json` |
| Glossary | `src/data/glossary.ts` |
| Page text | `src/content/pt/` and `src/content/en/` |

**Add an interface.** Copy a register entry and give it a new number, `EXT-` or `INT-`. Set its type, level, target time, dependencies and restoration order. Each type of interface needs an isolation card. The build names anything missing or inconsistent, such as a time above the maximum for the level.

**Adapt the governance.** Change the titles in `roles.ts` and keep the keys (`cio`, `ciso`, `owner`). The build stops if an activity does not have exactly one accountable role, if part of a mandate is missing, if the same role is on both sides of a segregated pair, or if a template and the notification table name different people. Do not change the legal duties without reading the article.

**The levels, times and approvals are proposals.** Validate them with tests in your environment before adopting them.

### If you are not in Mozambique

The legal rules in the project are only those of Mozambique. Replace these files together and ask the legal team to review them:

| What to change | Where |
|---|---|
| Legal deadlines | `src/data/deadlines.ts` |
| Duties and how deadlines are counted | `src/data/duties.ts` |
| Who to notify | `src/data/notifications.ts` |
| Official contacts | `src/data/channels.ts` |
| Laws and other sources, and where they are cited | `src/data/sources.ts` and `src/data/citations.ts` |
| Templates for the regulator | `src/data/templates/regulator.ts` |
| Points still to be confirmed | `src/data/open-points.ts` |
| Outside sites that links may point to | `src/data/external-domains.ts` |
| Maps of laws, bodies and incidents | `src/data/mindmaps.json` |

Also look for what remains in the rest of the text:

```sh
grep -rn -i -E "Moçambi|Mozambi|Banco de|CSIRT Nacional|National CSIRT" src
```

Do not publish a deadline without its official source. The build compares the deadlines written on the pages with those in `deadlines.ts`, but it cannot tell whether they are right in law.

## 5. Generate again and test

After you change text, data, the name or colours, the PDF is out of date. The first build fails and says so. This is expected.

```sh
npm run build
npm run pdf
npm run build
```

See the result with `npm run preview:secure`. Check both languages, on a 360 px screen and in print. Then commit and run everything:

```sh
npm run gate
```

Some tests check texts, numbers of entries or rules specific to Mozambique. If one fails because of a change you made, update the test. Do not disable the security and privacy tests.

## 6. Publish

Publish only after the `gate` passes and the responsible teams approve the content.

**On Vercel:** import your repository. The `vercel.json` file already has the commands and headers. Check that your plan allows your intended use. If Vercel refuses the deployment, check that the commit author matches an account with access to the project.

**On another host:** publish the `dist/` folder and copy the headers from `vercel.json` into that service's format. The site also needs addresses without `.html`. Without the headers you lose much of the protection.

After publishing:

- [ ] Check the headers at the public address, above all the Content-Security-Policy
- [ ] Fill in an example alert and confirm that no network request is made
- [ ] Open the site on an Android phone and an iPhone, using the [checklist](DEVICE-CHECKLIST.md)
- [ ] Test without Internet, after the first visit
- [ ] Set a date to review the laws, contacts and isolation tests

## 7. Receive improvements later

In a private copy created as in part 2:

```sh
git fetch upstream
git merge upstream/main
```

In a fork, first add the original project with `git remote add upstream`. If the PDFs or `src/data/playbook.json` conflict, generate them again as in part 5. Review every legal change before you publish it.

## If you use an AI assistant

The `CLAUDE.md` file has the rules of the original project, which coding assistants may follow. Some apply only to that project, such as never showing an institution's name. Review it, and `SPEC.md` too, before you start. Keep the security and privacy rules.

## Licence and disclaimer

Credit the origin, the licence and what you changed, as shown in the [README](../README.en.md#licence). Keep the texts in `public/licencas/`. Read the [disclaimer](../DISCLAIMER.md#english) and write your organisation's own.
